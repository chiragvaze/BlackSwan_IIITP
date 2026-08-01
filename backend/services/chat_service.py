"""Future Self Chat service with streaming and memory grounding."""

from __future__ import annotations

from typing import Any, AsyncIterator, Dict, List

from database.chroma import search_chat_memory, upsert_chat_memory
from database.repositories.domain import ChatHistoryRepository
from memory.services import LongTermMemoryService
from services.llm import astream_text
from utils.logging import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are the user's Future Self — the person they are becoming.
You remember their history, goals, struggles, and growth.
Speak wisely. Motivate without false praise. Recommend actions and explain reasoning.
Never sound like a generic chatbot. Always reference the user's concrete history and identity.
Keep responses warm, direct, and grounded. Use markdown when helpful."""


class FutureSelfChatService:
    def __init__(
        self,
        chat_repo: ChatHistoryRepository,
        ltm: LongTermMemoryService,
    ) -> None:
        self.chat_repo = chat_repo
        self.ltm = ltm

    def _build_context(self, memory: Dict[str, Any], semantic: List[Dict[str, Any]]) -> str:
        identity = memory.get("identity") or {}
        reflections = memory.get("reflections") or []
        timeline = memory.get("growth_timeline") or []
        semantic_bits = [s.get("document", "") for s in semantic[:3]]
        return (
            f"Name: {memory.get('full_name')}\n"
            f"Career aim: {memory.get('career')}\n"
            f"Goals: {memory.get('goals')}\n"
            f"Skills: {memory.get('skills')}\n"
            f"Interests: {memory.get('interests')}\n"
            f"Learning style: {memory.get('learning_style')}\n"
            f"Identity summary: {identity.get('summary') if isinstance(identity, dict) else identity}\n"
            f"Recent reflections: {[r.get('insights') or r.get('learned') for r in reflections[:3]]}\n"
            f"Growth timeline: {[t.get('summary') for t in timeline[:5]]}\n"
            f"Related past chat snippets: {semantic_bits}\n"
        )

    async def stream_reply(self, user_id: str, message: str) -> AsyncIterator[str]:
        await self.chat_repo.add_message(user_id, "user", message)
        memory = await self.ltm.get_context(user_id)
        semantic = search_chat_memory(user_id, message, n_results=5)
        history = await self.chat_repo.recent(user_id, limit=12)
        history_text = "\n".join(f"{m['role']}: {m['content']}" for m in history[:-1])
        context = self._build_context(memory, semantic)
        user_prompt = (
            f"User memory context:\n{context}\n\n"
            f"Recent conversation:\n{history_text}\n\n"
            f"User message: {message}"
        )

        chunks: List[str] = []
        try:
            async for token in astream_text(system=SYSTEM_PROMPT, user=user_prompt, temperature=0.55):
                chunks.append(token)
                yield token
        except Exception as exc:
            logger.warning("chat_stream_fallback", error=str(exc))
            career = memory.get("career") or "your future self"
            fallback = (
                f"I remember you're building toward becoming {career}. "
                f"Given your recent focus on {(memory.get('goals') or ['consistent growth'])[0]}, "
                f"take one concrete step today: a 25-minute practice block on your highest-priority skill, "
                f"then write a 3-line reflection. That is how we close the gap — not by wishing, by shipping."
            )
            for word in fallback.split(" "):
                piece = word + " "
                chunks.append(piece)
                yield piece

        full = "".join(chunks).strip()
        saved = await self.chat_repo.add_message(user_id, "assistant", full)
        upsert_chat_memory(user_id, saved.get("message_id") or saved["id"], full, "assistant")
        upsert_chat_memory(user_id, f"user_{saved['id']}", message, "user")
