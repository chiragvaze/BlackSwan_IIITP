"""ChromaDB client for semantic resource retrieval."""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Any, Dict, List, Optional

import chromadb
from chromadb.api.models.Collection import Collection
from chromadb.config import Settings as ChromaSettings

from utils.config import get_settings
from utils.logging import get_logger

logger = get_logger(__name__)

COLLECTION_NAME = "resources"
_client: Optional[chromadb.ClientAPI] = None
_collection: Optional[Collection] = None


def _stable_id(title: str, source: str) -> str:
    digest = hashlib.sha256(f"{title}|{source}".encode()).hexdigest()
    return digest[:24]


def connect_chromadb() -> Collection:
    global _client, _collection
    settings = get_settings()
    path = Path(settings.chroma_directory)
    path.mkdir(parents=True, exist_ok=True)
    _client = chromadb.PersistentClient(
        path=str(path),
        settings=ChromaSettings(anonymized_telemetry=False),
    )
    _collection = _client.get_or_create_collection(
        name=COLLECTION_NAME,
        metadata={"hnsw:space": "cosine"},
    )
    logger.info("chromadb_connected", path=str(path), count=_collection.count())
    return _collection


def get_collection() -> Collection:
    if _collection is None:
        return connect_chromadb()
    return _collection


def ping_chromadb() -> bool:
    try:
        collection = get_collection()
        _ = collection.count()
        return True
    except Exception as exc:
        logger.warning("chromadb_ping_failed", error=str(exc))
        return False


def upsert_resources(resources: List[Dict[str, Any]]) -> int:
    collection = get_collection()
    ids: List[str] = []
    documents: List[str] = []
    metadatas: List[Dict[str, Any]] = []

    for item in resources:
        title = item["title"]
        source = item.get("source", "unknown")
        description = item.get("description", "")
        tags = item.get("tags", [])
        doc_id = _stable_id(title, source)
        ids.append(doc_id)
        documents.append(f"{title}\n{description}\nTags: {', '.join(tags)}")
        metadatas.append(
            {
                "title": title,
                "description": description,
                "tags": ",".join(tags),
                "difficulty": item.get("difficulty", "intermediate"),
                "duration": item.get("duration", "unknown"),
                "source": source,
                "url": item.get("url", ""),
                "type": item.get("type", "article"),
            }
        )

    if ids:
        collection.upsert(ids=ids, documents=documents, metadatas=metadatas)
    return len(ids)


def search_resources(
    query: str,
    *,
    n_results: int = 8,
    where: Optional[Dict[str, Any]] = None,
) -> List[Dict[str, Any]]:
    collection = get_collection()
    if collection.count() == 0:
        return []

    kwargs: Dict[str, Any] = {
        "query_texts": [query],
        "n_results": min(n_results, max(collection.count(), 1)),
    }
    if where:
        kwargs["where"] = where

    result = collection.query(**kwargs)
    items: List[Dict[str, Any]] = []
    distances = result.get("distances") or [[]]
    metadatas = result.get("metadatas") or [[]]
    documents = result.get("documents") or [[]]
    ids = result.get("ids") or [[]]

    for idx, doc_id in enumerate(ids[0] if ids else []):
        meta = metadatas[0][idx] if metadatas and metadatas[0] else {}
        distance = distances[0][idx] if distances and distances[0] else None
        items.append(
            {
                "id": doc_id,
                "document": documents[0][idx] if documents and documents[0] else "",
                "metadata": meta,
                "distance": distance,
                "score": None if distance is None else round(1 - float(distance), 4),
            }
        )
    return items


def upsert_chat_memory(user_id: str, message_id: str, text: str, role: str) -> None:
    collection = get_collection()
    collection.upsert(
        ids=[f"chat_{user_id}_{message_id}"],
        documents=[text],
        metadatas=[{"user_id": user_id, "role": role, "type": "chat"}],
    )


def search_chat_memory(user_id: str, query: str, n_results: int = 5) -> List[Dict[str, Any]]:
    collection = get_collection()
    if collection.count() == 0:
        return []
    try:
        result = collection.query(
            query_texts=[query],
            n_results=min(n_results, collection.count()),
            where={"$and": [{"type": "chat"}, {"user_id": user_id}]},
        )
    except Exception:
        return []

    items: List[Dict[str, Any]] = []
    documents = result.get("documents") or [[]]
    metadatas = result.get("metadatas") or [[]]
    for idx, doc in enumerate(documents[0] if documents else []):
        meta = metadatas[0][idx] if metadatas and metadatas[0] else {}
        items.append({"document": doc, "metadata": meta})
    return items
