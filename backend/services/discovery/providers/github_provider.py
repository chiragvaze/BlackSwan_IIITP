import aiohttp
from typing import Any, Dict, List
from ..base import DiscoveryProvider, DiscoveryItem

class GitHubProvider(DiscoveryProvider):
    name = "github"
    category = "repository"

    async def discover(self, query: str, identity: Dict[str, Any], gap: Dict[str, Any], session: aiohttp.ClientSession) -> List[DiscoveryItem]:
        # Extract a solid query from the gap and identity
        search_term = gap.get("highest_priority_skill", query.split()[0] if query else "Python")
        url = f"https://api.github.com/search/repositories?q={search_term}+stars:>50&sort=stars&order=desc&per_page=5"
        
        headers = {"Accept": "application/vnd.github.v3+json"}

        try:
            async with session.get(url, headers=headers) as response:
                if response.status != 200:
                    return []
                data = await response.json()
                items = []
                for item in data.get("items", []):
                    items.append(DiscoveryItem(
                        title=item.get("full_name", ""),
                        url=item.get("html_url", ""),
                        category="open source",
                        source="GitHub",
                        description=item.get("description", "") or "No description",
                        difficulty="intermediate",
                        tags=item.get("topics", [])[:3]
                    ))
                return items
        except Exception:
            return []
