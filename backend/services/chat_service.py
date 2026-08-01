"""Future Self Chat — memory + LangGraph agents + RAG grounded streaming."""

from __future__ import annotations

import json
from typing import Any, AsyncIterator, Dict, List, Optional

from database.chroma import upsert_chat_memory
from database.repositories.domain import (
    ChatHistoryRepository,
    IdentityProfileRepository,
    RecommendationRepository,
    UserRepository,
)
from memory.services import LongTermMemoryService, ShortTermMemoryService
from orchestration.chat_graph import run_chat_intelligence
from services.llm import astream_text
from utils.logging import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are the user's Future Self — the person they are becoming.
You have access to their profile, future identity, goals, habits, growth gaps,
long-term memory, prior conversations, and curated recommendations with URLs.

Rules:
- Never sound like a generic chatbot.
- Always reference concrete details from their history and identity.
- Motivate without false praise.
- Be personalized, contextual, and actionable.
- When recommending resources, use the provided recommendations with their real URLs.
- Explain the reasoning behind every suggestion (why it closes their gap).
- Use markdown: short sections, bullet actions, and clickable markdown links [title](url).
- Prefer 2-5 specific next actions the user can do today.
"""


def _format_recommendations_md(recommendations: List[Dict[str, Any]]) -> str:
    if not recommendations:
        return ""
    lines = ["", "### Recommended for your identity", ""]
    for item in recommendations[:6]:
        title = item.get("title") or "Resource"
        url = item.get("url") or ""
        why = item.get("why") or ""
        et = item.get("estimated_time") or item.get("duration") or "unknown"
        difficulty = item.get("difficulty") or "intermediate"
        impact = item.get("identity_impact_score") or item.get("impact_score") or 0
        priority = item.get("priority") or "medium"
        rtype = item.get("type") or "resource"
        link = f"[{title}]({url})" if url else title
        lines.append(f"- **{link}** · _{rtype}_ · {et} · {difficulty}")
        lines.append(
            f"  - Why: {why} · Impact: {impact}/100 · Priority: {priority}"
        )
    return "\n".join(lines)


def _fallback_reply(
    memory: Dict[str, Any],
    gap: Dict[str, Any],
    recommendations: List[Dict[str, Any]],
    message: str,
) -> str:
    career = memory.get("career") or (memory.get("identity") or {}).get("dream_career") or "your future self"
    goal = (memory.get("goals") or ["consistent deliberate practice"])[0]
    weakness = gap.get("biggest_weakness") or "consistency"
    skill = gap.get("highest_priority_skill") or "focused practice"
    body = (
        f"I remember you're becoming **{career}**, with a live focus on **{goal}**.\n\n"
        f"Right now the gap that matters most is **{weakness}**, so the highest-leverage move "
        f"is a protected block on **{skill}** — not more browsing.\n\n"
        f"You asked: _{message}_\n\n"
        f"**Do this today**\n"
        f"1. 25 minutes of deliberate practice on {skill}\n"
        f"2. 10 minutes applying it to a tiny artifact you can show\n"
        f"3. 5-minute reflection: distraction, pride, lesson, tomorrow's edge\n"
    )
    return body + _format_recommendations_md(recommendations)


class FutureSelfChatService:
    def __init__(
        self,
        chat_repo: ChatHistoryRepository,
        ltm: LongTermMemoryService,
        stm: ShortTermMemoryService,
        users: UserRepository,
        identity_repo: IdentityProfileRepository,
        recommendation_repo: RecommendationRepository,
    ) -> None:
        self.chat_repo = chat_repo
        self.ltm = ltm
        self.stm = stm
        self.users = users
        self.identity_repo = identity_repo
        self.recommendation_repo = recommendation_repo

    def _build_prompt(
        self,
        *,
        message: str,
        memory: Dict[str, Any],
        short_term: Dict[str, Any],
        intel: Dict[str, Any],
        history: List[Dict[str, Any]],
    ) -> str:
        identity = intel.get("identity") or memory.get("identity") or {}
        behavior = intel.get("behavior") or {}
        gap = intel.get("gap") or {}
        recommendations = intel.get("recommendations") or []
        semantic = intel.get("semantic_chat") or []
        rag = intel.get("rag_snippets") or []
        history_text = "\n".join(
            f"{m.get('role')}: {m.get('content')}" for m in history[-10:]
        )
        rag_bits = []
        for row in rag[:4]:
            meta = row.get("metadata") or {}
            rag_bits.append(
                f"- {meta.get('title')}: {meta.get('description', '')[:160]} ({meta.get('url')})"
            )
        return (
            f"## Long-term memory\n"
            f"Name: {memory.get('full_name')}\n"
            f"Career aim: {memory.get('career')}\n"
            f"Goals: {memory.get('goals')}\n"
            f"Skills: {memory.get('skills')}\n"
            f"Interests: {memory.get('interests')}\n"
            f"Habits: {memory.get('habit_history')}\n"
            f"Learning style: {memory.get('learning_style')}\n"
            f"Recent reflections: "
            f"{[r.get('insights') or r.get('learned') for r in (memory.get('reflections') or [])[:3]]}\n"
            f"Growth timeline: {[t.get('summary') for t in (memory.get('growth_timeline') or [])[:5]]}\n\n"
            f"## Short-term state\n"
            f"Mood: {short_term.get('mood')}\n"
            f"Streak: {short_term.get('current_streak')}\n"
            f"Current plan: {short_term.get('current_plan')}\n\n"
            f"## Agent outputs\n"
            f"Future identity: {json.dumps(identity, default=str)[:1800]}\n"
            f"Behavior scores: {json.dumps(behavior, default=str)[:1000]}\n"
            f"Growth gap: {json.dumps(gap, default=str)[:1200]}\n\n"
            f"## RAG knowledge snippets\n" + ("\n".join(rag_bits) or "None") + "\n\n"
            f"## Related past chat\n"
            f"{[s.get('document') for s in semantic[:3]]}\n\n"
            f"## Curated recommendations (MUST cite real URLs when recommending)\n"
            f"{json.dumps(recommendations[:6], default=str)}\n\n"
            f"## Recent conversation\n{history_text}\n\n"
            f"## User message\n{message}\n"
        )

    async def stream_events(
        self, user_id: str, message: str
    ) -> AsyncIterator[Dict[str, Any]]:
        """Yield structured events for SSE: status, token, recommendations, done."""
        await self.chat_repo.add_message(user_id, "user", message)
        yield {"type": "status", "message": "Retrieving profile and long-term memory"}

        user = await self.users.find_by_id(user_id)
        profile = (user or {}).get("profile") or {}
        memory = await self.ltm.get_context(user_id)
        short_term = await self.stm.get(user_id)
        history = await self.chat_repo.recent(user_id, limit=16)

        # Ensure identity doc is represented in memory
        identity_doc = await self.identity_repo.find_one({"user_id": user_id})
        if identity_doc and identity_doc.get("profile"):
            memory["identity"] = identity_doc["profile"]

        yield {
            "type": "status",
            "message": "Running Identity → Behavior → Growth Gap → Curator (RAG)",
        }

        try:
            intel = await run_chat_intelligence(
                user_id=user_id,
                message=message,
                user_profile=profile,
                memory=memory,
                short_term=short_term,
                chat_history=history,
            )
        except Exception as exc:
            logger.error("chat_intelligence_failed", error=str(exc))
            intel = {
                "identity": memory.get("identity") or {},
                "behavior": {},
                "gap": {
                    "biggest_weakness": "consistency",
                    "highest_priority_skill": (profile.get("skills") or ["deliberate practice"])[0],
                    "immediate_improvement_area": "protected practice blocks",
                    "gap_summary": "Fallback gap analysis",
                },
                "recommendations": [],
                "semantic_chat": [],
                "rag_snippets": [],
            }

        recommendations = intel.get("recommendations") or []
        if recommendations:
            try:
                await self.recommendation_repo.save_batch(user_id, recommendations)
            except Exception as exc:
                logger.warning("persist_chat_recommendations_failed", error=str(exc))

        if intel.get("identity"):
            try:
                await self.identity_repo.upsert_for_user(user_id, intel["identity"])
            except Exception as exc:
                logger.warning("persist_chat_identity_failed", error=str(exc))

        yield {"type": "status", "message": "Composing Future Self response"}
        yield {"type": "recommendations", "items": recommendations}

        prompt = self._build_prompt(
            message=message,
            memory=memory,
            short_term=short_term,
            intel=intel,
            history=history[:-1],
        )

        chunks: List[str] = []
        try:
            async for token in astream_text(
                system=SYSTEM_PROMPT, user=prompt, temperature=0.55
            ):
                chunks.append(token)
                yield {"type": "token", "content": token}
            # Ensure recommendations appear even if model omitted links
            if recommendations and "http" not in "".join(chunks).lower():
                appendix = _format_recommendations_md(recommendations)
                chunks.append(appendix)
                yield {"type": "token", "content": appendix}
        except Exception as exc:
            logger.warning("chat_stream_fallback", error=str(exc))
            fallback = _fallback_reply(
                memory, intel.get("gap") or {}, recommendations, message
            )
            for i in range(0, len(fallback), 24):
                piece = fallback[i : i + 24]
                chunks.append(piece)
                yield {"type": "token", "content": piece}

        full = "".join(chunks).strip()
        saved = await self.chat_repo.add_message(
            user_id,
            "assistant",
            full,
            metadata={"recommendations": recommendations[:6]},
        )
        upsert_chat_memory(
            user_id, saved.get("message_id") or saved["id"], full, "assistant"
        )
        upsert_chat_memory(user_id, f"user_{saved['id']}", message, "user")
        await self.stm.update(
            user_id,
            recent_conversation=[
                {"role": "user", "content": message},
                {"role": "assistant", "content": full[:500]},
            ],
        )
        yield {
            "type": "done",
            "message_id": saved.get("id"),
            "recommendations": recommendations[:6],
        }

    async def stream_reply(self, user_id: str, message: str) -> AsyncIterator[str]:
        """Backward-compatible plain-text stream (tokens only)."""
        async for event in self.stream_events(user_id, message):
            if event.get("type") == "token":
                yield str(event.get("content") or "")
