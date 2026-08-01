"""Growth score calculation per PRD formula."""

from typing import Mapping

WEIGHTS = {
    "habits": 0.35,
    "consistency": 0.25,
    "learning_progress": 0.20,
    "reflection": 0.10,
    "goal_completion": 0.10,
}


def calculate_growth_score(components: Mapping[str, float]) -> float:
    """
    Growth Score =
      Habits 35% + Consistency 25% + Learning Progress 20%
      + Reflection 10% + Goal Completion 10%
    Each component is expected in the 0–100 range.
    """
    total = 0.0
    for key, weight in WEIGHTS.items():
        value = float(components.get(key, 0.0))
        clamped = max(0.0, min(100.0, value))
        total += clamped * weight
    return round(total, 2)
