"""Identity Agent — understands the user's future identity. Does not recommend."""

from __future__ import annotations

from typing import Any, Dict

from schemas.agents import FutureIdentity
from services.llm import acomplete_json

SYSTEM_PROMPT = """You are the Identity Agent in FutureSelf OS.
Your only job is to understand who the user wants to become.
Never recommend content, courses, or actions.
Produce a clear Future Identity profile as structured JSON.
Be precise, ambitious but realistic, and grounded in the user's inputs."""


async def run_identity_agent(user_profile: Dict[str, Any]) -> FutureIdentity:
    user_prompt = f"""Build a Future Identity profile from this onboarding data:

Dream career: {user_profile.get('dream_career')}
Goals: {user_profile.get('goals', [])}
Aspirations: {user_profile.get('aspirations', [])}
Personal values: {user_profile.get('personal_values', [])}
Interests: {user_profile.get('interests', [])}
Learning style: {user_profile.get('learning_style')}
Skills: {user_profile.get('skills', [])}
Personality: {user_profile.get('personality', [])}
Strengths: {user_profile.get('strengths', [])}
Weaknesses: {user_profile.get('weaknesses', [])}
Motivation level: {user_profile.get('motivation_level')}
"""
    try:
        return await acomplete_json(
            system=SYSTEM_PROMPT,
            user=user_prompt,
            schema=FutureIdentity,
            temperature=0.3,
        )
    except Exception:
        return FutureIdentity(
            dream_career=str(user_profile.get("dream_career") or "Growth-focused professional"),
            skills=list(user_profile.get("skills") or []),
            values=list(user_profile.get("personal_values") or ["Learning", "Consistency"]),
            learning_style=str(user_profile.get("learning_style") or "project_based"),
            interests=list(user_profile.get("interests") or []),
            aspirations=list(user_profile.get("aspirations") or user_profile.get("goals") or []),
            personality=list(user_profile.get("personality") or []),
            summary=(
                f"Aspiring {user_profile.get('dream_career', 'professional')} focused on "
                f"deliberate skill growth and identity-aligned habits."
            ),
        )
