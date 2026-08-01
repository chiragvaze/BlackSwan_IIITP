"""Long-term and short-term memory services."""

from __future__ import annotations

from typing import Any, Dict

from database.repositories.domain import (
    BehaviorLogRepository,
    ChatHistoryRepository,
    GrowthTimelineRepository,
    IdentityProfileRepository,
    RecommendationRepository,
    ReflectionRepository,
    ShortTermMemoryRepository,
    UserRepository,
)


class LongTermMemoryService:
    def __init__(
        self,
        users: UserRepository,
        identity: IdentityProfileRepository,
        behavior: BehaviorLogRepository,
        recommendations: RecommendationRepository,
        reflections: ReflectionRepository,
        timeline: GrowthTimelineRepository,
        chat: ChatHistoryRepository,
    ) -> None:
        self.users = users
        self.identity = identity
        self.behavior = behavior
        self.recommendations = recommendations
        self.reflections = reflections
        self.timeline = timeline
        self.chat = chat

    async def get_context(self, user_id: str) -> Dict[str, Any]:
        user = await self.users.find_by_id(user_id)
        identity = await self.identity.find_one({"user_id": user_id})
        behavior = await self.behavior.latest(user_id)
        reflections = await self.reflections.find_many(
            {"user_id": user_id}, sort=[("created_at", -1)], limit=5
        )
        timeline = await self.timeline.find_many(
            {"user_id": user_id}, sort=[("created_at", -1)], limit=20
        )
        recommendations = await self.recommendations.find_many(
            {"user_id": user_id}, sort=[("created_at", -1)], limit=5
        )
        profile = (user or {}).get("profile", {})
        return {
            "goals": profile.get("goals", []),
            "career": profile.get("dream_career"),
            "identity": (identity or {}).get("profile"),
            "skills": profile.get("skills", []),
            "interests": profile.get("interests", []),
            "learning_style": profile.get("learning_style"),
            "habit_history": profile.get("current_habits", []),
            "reflections": reflections,
            "recommendations": recommendations,
            "growth_timeline": timeline,
            "behavior": behavior,
            "user_profile": profile,
            "full_name": (user or {}).get("full_name"),
        }

    async def record_timeline(
        self, user_id: str, event_type: str, summary: str, data: Dict[str, Any]
    ) -> Dict[str, Any]:
        return await self.timeline.add_event(user_id, event_type, summary, data)


class ShortTermMemoryService:
    def __init__(self, stm: ShortTermMemoryRepository) -> None:
        self.stm = stm

    async def get(self, user_id: str) -> Dict[str, Any]:
        doc = await self.stm.find_one({"user_id": user_id})
        if not doc:
            return {
                "mood": "neutral",
                "current_plan": None,
                "current_task": None,
                "current_streak": 0,
                "recent_conversation": [],
            }
        return doc

    async def update(self, user_id: str, **fields: Any) -> Dict[str, Any]:
        return await self.stm.upsert(user_id, fields)

    async def bump_streak(self, user_id: str) -> int:
        current = await self.get(user_id)
        streak = int(current.get("current_streak", 0)) + 1
        await self.update(user_id, current_streak=streak)
        return streak
