import aiohttp
from typing import Any, Dict, List
from ..base import DiscoveryProvider, DiscoveryItem

class NewsProvider(DiscoveryProvider):
    name = "newsdata"
    category = "news"

    async def discover(self, query: str, identity: Dict[str, Any], gap: Dict[str, Any], session: aiohttp.ClientSession) -> List[DiscoveryItem]:
        search_term = gap.get("highest_priority_skill", query.split()[0] if query else "technology")
        url = f"https://newsdata.io/api/1/latest?apikey=pub_33cff663e99746059223b817c06c8108&q={search_term}&language=en"

        try:
            async with session.get(url) as response:
                if response.status != 200:
                    return []
                data = await response.json()
                items = []
                for item in data.get("results", [])[:3]:
                    if item.get("title") and item.get("title") != "[Removed]":
                        items.append(DiscoveryItem(
                            title=item.get("title", ""),
                            url=item.get("link", ""),
                            category="article",
                            source=item.get("source_id", "News"),
                            description=item.get("description", "") or "No description",
                            estimated_time="10 minutes",
                        ))
                return items
        except Exception:
            return []
