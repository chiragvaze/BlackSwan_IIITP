"""Curator Agent — RAG over ChromaDB + LLM ranking with rich personalization.

Uses the centralized prompt library for context-rich ranking prompts.
Injects mood, reflections, and feedback signals to avoid generic recommendations.
"""

from __future__ import annotations

import logging
import time
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field

from database.chroma import search_resources
from schemas.agents import FutureIdentity, GrowthGap, RecommendationItem
from services.llm import acomplete_json
from services.llm.prompts import CURATOR_SYSTEM, build_curator_user

logger = logging.getLogger(__name__)


class RankedRecommendations(BaseModel):
    items: List[RecommendationItem] = Field(default_factory=list)


def _fallback_rank(
    retrieved: List[Dict[str, Any]],
    identity: FutureIdentity,
    gap: GrowthGap,
    available_minutes: int,
    mood: str = "neutral",
) -> List[RecommendationItem]:
    """Build a reasonable ranked list without LLM when fallback is needed."""
    items: List[RecommendationItem] = []
    for row in retrieved[:6]:
        meta = row.get("metadata") or {}
        title = meta.get("title") or "Resource"
        score = row.get("score") or 0.5

        # Preference: shorter resources when tired/burned_out
        duration_str = meta.get("duration") or "unknown"
        if mood in ("tired", "burned_out") and "hour" in duration_str.lower():
            try:
                hrs = float(duration_str.split()[0])
                if hrs > 1:
                    score *= 0.7  # downweight long resources when tired
            except (ValueError, IndexError):
                pass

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
                why_this=f"Selected to address '{gap.biggest_weakness}'.",
                why_now=f"Fits your {available_minutes}-minute daily window.",
                expected_impact=f"Helps build {gap.highest_priority_skill}.",
                what_if_ignored="You may stagnate on your primary weakness.",
                next_action="Review this resource for 15 minutes today.",
                learning_outcome="Foundation in this topic.",
                why=(
                    f"Selected to address '{gap.biggest_weakness}' — "
                    f"the primary gap on your path to becoming a {identity.dream_career}. "
                    f"Priority skill: {gap.highest_priority_skill}. "
                    f"Fits within your {available_minutes}-minute daily window."
                ),
                impact_score=round(score * 100, 2),
                relevance_score=round(score * 100, 2),
                confidence_score=round(score * 80, 2),  # fallback = lower confidence
                novelty_score=round((1 - score) * 60, 2),  # inverse of familiarity
            )
        )
    return items


async def run_curator_agent(
    identity: FutureIdentity | Dict[str, Any],
    gap: GrowthGap | Dict[str, Any],
    *,
    available_minutes: int = 60,
    user_profile: Dict[str, Any] | None = None,
    mood: str = "neutral",
    recent_reflections: Optional[List[str]] = None,
) -> List[RecommendationItem]:
    """Retrieve and rank personalized resources using RAG + LLM curation.

    Args:
        identity: Future Identity from identity agent.
        gap: Growth Gap from gap agent.
        available_minutes: Daily time budget in minutes.
        user_profile: Full profile for bookmark/feedback filtering.
        mood: Current mood from STM (affects resource length preference).
        recent_reflections: Recent reflection insight strings for context.

    Returns:
        Up to 6 ranked :class:`RecommendationItem` instances.
    """
    identity_model = (
        identity if isinstance(identity, FutureIdentity) else FutureIdentity.model_validate(identity)
    )
    gap_model = gap if isinstance(gap, GrowthGap) else GrowthGap.model_validate(gap)

    # Ensure ChromaDB has resources
    from database.chroma import connect_chromadb, upsert_resources
    from database.seed_resources import SEED_RESOURCES

    connect_chromadb()
    if search_resources(identity_model.dream_career, n_results=1) == []:
        upsert_resources(SEED_RESOURCES)

    # Build a rich semantic query combining gap + identity signals
    query_parts = [
        identity_model.dream_career,
        gap_model.highest_priority_skill,
        gap_model.biggest_weakness,
        gap_model.immediate_improvement_area,
        " ".join(identity_model.skills[:4]),
        " ".join(identity_model.interests[:3]),
    ]
    query = " ".join(p for p in query_parts if p)

    retrieved = search_resources(query, n_results=12)
    if not retrieved:
        upsert_resources(SEED_RESOURCES)
        retrieved = search_resources(query, n_results=12)

    fallback = _fallback_rank(retrieved, identity_model, gap_model, available_minutes, mood)

    if not retrieved:
        # Absolute last resort: surface seed titles without vector scores
        seed_rows = [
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
        ]
        return _fallback_rank(seed_rows, identity_model, gap_model, available_minutes, mood)

    # Build profile context for prompt (bookmarks to avoid + feedback)
    profile_context_parts = []
    if user_profile:
        bookmarks = user_profile.get("bookmarks") or []
        feedback = user_profile.get("recommendation_feedback") or []
        bookmark_titles = [b.get("title") for b in bookmarks[:5] if b.get("title")]
        if bookmark_titles:
            profile_context_parts.append(
                f"Already bookmarked (avoid repeating): {', '.join(bookmark_titles)}"
            )
        liked = [
            f["item"].get("title")
            for f in feedback[-10:]
            if f.get("action") in ("like", "bookmark", "complete") and f.get("item")
        ]
        disliked = [
            f["item"].get("title")
            for f in feedback[-10:]
            if f.get("action") in ("dislike", "hide") and f.get("item")
        ]
        if liked:
            profile_context_parts.append(f"User liked: {', '.join(liked[:3])}")
        if disliked:
            profile_context_parts.append(f"User disliked/hid: {', '.join(disliked[:3])}")

    profile_context = "\n".join(profile_context_parts)

    t0 = time.perf_counter()
    try:
        ranked = await acomplete_json(
            system=CURATOR_SYSTEM,
            user=build_curator_user(
                identity=identity_model.model_dump(),
                gap=gap_model.model_dump(),
                retrieved=retrieved,
                available_minutes=available_minutes,
                profile_context=profile_context,
                mood=mood,
                recent_reflections=recent_reflections,
                feedback_history=profile_context,
            ),
            schema=RankedRecommendations,
            temperature=0.4,
        )
        elapsed = round(time.perf_counter() - t0, 2)
        result_items = ranked.items or fallback
        logger.info(
            "curator_agent_completed",
            extra={
                "elapsed_s": elapsed,
                "items_returned": len(result_items),
                "mood": mood,
            },
        )
        return result_items
    except Exception as exc:
        logger.warning("curator_agent_fallback", extra={"error": str(exc)})
        return fallback
