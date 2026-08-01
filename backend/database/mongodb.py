"""MongoDB connection management using Motor."""

from typing import Optional
from copy import deepcopy

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from utils.config import get_settings
from utils.logging import get_logger

logger = get_logger(__name__)

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None
_using_memory_store = False


class _MemoryDeleteResult:
    def __init__(self, deleted_count: int) -> None:
        self.deleted_count = deleted_count


class _MemoryUpdateResult:
    def __init__(self, matched_count: int, modified_count: int) -> None:
        self.matched_count = matched_count
        self.modified_count = modified_count


class _MemoryCursor:
    def __init__(self, documents: list[dict]) -> None:
        self._documents = documents

    def sort(self, sort_spec: list[tuple]) -> "_MemoryCursor":
        documents = list(self._documents)
        for field, direction in reversed(sort_spec):
            documents.sort(key=lambda item, name=field: item.get(name), reverse=direction < 0)
        self._documents = documents
        return self

    def skip(self, count: int) -> "_MemoryCursor":
        self._documents = self._documents[count:]
        return self

    def limit(self, count: int) -> "_MemoryCursor":
        self._documents = self._documents[:count]
        return self

    async def to_list(self, length: int) -> list[dict]:
        return [deepcopy(doc) for doc in self._documents[:length]]


class _MemoryCollection:
    def __init__(self) -> None:
        self._documents: list[dict] = []

    async def create_index(self, *_args, **_kwargs) -> None:
        return None

    async def insert_one(self, document: dict) -> None:
        self._documents.append(deepcopy(document))

    async def find_one(self, query: dict) -> Optional[dict]:
        for document in self._documents:
            if _matches_query(document, query):
                return deepcopy(document)
        return None

    def find(self, query: dict) -> _MemoryCursor:
        return _MemoryCursor([deepcopy(doc) for doc in self._documents if _matches_query(doc, query)])

    async def find_one_and_update(
        self,
        query: dict,
        update: dict,
        *,
        upsert: bool = False,
        return_document: bool = True,
    ) -> Optional[dict]:
        for index, document in enumerate(self._documents):
            if _matches_query(document, query):
                updated = _apply_update(document, update)
                self._documents[index] = updated
                return deepcopy(updated) if return_document else deepcopy(document)
        if upsert:
            seed = dict(query)
            updated = _apply_update(seed, update)
            if "_id" not in updated:
                updated["_id"] = seed.get("_id")
            self._documents.append(updated)
            return deepcopy(updated)
        return None

    async def update_one(self, query: dict, update: dict) -> _MemoryUpdateResult:
        for index, document in enumerate(self._documents):
            if _matches_query(document, query):
                self._documents[index] = _apply_update(document, update)
                return _MemoryUpdateResult(1, 1)
        return _MemoryUpdateResult(0, 0)

    async def delete_one(self, query: dict) -> _MemoryDeleteResult:
        for index, document in enumerate(self._documents):
            if _matches_query(document, query):
                del self._documents[index]
                return _MemoryDeleteResult(1)
        return _MemoryDeleteResult(0)


class _MemoryDatabase:
    def __init__(self) -> None:
        self._collections: dict[str, _MemoryCollection] = {}

    def __getitem__(self, name: str) -> _MemoryCollection:
        if name not in self._collections:
            self._collections[name] = _MemoryCollection()
        return self._collections[name]

    def __getattr__(self, name: str) -> _MemoryCollection:
        if name.startswith("_"):
            raise AttributeError(name)
        return self[name]


def _get_nested_value(document: dict, path: str):
    value = document
    for part in path.split("."):
        if not isinstance(value, dict) or part not in value:
            return None
        value = value[part]
    return value


def _matches_query(document: dict, query: dict) -> bool:
    for key, expected in query.items():
        if "." in key:
            actual = _get_nested_value(document, key)
        else:
            actual = document.get(key)
        if actual != expected:
            return False
    return True


def _apply_update(document: dict, update: dict) -> dict:
    result = deepcopy(document)
    if "$set" in update:
        for key, value in update["$set"].items():
            result[key] = value
    if "$push" in update:
        for key, value in update["$push"].items():
            current = list(result.get(key) or [])
            current.append(value)
            result[key] = current
    if "$pull" in update:
        for key, criteria in update["$pull"].items():
            current = list(result.get(key) or [])
            if isinstance(criteria, dict):
                result[key] = [item for item in current if not all(item.get(k) == v for k, v in criteria.items())]
            else:
                result[key] = [item for item in current if item != criteria]
    if not any(op in update for op in ("$set", "$push", "$pull")):
        result.update(update)
    return result


async def connect_mongodb() -> AsyncIOMotorDatabase:
    global _client, _db, _using_memory_store
    settings = get_settings()
    try:
        _client = AsyncIOMotorClient(settings.mongodb_uri, serverSelectionTimeoutMS=5000)
        _db = _client[settings.mongodb_db_name]
        await _client.admin.command("ping")
        await ensure_indexes(_db)
        _using_memory_store = False
        logger.info("mongodb_connected", db=settings.mongodb_db_name)
    except Exception as exc:
        _client = None
        _db = _MemoryDatabase()  # type: ignore[assignment]
        _using_memory_store = True
        await ensure_indexes(_db)  # type: ignore[arg-type]
        logger.warning("mongodb_memory_fallback_enabled", error=str(exc))
    return _db


async def disconnect_mongodb() -> None:
    global _client, _db, _using_memory_store
    if _client is not None:
        _client.close()
        _client = None
        _db = None
        _using_memory_store = False
        logger.info("mongodb_disconnected")
    elif _using_memory_store:
        _db = None
        _using_memory_store = False


def get_database() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("MongoDB is not connected")
    return _db


async def ping_mongodb() -> bool:
    try:
        if _using_memory_store:
            return True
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
