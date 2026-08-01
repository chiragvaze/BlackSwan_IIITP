"""Curator Agent — ChromaDB RAG + public-source fallback + WHY explanations."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field

from database.chroma import search_resources, upsert_resources
from schemas.agents import FutureIdentity, GrowthGap, RecommendationItem
from services.llm import acomplete_json
from services.web_search import discover_public_resources
from utils.logging import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are the Curator Agent in FutureSelf OS.
Rank and refine candidate learning resources for the user's future identity and growth gap.
Optimize for personal transformation value — NEVER for trends or popularity.

Every recommendation MUST include:
- title, url (direct clickable link), why, estimated_time, difficulty
- identity_impact_score (0-100), priority (low|medium|high)
- type from: youtube, book, course, podcast, article, github, research_paper,
  community, tool, mini_project, mentor, open_source

Prefer a diverse mix across media types when possible.
Explain WHY in terms of the user's identity gap and goals.
"""

RELEVANCE_SCORE_THRESHOLD = 0.35
MIN_CHROMA_HITS = 3


class RankedRecommendations(BaseModel):
    items: List[RecommendationItem] = Field(default_factory=list)


def _to_candidate(row: Dict[str, Any]) -> Dict[str, Any]:
    meta = row.get("metadata") or {}
    if "title" in row and "metadata" not in row:
        return row
    return {
        "title": meta.get("title") or "Resource",
        "description": meta.get("description") or (row.get("document") or "")[:400],
        "type": meta.get("type") or "article",
        "source": meta.get("source") or "unknown",
        "url": meta.get("url") or "",
        "difficulty": meta.get("difficulty") or "intermediate",
        "duration": meta.get("duration") or "unknown",
        "tags": [t for t in str(meta.get("tags") or "").split(",") if t],
        "score": row.get("score"),
    }


def _priority_from_score(score: float) -> str:
    if score >= 75:
        return "high"
    if score >= 45:
        return "medium"
    return "low"


def _fallback_rank(
    retrieved: List[Dict[str, Any]],
    identity: FutureIdentity,
    gap: GrowthGap,
    available_minutes: int,
) -> List[RecommendationItem]:
    items: List[RecommendationItem] = []
    for idx, row in enumerate(retrieved[:8]):
        candidate = _to_candidate(row)
        score = float(candidate.get("score") or (0.75 - idx * 0.05))
        if score <= 1.0:
            impact = round(score * 100, 2)
        else:
            impact = round(min(100.0, score), 2)
        duration = candidate.get("duration") or "unknown"
        items.append(
            RecommendationItem(
                title=str(candidate.get("title") or "Resource"),
                description=str(candidate.get("description") or ""),
                type=str(candidate.get("type") or "article"),
                source=str(candidate.get("source") or "unknown"),
                url=str(candidate.get("url") or ""),
                difficulty=str(candidate.get("difficulty") or "intermediate"),
                duration=str(duration),
                estimated_time=str(duration),
                tags=list(candidate.get("tags") or []),
                why=(
                    f"Advances your path to {identity.dream_career} by targeting "
                    f"'{gap.biggest_weakness}' and priority skill "
                    f"'{gap.highest_priority_skill}'. Fits ~{available_minutes}m capacity."
                ),
                impact_score=impact,
                identity_impact_score=impact,
                relevance_score=impact,
                priority=_priority_from_score(impact),
            )
        )
    return items


def _chroma_quality_ok(retrieved: List[Dict[str, Any]]) -> bool:
    if len(retrieved) < MIN_CHROMA_HITS:
        return False
    top = retrieved[0].get("score")
    if top is None:
        return len(retrieved) >= MIN_CHROMA_HITS
    return float(top) >= RELEVANCE_SCORE_THRESHOLD


