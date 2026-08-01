"""Curator Agent — RAG over ChromaDB + LLM ranking with WHY explanations."""

from __future__ import annotations

from typing import Any, Dict, List

from pydantic import BaseModel, Field

from database.chroma import search_resources
from schemas.agents import FutureIdentity, GrowthGap, RecommendationItem
from services.llm import acomplete_json

SYSTEM_PROMPT = """You are the Curator Agent in FutureSelf OS.
You receive retrieved candidate resources and must rank the best ones for the user's
identity and growth gap. Optimize for personal value, NOT popularity or trends.
Every recommendation MUST include a clear WHY tied to the user's gap and future identity.
Prefer realistic difficulty and duration given available time."""


class RankedRecommendations(BaseModel):
    items: List[RecommendationItem] = Field(default_factory=list)


def _fallback_rank(
    retrieved: List[Dict[str, Any]],
    identity: FutureIdentity,
    gap: GrowthGap,
    available_minutes: int,
) -> List[RecommendationItem]:
    items: List[RecommendationItem] = []
    for row in retrieved[:6]:
        meta = row.get("metadata") or {}
        title = meta.get("title") or "Resource"
        items.append(
            RecommendationItem(
                title=title,
                description=meta.get("description") or row.get("document", "")[:280],
                type=meta.get("type") or "article",
                source=meta.get("source") or "unknown",
                url=meta.get("url") or "",
                difficulty=meta.get("difficulty") or "intermediate",
                duration=meta.get("duration") or "unknown",
                tags=[t for t in str(meta.get("tags") or "").split(",") if t],
                why=(
                    f"Selected to close the '{gap.biggest_weakness}' gap and advance toward "
                    f"{identity.dream_career}. Priority skill: {gap.highest_priority_skill}. "
                    f"Fits ~{available_minutes} minutes of daily capacity."
                ),
                impact_score=round((row.get("score") or 0.5) * 100, 2),
                relevance_score=round((row.get("score") or 0.5) * 100, 2),
            )
        )
    return items


async def run_curator_agent(
    identity: FutureIdentity | Dict[str, Any],
    gap: GrowthGap | Dict[str, Any],
    *,
    available_minutes: int = 60,
    user_profile: Dict[str, Any] | None = None,
) -> List[RecommendationItem]:
    identity_model = (
        identity if isinstance(identity, FutureIdentity) else FutureIdentity.model_validate(identity)
    )
    gap_model = gap if isinstance(gap, GrowthGap) else GrowthGap.model_validate(gap)

    from database.chroma import connect_chromadb, upsert_resources
    from database.seed_resources import SEED_RESOURCES

    connect_chromadb()
    if search_resources(identity_model.dream_career, n_results=1) == []:
        upsert_resources(SEED_RESOURCES)

    query = (
        f"{identity_model.dream_career} {gap_model.highest_priority_skill} "
        f"{gap_model.biggest_weakness} {gap_model.immediate_improvement_area} "
        f"{' '.join(identity_model.skills)} {' '.join(identity_model.interests)}"
    )
    profile_context = ""
    if user_profile:
        bookmarks = user_profile.get("bookmarks") or []
        feedback = user_profile.get("recommendation_feedback") or []
        profile_context = (
            f"\nRecent bookmarks: {bookmarks[:5]}"
            f"\nRecent recommendation feedback: {feedback[:5]}"
        )
    retrieved = search_resources(query, n_results=10)
    if not retrieved:
        upsert_resources(SEED_RESOURCES)
        retrieved = search_resources(query, n_results=10)
    fallback = _fallback_rank(retrieved, identity_model, gap_model, available_minutes)

    if not retrieved:
        # Absolute last resort: surface seed titles without vector scores
        fallback = _fallback_rank(
            [
                {
                    "metadata": {
                        "title": item["title"],
                        "description": item["description"],
                        "type": item["type"],
                        "source": item["source"],
                        "url": item.get("url", ""),
                        "difficulty": item.get("difficulty", "intermediate"),
                        "duration": item.get("duration", "unknown"),
                        "tags": ",".join(item.get("tags", [])),
                    },
                    "document": item["description"],
                    "score": 0.5,
                }
                for item in SEED_RESOURCES[:6]
            ],
            identity_model,
            gap_model,
            available_minutes,
        )
        return fallback

    try:
        ranked = await acomplete_json(
            system=SYSTEM_PROMPT,
            user=(
                f"Future Identity:\n{identity_model.model_dump_json(indent=2)}\n\n"
                f"Growth Gap:\n{gap_model.model_dump_json(indent=2)}\n\n"
                f"Available minutes today: {available_minutes}\n\n"
                f"User profile context:{profile_context}\n\n"
                f"Candidate resources:\n{retrieved}"
            ),
            schema=RankedRecommendations,
            temperature=0.4,
        )
        return ranked.items or fallback
    except Exception:
        return fallback
