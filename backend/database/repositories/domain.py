"""Domain repositories for all PRD collections."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from database.repositories.base import BaseRepository, new_id, utcnow


class UserRepository(BaseRepository):
    collection_name = "users"

    async def create_user(
        self, *, email: str, hashed_password: str, full_name: str
    ) -> Dict[str, Any]:
        return await self.insert(
            {
                "email": email.lower().strip(),
                "hashed_password": hashed_password,
                "full_name": full_name,
                "onboarding_completed": False,
                "refresh_tokens": [],
                "profile": {},
            }
        )

    async def find_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        return await self.find_one({"email": email.lower().strip()})

    async def add_refresh_token(self, user_id: str, jti: str, expires_at: datetime) -> None:
        await self.collection.update_one(
            {"_id": user_id},
            {
                "$push": {
                    "refresh_tokens": {
                        "jti": jti,
                        "expires_at": expires_at,
                        "created_at": utcnow(),
                    }
                },
                "$set": {"updated_at": utcnow()},
            },
        )

    async def revoke_refresh_token(self, user_id: str, jti: str) -> None:
        await self.collection.update_one(
            {"_id": user_id},
            {
                "$pull": {"refresh_tokens": {"jti": jti}},
                "$set": {"updated_at": utcnow()},
            },
        )

    async def revoke_all_refresh_tokens(self, user_id: str) -> None:
        await self.collection.update_one(
            {"_id": user_id},
            {"$set": {"refresh_tokens": [], "updated_at": utcnow()}},
        )


class IdentityProfileRepository(BaseRepository):
    collection_name = "identity_profiles"

    async def upsert_for_user(self, user_id: str, profile: Dict[str, Any]) -> Dict[str, Any]:
        existing = await self.find_one({"user_id": user_id})
        if existing:
            updated = await self.update_one({"user_id": user_id}, {"profile": profile})
            return updated or existing
        return await self.insert({"user_id": user_id, "profile": profile})


class BehaviorLogRepository(BaseRepository):
    collection_name = "behavior_logs"

    async def add_log(self, user_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        return await self.insert({"user_id": user_id, **payload})

    async def latest(self, user_id: str) -> Optional[Dict[str, Any]]:
        items = await self.find_many({"user_id": user_id}, sort=[("created_at", -1)], limit=1)
        return items[0] if items else None


class RecommendationRepository(BaseRepository):
    collection_name = "recommendations"

    async def save_batch(self, user_id: str, items: List[Dict[str, Any]]) -> Dict[str, Any]:
        return await self.insert({"user_id": user_id, "items": items, "date": utcnow().date().isoformat()})

    async def today(self, user_id: str) -> Optional[Dict[str, Any]]:
        today = utcnow().date().isoformat()
        return await self.find_one({"user_id": user_id, "date": today})


class OpportunityRepository(BaseRepository):
    collection_name = "opportunities"

    async def save_batch(self, user_id: str, items: List[Dict[str, Any]]) -> Dict[str, Any]:
        return await self.insert({"user_id": user_id, "items": items, "date": utcnow().date().isoformat()})

    async def today(self, user_id: str) -> Optional[Dict[str, Any]]:
        today = utcnow().date().isoformat()
        return await self.find_one({"user_id": user_id, "date": today})


class PlannerRepository(BaseRepository):
    collection_name = "planner"

    async def upsert_plan(self, user_id: str, date: str, plan: Dict[str, Any]) -> Dict[str, Any]:
        existing = await self.find_one({"user_id": user_id, "date": date})
        if existing:
            return await self.update_one({"user_id": user_id, "date": date}, {"plan": plan}) or existing
        return await self.insert({"user_id": user_id, "date": date, "plan": plan})


class DailyTaskRepository(BaseRepository):
    collection_name = "daily_tasks"

    async def set_tasks(self, user_id: str, date: str, tasks: List[Dict[str, Any]]) -> Dict[str, Any]:
        existing = await self.find_one({"user_id": user_id, "date": date})
        if existing:
            return await self.update_one({"user_id": user_id, "date": date}, {"tasks": tasks}) or existing
        return await self.insert({"user_id": user_id, "date": date, "tasks": tasks})


class ReflectionRepository(BaseRepository):
    collection_name = "reflections"

    async def add_reflection(self, user_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        return await self.insert({"user_id": user_id, **payload})


class GrowthTimelineRepository(BaseRepository):
    collection_name = "growth_timeline"

    async def add_event(self, user_id: str, event_type: str, summary: str, data: Dict[str, Any]) -> Dict[str, Any]:
        return await self.insert(
            {
                "user_id": user_id,
                "event_type": event_type,
                "summary": summary,
                "data": data,
            }
        )


class ChatHistoryRepository(BaseRepository):
    collection_name = "chat_history"

    async def add_message(
        self, user_id: str, role: str, content: str, metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        return await self.insert(
            {
                "user_id": user_id,
                "role": role,
                "content": content,
                "metadata": metadata or {},
                "message_id": new_id(),
            }
        )

    async def recent(self, user_id: str, limit: int = 40) -> List[Dict[str, Any]]:
        items = await self.find_many(
            {"user_id": user_id}, sort=[("created_at", -1)], limit=limit
        )
        return list(reversed(items))


class SettingsRepository(BaseRepository):
    collection_name = "settings"

    async def get_or_create(self, user_id: str) -> Dict[str, Any]:
        existing = await self.find_one({"user_id": user_id})
        if existing:
            return existing
        return await self.insert(
            {
                "user_id": user_id,
                "theme": "dark",
                "notifications_enabled": True,
                "reduced_motion": False,
                "preferences": {},
            }
        )


class ShortTermMemoryRepository(BaseRepository):
    collection_name = "short_term_memory"

    async def upsert(self, user_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
        existing = await self.find_one({"user_id": user_id})
        if existing:
            return await self.update_one({"user_id": user_id}, data) or existing
        return await self.insert({"user_id": user_id, **data})