async def run_curator_agent(
    identity: FutureIdentity | Dict[str, Any],
    gap: GrowthGap | Dict[str, Any],
    *,
    available_minutes: int = 60,
    query: Optional[str] = None,
    user_goals: Optional[List[str]] = None,
    cache_web_results: bool = True,
) -> List[RecommendationItem]:
    identity_model = (
        identity if isinstance(identity, FutureIdentity) else FutureIdentity.model_validate(identity)
    )
    gap_model = gap if isinstance(gap, GrowthGap) else GrowthGap.model_validate(gap)

    from database.chroma import connect_chromadb
    from database.seed_resources import SEED_RESOURCES

    connect_chromadb()
    if search_resources(identity_model.dream_career or "growth", n_results=1) == []:
        upsert_resources(SEED_RESOURCES)

    search_query = " ".join(
        part
        for part in [
            query or "",
            identity_model.dream_career,
            gap_model.highest_priority_skill,
            gap_model.biggest_weakness,
            gap_model.immediate_improvement_area,
            " ".join(identity_model.skills[:5]),
            " ".join(identity_model.interests[:5]),
            " ".join((user_goals or [])[:3]),
        ]
        if part
    ).strip()

    retrieved = search_resources(search_query, n_results=12)
    used_web = False

    if not _chroma_quality_ok(retrieved):
        logger.info("curator_web_fallback", query=search_query, chroma_hits=len(retrieved))
        public = await discover_public_resources(search_query, limit=12)
        if public:
            used_web = True
            if cache_web_results:
                try:
                    upsert_resources(public)
                except Exception as exc:
                    logger.warning("cache_web_results_failed", error=str(exc))
            # Merge chroma + public as candidate rows
            public_rows = [
                {
                    "metadata": {
                        "title": p["title"],
                        "description": p.get("description", ""),
                        "type": p.get("type", "article"),
                        "source": p.get("source", "web"),
                        "url": p.get("url", ""),
                        "difficulty": p.get("difficulty", "intermediate"),
                        "duration": p.get("duration", "unknown"),
                        "tags": ",".join(p.get("tags") or []),
                    },
                    "document": p.get("description", ""),
                    "score": 0.72,
                }
                for p in public
            ]
            retrieved = public_rows + retrieved

    if not retrieved:
        upsert_resources(SEED_RESOURCES)
        retrieved = search_resources(search_query, n_results=10)

    fallback = _fallback_rank(retrieved, identity_model, gap_model, available_minutes)

    try:
        ranked = await acomplete_json(
            system=SYSTEM_PROMPT,
            user=(
                f"User question/context: {query or 'general growth'}\n"
                f"Future Identity:\n{identity_model.model_dump_json(indent=2)}\n\n"
                f"Growth Gap:\n{gap_model.model_dump_json(indent=2)}\n\n"
                f"Goals: {user_goals or []}\n"
                f"Available minutes today: {available_minutes}\n"
                f"Candidates sourced from {'ChromaDB + public web' if used_web else 'ChromaDB'}:\n"
                f"{[_to_candidate(r) for r in retrieved[:12]]}\n\n"
                "Return 4-8 best recommendations with complete fields and direct URLs."
            ),
            schema=RankedRecommendations,
            temperature=0.35,
        )
        items = ranked.items or fallback
    except Exception as exc:
        logger.warning("curator_llm_rank_failed", error=str(exc))
        items = fallback

    # Normalize required fields
    normalized: List[RecommendationItem] = []
    for item in items:
        data = item.model_dump() if isinstance(item, RecommendationItem) else dict(item)
        if not data.get("estimated_time"):
            data["estimated_time"] = data.get("duration") or "unknown"
        if not data.get("identity_impact_score"):
            data["identity_impact_score"] = data.get("impact_score") or 50
        if not data.get("impact_score"):
            data["impact_score"] = data["identity_impact_score"]
        if not data.get("priority"):
            data["priority"] = _priority_from_score(float(data["identity_impact_score"]))
        if not data.get("why"):
            data["why"] = (
                f"Supports becoming {identity_model.dream_career} by addressing "
                f"{gap_model.immediate_improvement_area}."
            )
        normalized.append(RecommendationItem.model_validate(data))
    return normalized
