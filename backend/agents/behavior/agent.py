"""Behavior Agent — numerical, explainable current-self scores.

Uses the centralized prompt library for calibrated, data-citing explanations.
The heuristic fallback is always computed first as a safety net.
"""

from __future__ import annotations

import logging
import time
from typing import Any, Dict

from schemas.agents import BehaviorInput, BehaviorScores
from services.llm import acomplete_json
from services.llm.prompts import BEHAVIOR_SYSTEM, build_behavior_user

logger = logging.getLogger(__name__)


def _heuristic_scores(data: BehaviorInput) -> BehaviorScores:
    """Deterministic scoring as a fallback when the LLM is unavailable.

    Calibrated to match the prompt anchors:
    70+ = meaningfully productive, 30–49 = below baseline, <30 = struggling.
    """
    productive = data.study_hours + data.coding_hours
    completion = 0.0
    if data.planned_tasks > 0:
        completion = min(100.0, (data.completed_tasks / data.planned_tasks) * 100)

    # Focus: weighted balance of productive hours vs. passive screen time
    focus = max(0.0, min(100.0, productive * 15 - data.screen_time_hours * 5 + 20))

    # Energy: mapped from mood with calibrated anchors
    energy_map = {
        "energized": 88,
        "good": 74,
        "neutral": 55,
        "tired": 33,
        "burned_out": 18,
    }
    energy = float(energy_map.get(data.mood.lower(), 55))

    # Consistency: tracks sustained effort and completion together
    consistency = max(20.0, min(100.0, productive * 13 + completion * 0.35))

    # Discipline: completion rate weighted more heavily than raw hours
    discipline = max(15.0, min(100.0, completion * 0.65 + productive * 8))

    behavior = round((focus + energy + consistency + discipline) / 4, 2)

    return BehaviorScores(
        behavior_score=behavior,
        focus_score=round(focus, 2),
        energy_score=round(energy, 2),
        consistency_score=round(consistency, 2),
        discipline_score=round(discipline, 2),
        explanations={
            "focus_score": (
                f"{productive:.1f}h productive work ({data.study_hours}h study + "
                f"{data.coding_hours}h coding) vs {data.screen_time_hours:.1f}h screen time "
                f"→ focus score {round(focus)}."
            ),
            "energy_score": (
                f"Mood reported as '{data.mood}' maps to energy score {round(energy)} "
                f"on the calibrated scale."
            ),
            "consistency_score": (
                f"{data.completed_tasks}/{data.planned_tasks} tasks completed "
                f"with {productive:.1f}h total effort → consistency {round(consistency)}."
            ),
            "discipline_score": (
                f"Completion rate ({completion:.0f}%) weighted at 65% + "
                f"hours at 35% → discipline {round(discipline)}."
            ),
            "behavior_score": (
                f"Average of focus ({round(focus)}), energy ({round(energy)}), "
                f"consistency ({round(consistency)}), discipline ({round(discipline)}) "
                f"= overall behavior {behavior}."
            ),
        },
        raw_signals=data.model_dump(),
    )


async def run_behavior_agent(
    data: BehaviorInput | Dict[str, Any],
    *,
    user_profile: Dict[str, Any] | None = None,
) -> BehaviorScores:
    """Score today's behavior signals with LLM reasoning.

    Args:
        data: Raw behavioral signals from the request.
        user_profile: Optional profile dict for richer context injection.

    Returns:
        A validated :class:`BehaviorScores` instance.
    """
    payload = data if isinstance(data, BehaviorInput) else BehaviorInput.model_validate(data)
    heuristic = _heuristic_scores(payload)

    # Build profile context string for the prompt
    profile_context = ""
    if user_profile:
        career = user_profile.get("dream_career", "")
        goals = user_profile.get("goals", [])
        profile_context = (
            f"Career goal: {career}. "
            f"Top goal: {goals[0] if goals else 'not specified'}."
        )

    t0 = time.perf_counter()
    try:
        result = await acomplete_json(
            system=BEHAVIOR_SYSTEM,
            user=build_behavior_user(payload.model_dump(), profile_context=profile_context),
            schema=BehaviorScores,
            temperature=0.2,
        )
        result.raw_signals = payload.model_dump()
        elapsed = round(time.perf_counter() - t0, 2)
        logger.info(
            "behavior_agent_completed",
            extra={
                "elapsed_s": elapsed,
                "behavior_score": result.behavior_score,
                "focus_score": result.focus_score,
            },
        )
        return result
    except Exception as exc:
        logger.warning(
            "behavior_agent_fallback",
            extra={"error": str(exc)},
        )
        return heuristic
