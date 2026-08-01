"""Growth Gap Agent — diagnoses the most important gap between Current Self and Future Self.

Uses the centralized prompt library so gap_summary is always concrete and data-grounded.
"""

from __future__ import annotations

import logging
import time
from typing import Any, Dict

from schemas.agents import BehaviorScores, FutureIdentity, GrowthGap
from services.llm import acomplete_json
from services.llm.prompts import GAP_SYSTEM, build_gap_user

logger = logging.getLogger(__name__)


def _heuristic_gap(
    identity: FutureIdentity,
    behavior: BehaviorScores,
    user_profile: Dict[str, Any] | None = None,
) -> GrowthGap:
    """Deterministic gap analysis as LLM fallback.

    Selects the gap that is most likely to block the dream career,
    not simply the lowest score.
    """
    career = identity.dream_career.lower()

    # Career-aware weighting: which dimension matters most for this career?
    # Consistency + discipline matter most for skill-building careers.
    # Focus matters most for research/creative careers.
    weights: Dict[str, float] = {
        "focus": 1.0,
        "energy": 0.8,
        "consistency": 1.2,  # compound learning requires showing up daily
        "discipline": 1.1,
    }
    # Amplify consistency/discipline for technical/engineering careers
    if any(kw in career for kw in ("engineer", "developer", "scientist", "researcher", "analyst")):
        weights["consistency"] = 1.5
        weights["discipline"] = 1.3

    score_map = {
        "focus": behavior.focus_score,
        "energy": behavior.energy_score,
        "consistency": behavior.consistency_score,
        "discipline": behavior.discipline_score,
    }

    # Weighted gap = how far from 80 (a reasonable "good" target), amplified by weight
    weighted_gaps = {
        dim: max(0.0, 80 - score) * weights[dim]
        for dim, score in score_map.items()
    }
    weakness = max(weighted_gaps, key=weighted_gaps.get)  # type: ignore[arg-type]
    weakness_score = score_map[weakness]

    priority_skill = identity.skills[0] if identity.skills else "deliberate daily practice"
    goals = (user_profile or {}).get("goals", [])
    goal_str = goals[0] if goals else "your primary goal"

    gap_summary = (
        f"Your path to becoming a {identity.dream_career} is currently most blocked by "
        f"a {weakness}_score of {weakness_score:.0f} — "
        f"{'below the consistency threshold needed for compound technical skill growth.' if weakness == 'consistency' else 'limiting your productive output.'}"
    )

    return GrowthGap(
        biggest_weakness=weakness,
        biggest_opportunity=f"Build daily momentum on {priority_skill} toward {goal_str}",
        highest_priority_skill=priority_skill,
        immediate_improvement_area=(
            f"Protect a dedicated {weakness}-building block each day "
            f"(start with 25 minutes, non-negotiable)"
        ),
        priority="high" if weakness_score < 50 else "medium",
        gap_summary=gap_summary,
        metric_deltas={
            dim: round(max(0.0, 80 - score), 2)  # gap from 80 target, not from 100
            for dim, score in score_map.items()
        },
    )


async def run_growth_gap_agent(
    identity: FutureIdentity | Dict[str, Any],
    behavior: BehaviorScores | Dict[str, Any],
    *,
    user_profile: Dict[str, Any] | None = None,
) -> GrowthGap:
    """Identify the primary growth gap between current behavior and future identity.

    Args:
        identity: Future Identity from the identity agent.
        behavior: Behavior scores from the behavior agent.
        user_profile: Optional raw profile for goals/learning style context.

    Returns:
        A validated :class:`GrowthGap` instance.
    """
    identity_model = (
        identity if isinstance(identity, FutureIdentity) else FutureIdentity.model_validate(identity)
    )
    behavior_model = (
        behavior if isinstance(behavior, BehaviorScores) else BehaviorScores.model_validate(behavior)
    )
    fallback = _heuristic_gap(identity_model, behavior_model, user_profile)

    profile_context = ""
    if user_profile:
        goals = user_profile.get("goals", [])
        learning_style = user_profile.get("learning_style", "")
        profile_context = (
            f"Goals: {', '.join(str(g) for g in goals[:3]) or 'not specified'}. "
            f"Learning style: {learning_style or 'not specified'}."
        )

    t0 = time.perf_counter()
    try:
        result = await acomplete_json(
            system=GAP_SYSTEM,
            user=build_gap_user(
                identity_model.model_dump(),
                behavior_model.model_dump(),
                profile_context=profile_context,
            ),
            schema=GrowthGap,
            temperature=0.25,
        )
        elapsed = round(time.perf_counter() - t0, 2)
        logger.info(
            "gap_agent_completed",
            extra={
                "elapsed_s": elapsed,
                "weakness": result.biggest_weakness,
                "priority": result.priority,
            },
        )
        return result
    except Exception as exc:
        logger.warning("gap_agent_fallback", extra={"error": str(exc)})
        return fallback
