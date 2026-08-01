"""Growth Gap Agent — compares Current Self vs Future Self."""

from __future__ import annotations

from typing import Any, Dict

from schemas.agents import BehaviorScores, FutureIdentity, GrowthGap
from services.llm import acomplete_json

SYSTEM_PROMPT = """You are the Growth Gap Agent in FutureSelf OS.
Compare Current Self behavior scores with Future Identity.
Determine: biggest_weakness, biggest_opportunity, highest_priority_skill,
immediate_improvement_area, and priority (low|medium|high).
Be blunt, specific, and actionable. Do not recommend specific media."""


def _heuristic_gap(identity: FutureIdentity, behavior: BehaviorScores) -> GrowthGap:
    score_map = {
        "focus": behavior.focus_score,
        "energy": behavior.energy_score,
        "consistency": behavior.consistency_score,
        "discipline": behavior.discipline_score,
    }
    weakness = min(score_map, key=score_map.get)
    priority_skill = identity.skills[0] if identity.skills else "deliberate practice"
    return GrowthGap(
        biggest_weakness=weakness,
        biggest_opportunity=f"Build daily momentum toward becoming {identity.dream_career}",
        highest_priority_skill=priority_skill,
        immediate_improvement_area=f"Raise {weakness} with short, protected practice blocks",
        priority="high" if score_map[weakness] < 50 else "medium",
        gap_summary=(
            f"Future identity targets {identity.dream_career}, but current {weakness} "
            f"({score_map[weakness]}) is the primary blocker."
        ),
        metric_deltas={k: round(100 - v, 2) for k, v in score_map.items()},
    )


async def run_growth_gap_agent(
    identity: FutureIdentity | Dict[str, Any],
    behavior: BehaviorScores | Dict[str, Any],
) -> GrowthGap:
    identity_model = (
        identity if isinstance(identity, FutureIdentity) else FutureIdentity.model_validate(identity)
    )
    behavior_model = (
        behavior if isinstance(behavior, BehaviorScores) else BehaviorScores.model_validate(behavior)
    )
    fallback = _heuristic_gap(identity_model, behavior_model)
    try:
        return await acomplete_json(
            system=SYSTEM_PROMPT,
            user=(
                f"Future Identity:\n{identity_model.model_dump_json(indent=2)}\n\n"
                f"Current Behavior:\n{behavior_model.model_dump_json(indent=2)}"
            ),
            schema=GrowthGap,
            temperature=0.3,
        )
    except Exception:
        return fallback
