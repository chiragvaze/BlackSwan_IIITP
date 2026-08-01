"""Planner Agent — converts recommendations into a realistic timed daily schedule.

Uses the centralized prompt library with mood, time-of-day, and identity context
so the plan adapts to the user's current state rather than being a fixed template.
"""

from __future__ import annotations

import logging
import time
from datetime import date, datetime, timedelta
from typing import Any, Dict, List

from schemas.agents import DailyPlan, FutureIdentity, PlanBlock, RecommendationItem
from services.llm import acomplete_json
from services.llm.prompts import PLANNER_SYSTEM, build_planner_user

logger = logging.getLogger(__name__)


def _heuristic_plan(
    recommendations: List[RecommendationItem],
    available_minutes: int,
    mission: str,
    mood: str = "neutral",
) -> DailyPlan:
    """Build a mood-aware schedule without LLM as a reliable fallback."""
    hour = datetime.now().hour
    # Start time: use current hour if evening (17:00+), else default to 20:00
    start_hour = max(hour + 1, 20) if hour >= 17 else 20
    start = datetime.combine(date.today(), datetime.strptime(f"{start_hour:02d}:00", "%H:%M").time())

    remaining = max(30, min(available_minutes, 180))  # cap at 3h
    blocks: List[PlanBlock] = []
    primary = recommendations[0] if recommendations else None

    # Mood-aware block sizing
    if mood in ("energized", "good"):
        learn_mins = min(45, remaining // 3)
        practice_mins = min(60, remaining // 2)
        reflect_mins = min(10, max(5, remaining - learn_mins - practice_mins))
    elif mood in ("tired", "burned_out"):
        learn_mins = min(15, remaining // 4)
        practice_mins = min(20, remaining // 3)
        reflect_mins = 10
    else:  # neutral
        learn_mins = min(25, remaining // 3)
        practice_mins = min(35, remaining // 2)
        reflect_mins = min(10, max(5, remaining - learn_mins - practice_mins))

    cursor = start
    if primary:
        # Block 1: Learn / consume
        end = cursor + timedelta(minutes=learn_mins)
        blocks.append(
            PlanBlock(
                time_of_day="evening" if start_hour >= 17 else "afternoon" if start_hour >= 12 else "morning",
                start_time=cursor.strftime("%H:%M"),
                end_time=end.strftime("%H:%M"),
                activity=f"Study: {primary.title}",
                duration_minutes=learn_mins,
                resource_title=primary.title,
                notes=(
                    f"Focus on the core concept. Close all tabs except the resource. "
                    f"Take notes in your own words. ({primary.url or 'see resource'})"
                ),
            )
        )
        cursor = end

        # Block 2: Practice / apply
        if practice_mins >= 10:
            end = cursor + timedelta(minutes=practice_mins)
            blocks.append(
                PlanBlock(
                    time_of_day="evening" if start_hour >= 17 else "afternoon" if start_hour >= 12 else "morning",
                    start_time=cursor.strftime("%H:%M"),
                    end_time=end.strftime("%H:%M"),
                    activity=f"Practice: apply '{primary.title}' concepts",
                    duration_minutes=practice_mins,
                    resource_title=primary.title,
                    notes=(
                        "Implement or reproduce one thing from the study block. "
                        "No copy-paste. The goal is to discover what you don't understand yet."
                    ),
                )
            )
            cursor = end

    # Block 3: Reflect
    if reflect_mins >= 5:
        end = cursor + timedelta(minutes=reflect_mins)
        blocks.append(
            PlanBlock(
                time_of_day="reflection",
                start_time=cursor.strftime("%H:%M"),
                end_time=end.strftime("%H:%M"),
                activity="Daily reflection",
                duration_minutes=reflect_mins,
                notes=(
                    "Write 3 lines: (1) what I learned, (2) what confused me, "
                    "(3) what I'll do differently tomorrow."
                ),
            )
        )

    total = sum(b.duration_minutes for b in blocks)
    top_title = primary.title if primary else "your priority resource"
    return DailyPlan(
        date=date.today().isoformat(),
        mission=mission,
        blocks=blocks,
        total_minutes=total,
        rationale=(
            f"Built around '{top_title}' to address your current growth gap. "
            f"Mood '{mood}' → "
            f"{'deep work blocks selected.' if mood in ('energized','good') else 'shorter sessions to match current energy.'} "
            f"Learn → practice → reflect sequence for maximum retention."
        ),
    )


async def run_planner_agent(
    recommendations: List[RecommendationItem] | List[Dict[str, Any]],
    *,
    available_minutes: int = 60,
    gap_summary: str = "",
    dream_career: str = "",
    mood: str = "neutral",
    completed_tasks: int = 0,
    identity: Dict[str, Any] | None = None,
    user_profile: Dict[str, Any] | None = None,
) -> DailyPlan:
    """Generate today's actionable schedule from ranked recommendations.

    Args:
        recommendations: Ranked list from the curator agent.
        available_minutes: Daily time budget.
        gap_summary: One-sentence gap summary from the gap agent.
        dream_career: The user's dream career for mission framing.
        mood: Current mood from STM (drives block sizing).
        completed_tasks: Tasks already done today (reduces remaining budget).
        identity: Full identity dict for richer context.
        user_profile: Raw profile for additional context.

    Returns:
        A validated :class:`DailyPlan`.
    """
    rec_models = [
        r if isinstance(r, RecommendationItem) else RecommendationItem.model_validate(r)
        for r in recommendations
    ]

    career = dream_career or (identity or {}).get("dream_career", "") or "your future self"
    top = rec_models[0].title if rec_models else "your priority resource"
    mission = (
        f"Move closer to {career} by completing a focused session on '{top}'"
    )
    fallback = _heuristic_plan(rec_models, available_minutes, mission, mood)

    identity_dict = identity or {}
    if not identity_dict and dream_career:
        identity_dict = {"dream_career": dream_career}

    profile_context = ""
    if user_profile:
        goals = user_profile.get("goals", [])
        profile_context = f"Primary goal: {goals[0]}" if goals else ""

    t0 = time.perf_counter()
    try:
        result = await acomplete_json(
            system=PLANNER_SYSTEM,
            user=build_planner_user(
                recommendations=[r.model_dump() for r in rec_models[:5]],
                available_minutes=available_minutes,
                gap_summary=gap_summary,
                identity=identity_dict,
                mood=mood,
                completed_tasks=completed_tasks,
                profile_context=profile_context,
            ),
            schema=DailyPlan,
            temperature=0.3,
        )
        elapsed = round(time.perf_counter() - t0, 2)
        logger.info(
            "planner_agent_completed",
            extra={
                "elapsed_s": elapsed,
                "blocks": len(result.blocks),
                "total_minutes": result.total_minutes,
                "mood": mood,
            },
        )
        return result
    except Exception as exc:
        logger.warning("planner_agent_fallback", extra={"error": str(exc)})
        return fallback
