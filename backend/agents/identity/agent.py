"""Identity Agent — builds a precise, grounded Future Identity profile.

Uses the centralized prompt library for rich context injection.
Fallback returns a structured profile from raw data when the LLM is unavailable.
"""

from __future__ import annotations

import logging
import time
from typing import Any, Dict

from schemas.agents import FutureIdentity
from services.llm import acomplete_json
from services.llm.prompts import IDENTITY_SYSTEM, build_identity_user

logger = logging.getLogger(__name__)


async def run_identity_agent(user_profile: Dict[str, Any]) -> FutureIdentity:
    """Analyze the user's onboarding profile and return a Future Identity.

    Args:
        user_profile: Raw profile dict from MongoDB (the 'profile' sub-document).

    Returns:
        A validated :class:`FutureIdentity` instance.
    """
    t0 = time.perf_counter()
    user_prompt = build_identity_user(user_profile)

    try:
        result = await acomplete_json(
            system=IDENTITY_SYSTEM,
            user=user_prompt,
            schema=FutureIdentity,
            temperature=0.35,
        )
        elapsed = round(time.perf_counter() - t0, 2)
        logger.info(
            "identity_agent_completed",
            extra={"elapsed_s": elapsed, "career": result.dream_career},
        )
        return result
    except Exception as exc:
        logger.warning(
            "identity_agent_fallback",
            extra={"error": str(exc)},
        )
        return _build_fallback(user_profile)


def _build_fallback(profile: Dict[str, Any]) -> FutureIdentity:
    """Construct a reasonable identity from raw profile data without LLM."""
    career = str(profile.get("dream_career") or "Growth-focused professional")
    skills = list(profile.get("skills") or [])
    interests = list(profile.get("interests") or [])
    goals = list(profile.get("goals") or [])
    aspirations = list(profile.get("aspirations") or goals)
    personality = list(profile.get("personality") or [])
    learning_style = str(profile.get("learning_style") or "project_based")

    # Infer a summary from available data
    goal_str = goals[0] if goals else "deliberate skill growth"
    summary = (
        f"Future {career} building toward {goal_str}. "
        f"Combines a {learning_style} learning approach with "
        f"{skills[0] if skills else 'emerging technical skills'} as the primary skill base."
    )
    return FutureIdentity(
        dream_career=career,
        skills=skills,
        values=list(profile.get("personal_values") or ["learning", "consistency"]),
        learning_style=learning_style,
        interests=interests,
        aspirations=aspirations,
        personality=personality,
        summary=summary,
    )
