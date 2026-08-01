"""MongoDB connection management using Motor."""

from typing import Optional

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from utils.config import get_settings
from utils.logging import get_logger

logger = get_logger(__name__)

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


async def connect_mongodb() -> AsyncIOMotorDatabase:
    global _client, _db
    settings = get_settings()
    _client = AsyncIOMotorClient(settings.mongodb_uri, serverSelectionTimeoutMS=5000)
    _db = _client[settings.mongodb_db_name]
    await _client.admin.command("ping")
    await ensure_indexes(_db)
    logger.info("mongodb_connected", db=settings.mongodb_db_name)
    return _db


async def disconnect_mongodb() -> None:
    global _client, _db
    if _client is not None:
        _client.close()
        _client = None
        _db = None
        logger.info("mongodb_disconnected")


def get_database() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("MongoDB is not connected")
    return _db


async def ping_mongodb() -> bool:
    try:
        if _client is None:
            return False
        await _client.admin.command("ping")
        return True
    except Exception as exc:
        logger.warning("mongodb_ping_failed", error=str(exc))
        return False


async def ensure_indexes(db: AsyncIOMotorDatabase) -> None:
    await db.users.create_index("email", unique=True)
    await db.users.create_index("refresh_tokens.jti")
    await db.identity_profiles.create_index("user_id", unique=True)
    await db.behavior_logs.create_index([("user_id", 1), ("created_at", -1)])
    await db.recommendations.create_index([("user_id", 1), ("created_at", -1)])
    await db.planner.create_index([("user_id", 1), ("date", -1)])
    await db.daily_tasks.create_index([("user_id", 1), ("date", -1)])
    await db.reflections.create_index([("user_id", 1), ("created_at", -1)])
    await db.growth_timeline.create_index([("user_id", 1), ("created_at", -1)])
    await db.chat_history.create_index([("user_id", 1), ("created_at", -1)])
    await db.settings.create_index("user_id", unique=True)
    await db.short_term_memory.create_index("user_id", unique=True)
