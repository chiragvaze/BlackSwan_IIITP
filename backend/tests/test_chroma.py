"""ChromaDB semantic search smoke test."""

from database.chroma import connect_chromadb, search_resources, upsert_resources
from database.seed_resources import SEED_RESOURCES


def test_chroma_seed_and_search():
    connect_chromadb()
    upsert_resources(SEED_RESOURCES)
    results = search_resources("machine learning transformers python", n_results=5)
    assert len(results) >= 1
    assert results[0]["metadata"].get("title")
