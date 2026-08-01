"""FastAPI dependency providers."""

from typing import Annotated, AsyncGenerator

from fastapi import Depends, Header
from motor.motor_asyncio import AsyncIOMotorDatabase

from database.mongodb import get_database
from database.repositories.domain import (
    BehaviorLogRepository,
    ChatHistoryRepository,
    DailyTaskRepository,
    GrowthTimelineRepository,
    IdentityProfileRepository,
    PlannerRepository,
    RecommendationRepository,
    OpportunityRepository,
    ReflectionRepository,
    SettingsRepository,
    ShortTermMemoryRepository,
    UserRepository,
)
from utils.exceptions import UnauthorizedError
from utils.security import decode_token


async def get_db() -> AsyncGenerator[AsyncIOMotorDatabase, None]:
    yield get_database()


def get_user_repo(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> UserRepository:
    return UserRepository(db)


def get_identity_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> IdentityProfileRepository:
    return IdentityProfileRepository(db)


def get_behavior_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> BehaviorLogRepository:
    return BehaviorLogRepository(db)


def get_recommendation_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> RecommendationRepository:
    return RecommendationRepository(db)


def get_opportunity_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> OpportunityRepository:
    return OpportunityRepository(db)


def get_planner_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> PlannerRepository:
    return PlannerRepository(db)


def get_task_repo(db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]) -> DailyTaskRepository:
    return DailyTaskRepository(db)


def get_reflection_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> ReflectionRepository:
    return ReflectionRepository(db)


def get_timeline_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> GrowthTimelineRepository:
    return GrowthTimelineRepository(db)


def get_chat_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> ChatHistoryRepository:
    return ChatHistoryRepository(db)


def get_settings_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> SettingsRepository:
    return SettingsRepository(db)


def get_stm_repo(
    db: Annotated[AsyncIOMotorDatabase, Depends(get_db)]
) -> ShortTermMemoryRepository:
    return ShortTermMemoryRepository(db)


async def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
    users: UserRepository = Depends(get_user_repo),
) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise UnauthorizedError("Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_token(token, expected_type="access")
    user = await users.find_by_id(payload["sub"])
    if not user:
        raise UnauthorizedError("User not found")
    return user
