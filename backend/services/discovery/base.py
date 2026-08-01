import aiohttp
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

class DiscoveryItem(BaseModel):
    title: str
    url: str
    category: str
    source: str
    description: str
    deadline: Optional[str] = None
    location: Optional[str] = None
    difficulty: Optional[str] = None
    estimated_time: Optional[str] = None
    tags: List[str] = Field(default_factory=list)

class DiscoveryProvider:
    name: str = "base"
    category: str = "general"

    async def discover(self, query: str, identity: Dict[str, Any], gap: Dict[str, Any], session: aiohttp.ClientSession) -> List[DiscoveryItem]:
        """
        Fetch opportunities from the external source.
        Must be implemented by subclasses.
        """
        raise NotImplementedError
