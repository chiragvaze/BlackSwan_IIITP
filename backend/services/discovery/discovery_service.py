import asyncio
import aiohttp
import logging
from typing import Any, Dict, List
from .providers.github_provider import GitHubProvider
from .providers.books_provider import BooksProvider
from .providers.news_provider import NewsProvider
from .ranking import rank_discoveries
from schemas.agents import OpportunityItem

logger = logging.getLogger(__name__)

class DiscoveryService:
    def __init__(self):
        self.providers = [
            GitHubProvider(),
            BooksProvider(),
            NewsProvider()
        ]

    async def discover_opportunities(self, identity: Dict[str, Any], gap: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Run all discovery providers concurrently, deduplicate, and rank using LLM.
        """
        logger.info("Starting live discovery engine...")
        raw_items = []
        
        # Build query from gap
        query = gap.get("highest_priority_skill", "")
        
        async with aiohttp.ClientSession() as session:
            tasks = [
                provider.discover(query, identity, gap, session)
                for provider in self.providers
            ]
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            for res in results:
                if isinstance(res, Exception):
                    logger.warning(f"Provider error: {res}")
                elif isinstance(res, list):
                    raw_items.extend([item.model_dump() for item in res])
                    
        logger.info(f"Discovered {len(raw_items)} raw opportunities.")
        
        if not raw_items:
            return []
            
        # Rank and generate deep reasoning using LLM
        ranked_items = await rank_discoveries(identity, gap, raw_items)
        logger.info(f"Ranked {len(ranked_items)} opportunities.")
        
        return [item.model_dump() for item in ranked_items]
