"""Health check routes."""

from fastapi import APIRouter

from database.chroma import ping_chromadb
from database.mongodb import ping_mongodb

router = APIRouter(tags=["health"])


@router.get("/health")
async def health() -> dict:
    return {"status": "ok", "service": "futureself-os"}


@router.get("/ready")
async def ready() -> dict:
    mongo_ok = await ping_mongodb()
    chroma_ok = ping_chromadb()
    status = "ready" if mongo_ok and chroma_ok else "degraded"
    return {
        "status": status,
        "mongodb": mongo_ok,
        "chromadb": chroma_ok,
    }
