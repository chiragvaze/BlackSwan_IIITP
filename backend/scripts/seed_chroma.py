"""Seed ChromaDB resources manually if needed."""

from database.chroma import connect_chromadb, upsert_resources
from database.seed_resources import SEED_RESOURCES


def main() -> None:
    connect_chromadb()
    count = upsert_resources(SEED_RESOURCES)
    print(f"Seeded {count} resources into ChromaDB")


if __name__ == "__main__":
    main()
