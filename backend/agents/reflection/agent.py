"""Reflection Agent — learns from today and updates long-term memory."""

from __future__ import annotations

from typing import Any, Dict

from schemas.agents import ReflectionInput, ReflectionResult
from services.llm import acomplete_json

SYSTEM_PROMPT = """You are the Reflection Agent in FutureSelf OS.
Given the user's answers about today, produce insights and memory_updates that should
persist into long-term memory (habits, struggles, wins, preferences).
Questions covered: distractions, pride, learning, tomorrow's improvement.
Be compassionate, honest, and specific. No generic motivational fluff."""


async def run_reflection_agent(
    data: ReflectionInput | Dict[str, Any],
    *,
    identity_summary: str = "",
    gap_summary: str = "",
) -> ReflectionResult:
    payload = data if isinstance(data, ReflectionInput) else ReflectionInput.model_validate(data)
    fallback = ReflectionResult(
        distracted_by=payload.distracted_by,
        proud_of=payload.proud_of,
        learned=payload.learned,
        improve_tomorrow=payload.improve_tomorrow,
        mood=payload.mood,
        insights=(
            "Today's reflection highlights where attention leaked and where progress was real. "
            "Use tomorrow's improvement focus to tighten the next practice block."
        ),
        memory_updates={
            "last_distraction": payload.distracted_by,
            "last_win": payload.proud_of,
            "last_lesson": payload.learned,
            "next_focus": payload.improve_tomorrow,
            "mood": payload.mood,
        },
    )
    try:
        return await acomplete_json(
            system=SYSTEM_PROMPT,
            user=(
                f"Identity context: {identity_summary}\n"
                f"Gap context: {gap_summary}\n"
                f"Reflection answers:\n{payload.model_dump_json(indent=2)}"
            ),
            schema=ReflectionResult,
            temperature=0.4,
        )
    except Exception:
        return fallback
