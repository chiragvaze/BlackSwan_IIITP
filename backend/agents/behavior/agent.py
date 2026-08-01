"""Behavior Agent — numerical, explainable current-self scores."""

from __future__ import annotations

from typing import Any, Dict

from schemas.agents import BehaviorInput, BehaviorScores
from services.llm import acomplete_json

SYSTEM_PROMPT = """You are the Behavior Agent in FutureSelf OS.
Analyze current behavior signals and return numerical scores (0-100) that are explainable.
Scores: behavior_score, focus_score, energy_score, consistency_score, discipline_score.
Each explanation must cite the input signals. Do not recommend resources."""


def _heuristic_scores(data: BehaviorInput) -> BehaviorScores:
    productive = data.study_hours + data.coding_hours
    completion = 0.0
    if data.planned_tasks > 0:
        completion = min(100.0, (data.completed_tasks / data.planned_tasks) * 100)
    focus = max(0.0, min(100.0, productive * 18 - data.screen_time_hours * 4))
    energy_map = {
        "energized": 90,
        "good": 75,
        "neutral": 55,
        "tired": 35,
        "burned_out": 20,
    }
    energy = float(energy_map.get(data.mood.lower(), 55))
    consistency = max(20.0, min(100.0, productive * 15 + completion * 0.3))
    discipline = max(15.0, min(100.0, completion * 0.6 + productive * 10))
    behavior = round((focus + energy + consistency + discipline) / 4, 2)
    return BehaviorScores(
        behavior_score=behavior,
        focus_score=round(focus, 2),
        energy_score=round(energy, 2),
        consistency_score=round(consistency, 2),
        discipline_score=round(discipline, 2),
        explanations={
            "focus_score": f"Derived from {productive:.1f}h productive work vs {data.screen_time_hours:.1f}h screen time.",
            "energy_score": f"Mood reported as '{data.mood}'.",
            "consistency_score": f"Task completion {data.completed_tasks}/{data.planned_tasks} with {productive:.1f}h effort.",
            "discipline_score": "Discipline inferred from completion rate and sustained work blocks.",
            "behavior_score": "Average of focus, energy, consistency, and discipline.",
        },
        raw_signals=data.model_dump(),
    )


async def run_behavior_agent(data: BehaviorInput | Dict[str, Any]) -> BehaviorScores:
    payload = data if isinstance(data, BehaviorInput) else BehaviorInput.model_validate(data)
    heuristic = _heuristic_scores(payload)
    try:
        result = await acomplete_json(
            system=SYSTEM_PROMPT,
            user=f"Behavior signals:\n{payload.model_dump_json(indent=2)}",
            schema=BehaviorScores,
            temperature=0.2,
        )
        result.raw_signals = payload.model_dump()
        return result
    except Exception:
        return heuristic
