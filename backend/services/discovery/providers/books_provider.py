import aiohttp
from typing import Any, Dict, List
from ..base import DiscoveryProvider, DiscoveryItem

class BooksProvider(DiscoveryProvider):
    name = "google_books"
    category = "book"

    async def discover(self, query: str, identity: Dict[str, Any], gap: Dict[str, Any], session: aiohttp.ClientSession) -> List[DiscoveryItem]:
        search_term = gap.get("highest_priority_skill", query.split()[0] if query else "programming")
        url = f"https://www.googleapis.com/books/v1/volumes?q={search_term}+subject:computers&maxResults=3&orderBy=relevance"
        
        try:
            async with session.get(url) as response:
                if response.status != 200:
                    return []
                data = await response.json()
                items = []
                for item in data.get("items", []):
                    vol = item.get("volumeInfo", {})
                    items.append(DiscoveryItem(
                        title=vol.get("title", ""),
                        url=vol.get("infoLink", ""),
                        category="book",
                        source="Google Books",
                        description=vol.get("description", "")[:300] if vol.get("description") else "No description",
                        estimated_time="5 hours",
                        tags=vol.get("categories", [])[:2]
                    ))
                return items
        except Exception:
            return []
