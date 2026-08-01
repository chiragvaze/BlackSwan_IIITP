"""Base repository with common MongoDB helpers."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from uuid import uuid4

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorCollection, AsyncIOMotorDatabase


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def new_id() -> str:
    return str(uuid4())


def serialize_doc(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if doc is None:
        return None
    result = dict(doc)
    if "_id" in result:
        result["id"] = str(result.pop("_id"))
    return result


class BaseRepository:
    collection_name: str = ""

    def __init__(self, db: AsyncIOMotorDatabase) -> None:
        self.db = db
        self.collection: AsyncIOMotorCollection = db[self.collection_name]

    async def insert(self, data: Dict[str, Any]) -> Dict[str, Any]:
        payload = dict(data)
        payload.setdefault("_id", new_id())
        payload.setdefault("created_at", utcnow())
        payload.setdefault("updated_at", utcnow())
        await self.collection.insert_one(payload)
        return serialize_doc(payload)  # type: ignore[return-value]

    async def find_by_id(self, doc_id: str) -> Optional[Dict[str, Any]]:
        doc = await self.collection.find_one({"_id": doc_id})
        if doc is None and ObjectId.is_valid(doc_id):
            doc = await self.collection.find_one({"_id": ObjectId(doc_id)})
        return serialize_doc(doc)

    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        return serialize_doc(await self.collection.find_one(query))

    async def find_many(
        self,
        query: Dict[str, Any],
        *,
        sort: Optional[List[tuple]] = None,
        limit: int = 50,
        skip: int = 0,
    ) -> List[Dict[str, Any]]:
        cursor = self.collection.find(query)
        if sort:
            cursor = cursor.sort(sort)
        cursor = cursor.skip(skip).limit(limit)
        docs = await cursor.to_list(length=limit)
        return [serialize_doc(doc) for doc in docs if doc]  # type: ignore[misc]

    async def update_one(
        self, query: Dict[str, Any], update: Dict[str, Any], *, upsert: bool = False
    ) -> Optional[Dict[str, Any]]:
        payload = dict(update)
        payload["updated_at"] = utcnow()
        result = await self.collection.find_one_and_update(
            query,
            {"$set": payload},
            upsert=upsert,
            return_document=True,
        )
        return serialize_doc(result)

    async def delete_one(self, query: Dict[str, Any]) -> bool:
        result = await self.collection.delete_one(query)
        return result.deleted_count > 0
