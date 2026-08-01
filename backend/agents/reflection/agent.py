"""Reflection Agent — turns today's experience into persistent memory and honest insight.

Uses the centralized prompt library with behavior scores, streak, and recent
recommendations so insights are data-backed rather than generic.
"""

from __future__ import annotations

import logging
import time
from typing import Any, Dict, List, Optional

from schemas.agents import ReflectionInput, ReflectionResult
from services.llm import acomplete_json
from services.llm.prompts import REFLECTION_SYSTEM, build_reflection_user

logger = logging.getLogger(__name__)


def _heuristic_reflection(
    payload: ReflectionInput,
    behavior: Dict[str, Any],
    streak: int,
) -> ReflectionResult:
    """Produce a data-grounded reflection without LLM as a fallback."""
    focus = float(behavior.get("focus_score", 50))
    consistency = float(behavior.get("consistency_score", 50))
    energy = float(behavior.get("energy_score", 50))
    discipline = float(behavior.get("discipline_score", 50))

    # Identify the weakest dimension for a specific insight
    score_map = {
        "focus": focus,
        "consistency": consistency,
        "energy": energy,
        "discipline": discipline,
    }
    weakest = min(score_map, key=score_map.get)  # type: ignore[arg-type]
    weakest_score = score_map[weakest]

    # Energy trend
    energy_trend = "rising" if energy >= 65 else "declining" if energy < 40 else "stable"

    # Build an honest, data-citing insight
    distraction_note = ""
    if payload.distracted_by:
        distraction_note = (
            f"Your reported distraction ('{payload.distracted_by}') correlates with "
            f"your {weakest}_score of {weakest_score:.0f}. "
        )

    win_note = ""
    if payload.proud_of:
        win_note = f"The win '{payload.proud_of}' shows capacity that needs to be protected. "
    else:
        win_note = "Even on low-output days, the act of showing up and reflecting builds the habit. "

    insights = (
        f"{distraction_note}"
        f"{win_note}"
        f"Today's behavior scores: focus {focus:.0f}, consistency {consistency:.0f}, "
        f"energy {energy:.0f}, discipline {discipline:.0f}. "
        f"Tomorrow's improvement focus: '{payload.improve_tomorrow or 'protect your primary work block'}'."
    )

    return ReflectionResult(
        distracted_by=payload.distracted_by,
        proud_of=payload.proud_of,
        learned=payload.learned,
        improve_tomorrow=payload.improve_tomorrow,
        mood=payload.mood,
        insights=insights.strip(),
        memory_updates={
            "last_distraction": payload.distracted_by,
            "last_win": payload.proud_of,
            "last_lesson": payload.learned,
            "next_focus": payload.improve_tomorrow,
            "mood": payload.mood,
            "streak_context": (
                f"{streak}-day streak — "
                f"{'momentum building' if streak >= 3 else 'streak starting' if streak > 0 else 'restart today'}"
            ),
            "energy_trend": energy_trend,
        },
    )


async def run_reflection_agent(
    data: ReflectionInput | Dict[str, Any],
    *,
    identity_summary: str = "",
    gap_summary: str = "",
    identity: Dict[str, Any] | None = None,
    behavior: Dict[str, Any] | None = None,
    streak: int = 0,
    recent_recommendations: Optional[List[str]] = None,
) -> ReflectionResult:
    """Generate honest, data-grounded reflection insights and memory updates.

    Args:
        data: Raw reflection input from the user.
        identity_summary: One-sentence identity summary for context.
        gap_summary: One-sentence gap summary for context.
        identity: Full identity dict (used if identity_summary is empty).
        behavior: Behavior scores dict from behavior agent.
        streak: Current consecutive-day streak count.
        recent_recommendations: Titles of recent recommendations given.

    Returns:
        A validated :class:`ReflectionResult`.
    """
    payload = data if isinstance(data, ReflectionInput) else ReflectionInput.model_validate(data)
    behavior_dict = behavior or {}
    identity_dict = identity or {}

    # Resolve identity_summary from identity dict if not provided directly
    if not identity_summary and identity_dict:
        identity_summary = str(
            identity_dict.get("summary") or identity_dict.get("dream_career") or ""
        )

    fallback = _heuristic_reflection(payload, behavior_dict, streak)

    t0 = time.perf_counter()
    try:
        result = await acomplete_json(
            system=REFLECTION_SYSTEM,
            user=build_reflection_user(
                data=payload.model_dump(),
                identity=identity_dict or {"summary": identity_summary},
                gap={"gap_summary": gap_summary},
                behavior=behavior_dict,
                streak=streak,
                recent_recommendations=recent_recommendations,
            ),
            schema=ReflectionResult,
            temperature=0.4,
        )
        # Ensure memory_updates always has streak_context and energy_trend
        if "streak_context" not in result.memory_updates:
            result.memory_updates["streak_context"] = fallback.memory_updates["streak_context"]
        if "energy_trend" not in result.memory_updates:
            result.memory_updates["energy_trend"] = fallback.memory_updates["energy_trend"]

        elapsed = round(time.perf_counter() - t0, 2)
        logger.info(
            "reflection_agent_completed",
            extra={"elapsed_s": elapsed, "mood": result.mood, "streak": streak},
        )
        return result
    except Exception as exc:
        logger.warning("reflection_agent_fallback", extra={"error": str(exc)})
        return fallback
