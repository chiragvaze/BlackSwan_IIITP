"""Planner Agent — converts recommendations into realistic timed blocks."""

from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Any, Dict, List

from schemas.agents import DailyPlan, PlanBlock, RecommendationItem
from services.llm import acomplete_json

SYSTEM_PROMPT = """You are the Planner Agent in FutureSelf OS.
Convert personalized recommendations into a realistic schedule of timed blocks.
Prefer short completable sessions (watch/learn → practice → reflection).
Optimize for realistic completion given available minutes. Never overload the day."""


def _heuristic_plan(
    recommendations: List[RecommendationItem],
    available_minutes: int,
    mission: str,
) -> DailyPlan:
    start = datetime.combine(date.today(), datetime.strptime("20:00", "%H:%M").time())
    remaining = max(30, available_minutes)
    blocks: List[PlanBlock] = []
    primary = recommendations[0] if recommendations else None

    learn_mins = min(15, remaining // 3 or 15)
    practice_mins = min(20, max(10, remaining // 2))
    reflect_mins = min(5, max(5, remaining - learn_mins - practice_mins))

    cursor = start
    if primary:
        end = cursor + timedelta(minutes=learn_mins)
        blocks.append(
            PlanBlock(
                start_time=cursor.strftime("%H:%M"),
                end_time=end.strftime("%H:%M"),
                activity=f"Watch / learn: {primary.title}",
                duration_minutes=learn_mins,
                resource_title=primary.title,
                notes=primary.why,
            )
        )
        cursor = end
        end = cursor + timedelta(minutes=practice_mins)
        blocks.append(
            PlanBlock(
                start_time=cursor.strftime("%H:%M"),
                end_time=end.strftime("%H:%M"),
                activity="Practice what you learned",
                duration_minutes=practice_mins,
                resource_title=primary.title,
                notes="Apply immediately to reinforce identity-aligned skills.",
            )
        )
        cursor = end
    end = cursor + timedelta(minutes=reflect_mins)
    blocks.append(
        PlanBlock(
            start_time=cursor.strftime("%H:%M"),
            end_time=end.strftime("%H:%M"),
            activity="Reflection",
            duration_minutes=reflect_mins,
            notes="Capture distractions, pride, learning, and tomorrow's improvement.",
        )
    )
    total = sum(b.duration_minutes for b in blocks)
    return DailyPlan(
        date=date.today().isoformat(),
        mission=mission,
        blocks=blocks,
        total_minutes=total,
        rationale="Short learn → practice → reflect loop designed for completion.",
    )


async def run_planner_agent(
    recommendations: List[RecommendationItem] | List[Dict[str, Any]],
    *,
    available_minutes: int = 60,
    gap_summary: str = "",
    dream_career: str = "",
) -> DailyPlan:
    rec_models = [
        r if isinstance(r, RecommendationItem) else RecommendationItem.model_validate(r)
        for r in recommendations
    ]
    mission = f"Move closer to becoming {dream_career or 'your future self'}"
    fallback = _heuristic_plan(rec_models, available_minutes, mission)
    try:
        return await acomplete_json(
            system=SYSTEM_PROMPT,
            user=(
                f"Date: {date.today().isoformat()}\n"
                f"Available minutes: {available_minutes}\n"
                f"Dream career: {dream_career}\n"
                f"Gap summary: {gap_summary}\n"
                f"Recommendations:\n{[r.model_dump() for r in rec_models[:5]]}"
            ),
            schema=DailyPlan,
            temperature=0.3,
        )
    except Exception:
        return fallback
