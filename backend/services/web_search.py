"""Public-source resource discovery when ChromaDB coverage is insufficient."""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from typing import Any, Dict, List
from urllib.parse import quote_plus

import httpx

from utils.logging import get_logger

logger = get_logger(__name__)

USER_AGENT = "FutureSelfOS/1.0 (identity-aligned learning assistant)"


def _clean(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


async def search_arxiv(query: str, *, limit: int = 4) -> List[Dict[str, Any]]:
    url = (
        "http://export.arxiv.org/api/query"
        f"?search_query=all:{quote_plus(query)}&start=0&max_results={limit}"
    )
    items: List[Dict[str, Any]] = []
    try:
        async with httpx.AsyncClient(timeout=12.0, headers={"User-Agent": USER_AGENT}) as client:
            response = await client.get(url)
            response.raise_for_status()
        root = ET.fromstring(response.text)
        ns = {"atom": "http://www.w3.org/2005/Atom"}
        for entry in root.findall("atom:entry", ns)[:limit]:
            title = _clean(entry.findtext("atom:title", default="", namespaces=ns))
            summary = _clean(entry.findtext("atom:summary", default="", namespaces=ns))[:400]
            link = ""
            for link_el in entry.findall("atom:link", ns):
                if link_el.attrib.get("type") == "text/html" or link_el.attrib.get("rel") == "alternate":
                    link = link_el.attrib.get("href", "")
                    break
            if not link:
                link = entry.findtext("atom:id", default="", namespaces=ns) or ""
            if title and link:
                items.append(
                    {
                        "title": title,
                        "description": summary or f"arXiv paper related to {query}",
                        "tags": ["research", "arxiv", "papers"],
                        "difficulty": "advanced",
                        "duration": "1-3 hours",
                        "source": "arxiv",
                        "type": "research_paper",
                        "url": link,
                    }
                )
    except Exception as exc:
        logger.warning("arxiv_search_failed", error=str(exc))
    return items


async def search_github(query: str, *, limit: int = 4) -> List[Dict[str, Any]]:
    url = "https://api.github.com/search/repositories"
    items: List[Dict[str, Any]] = []
    try:
        async with httpx.AsyncClient(timeout=12.0, headers={"User-Agent": USER_AGENT}) as client:
            response = await client.get(
                url,
                params={"q": query, "sort": "stars", "order": "desc", "per_page": limit},
            )
            if response.status_code >= 400:
                return items
            payload = response.json()
        for repo in (payload.get("items") or [])[:limit]:
            items.append(
                {
                    "title": repo.get("full_name") or repo.get("name") or "GitHub repository",
                    "description": _clean(repo.get("description") or f"Open-source project for {query}"),
                    "tags": ["github", "open-source"] + list(repo.get("topics") or [])[:4],
                    "difficulty": "intermediate",
                    "duration": "2-8 hours",
                    "source": "github",
                    "type": "github",
                    "url": repo.get("html_url") or "",
                }
            )
    except Exception as exc:
        logger.warning("github_search_failed", error=str(exc))
    return items


async def search_youtube(query: str, *, limit: int = 4) -> List[Dict[str, Any]]:
    """Discover YouTube candidates via DuckDuckGo HTML results filtered to youtube.com."""
    items: List[Dict[str, Any]] = []
    ddg = f"https://duckduckgo.com/html/?q={quote_plus('site:youtube.com ' + query)}"
    try:
        async with httpx.AsyncClient(
            timeout=12.0,
            headers={"User-Agent": USER_AGENT},
            follow_redirects=True,
        ) as client:
            response = await client.get(ddg)
            if response.status_code >= 400:
                # Deterministic searchable fallback links
                return [
                    {
                        "title": f"YouTube: {query}",
                        "description": f"Curated YouTube search for {query}",
                        "tags": ["youtube", "video"],
                        "difficulty": "beginner",
                        "duration": "15-45 minutes",
                        "source": "youtube",
                        "type": "youtube",
                        "url": f"https://www.youtube.com/results?search_query={quote_plus(query)}",
                    }
                ]
            html = response.text
        # DuckDuckGo result links often look like uddg= encoded targets
        found: List[str] = []
        for match in re.finditer(r"uddg=([^&\"']+)", html):
            from urllib.parse import unquote

            target = unquote(match.group(1))
            if "youtube.com/watch" in target and target not in found:
                found.append(target)
            if len(found) >= limit:
                break
        if not found:
            for match in re.finditer(r"https://www\.youtube\.com/watch\?v=[\w-]{6,}", html):
                if match.group(0) not in found:
                    found.append(match.group(0))
                if len(found) >= limit:
                    break
        for idx, link in enumerate(found[:limit]):
            items.append(
                {
                    "title": f"YouTube lesson {idx + 1}: {query}",
                    "description": f"Video resource for learning {query}",
                    "tags": ["youtube", "video", "tutorial"],
                    "difficulty": "beginner",
                    "duration": "10-40 minutes",
                    "source": "youtube",
                    "type": "youtube",
                    "url": link,
                }
            )
        if not items:
            items.append(
                {
                    "title": f"YouTube search: {query}",
                    "description": f"Open a focused YouTube search for {query}",
                    "tags": ["youtube", "video"],
                    "difficulty": "beginner",
                    "duration": "15-45 minutes",
                    "source": "youtube",
                    "type": "youtube",
                    "url": f"https://www.youtube.com/results?search_query={quote_plus(query)}",
                }
            )
    except Exception as exc:
        logger.warning("youtube_search_failed", error=str(exc))
        items.append(
            {
                "title": f"YouTube: {query}",
                "description": f"YouTube search for {query}",
                "tags": ["youtube"],
                "difficulty": "beginner",
                "duration": "15-45 minutes",
                "source": "youtube",
                "type": "youtube",
                "url": f"https://www.youtube.com/results?search_query={quote_plus(query)}",
            }
        )
    return items


async def search_docs_and_courses(query: str) -> List[Dict[str, Any]]:
    """Trusted documentation / course landing pages for common learning intents."""
    q = query.lower()
    catalog: List[Dict[str, Any]] = [
        {
            "match": ["python", "fastapi", "backend"],
            "title": "FastAPI Official Tutorial",
            "description": "Official FastAPI docs for production APIs",
            "url": "https://fastapi.tiangolo.com/tutorial/",
            "type": "article",
            "source": "docs",
            "difficulty": "beginner",
            "duration": "4-6 hours",
            "tags": ["docs", "fastapi", "python"],
        },
        {
            "match": ["langchain", "langgraph", "agents", "llm"],
            "title": "LangGraph Documentation",
            "description": "Stateful multi-agent orchestration with LangGraph",
            "url": "https://langchain-ai.github.io/langgraph/",
            "type": "article",
            "source": "docs",
            "difficulty": "intermediate",
            "duration": "3-5 hours",
            "tags": ["docs", "langgraph", "agents"],
        },
        {
            "match": ["machine learning", "ml", "deep learning"],
            "title": "DeepLearning.AI Short Courses",
            "description": "Practical AI courses from DeepLearning.AI",
            "url": "https://www.deeplearning.ai/short-courses/",
            "type": "course",
            "source": "course",
            "difficulty": "intermediate",
            "duration": "3-20 hours",
            "tags": ["course", "ml", "llm"],
        },
        {
            "match": ["huggingface", "transformers", "nlp"],
            "title": "Hugging Face NLP Course",
            "description": "Hands-on transformers and Hub workflows",
            "url": "https://huggingface.co/learn/nlp-course",
            "type": "course",
            "source": "course",
            "difficulty": "intermediate",
            "duration": "15-20 hours",
            "tags": ["course", "nlp", "transformers"],
        },
        {
            "match": ["habit", "consistency", "discipline", "focus"],
            "title": "Cal Newport — Deep Work essays",
            "description": "Focus protocols for deliberate practice",
            "url": "https://www.calnewport.com/blog/",
            "type": "article",
            "source": "article",
            "difficulty": "beginner",
            "duration": "30-60 minutes",
            "tags": ["habits", "focus"],
        },
        {
            "match": ["podcast", "ai research", "lex"],
            "title": "Lex Fridman Podcast",
            "description": "Long-form conversations with AI researchers",
            "url": "https://lexfridman.com/podcast/",
            "type": "podcast",
            "source": "podcast",
            "difficulty": "beginner",
            "duration": "1-3 hours",
            "tags": ["podcast", "ai"],
        },
        {
            "match": ["community", "mlops", "network"],
            "title": "MLOps Community",
            "description": "Community for practitioners shipping ML systems",
            "url": "https://mlops.community/",
            "type": "community",
            "source": "community",
            "difficulty": "intermediate",
            "duration": "ongoing",
            "tags": ["community", "mlops"],
        },
        {
            "match": ["tool", "chromadb", "vector", "rag"],
            "title": "Chroma Documentation",
            "description": "Embedding database for semantic retrieval",
            "url": "https://docs.trychroma.com/",
            "type": "tool",
            "source": "docs",
            "difficulty": "intermediate",
            "duration": "2-4 hours",
            "tags": ["tool", "chromadb", "rag"],
        },
        {
            "match": ["project", "mini-project", "build", "portfolio"],
            "title": "Build a personal RAG assistant",
            "description": "Mini-project: retrieval + ranking + chat over your notes",
            "url": "https://github.com/topics/rag",
            "type": "mini_project",
            "source": "github",
            "difficulty": "intermediate",
            "duration": "1-2 weekends",
            "tags": ["project", "rag", "portfolio"],
        },
    ]
    items: List[Dict[str, Any]] = []
    for entry in catalog:
        if any(token in q for token in entry["match"]):
            items.append(
                {
                    "title": entry["title"],
                    "description": entry["description"],
                    "tags": entry["tags"],
                    "difficulty": entry["difficulty"],
                    "duration": entry["duration"],
                    "source": entry["source"],
                    "type": entry["type"],
                    "url": entry["url"],
                }
            )
    if not items:
        items.append(
            {
                "title": f"Learning path search: {query}",
                "description": f"Trusted web starting point for {query}",
                "tags": ["search", "learning"],
                "difficulty": "beginner",
                "duration": "30 minutes",
                "source": "web",
                "type": "article",
                "url": f"https://duckduckgo.com/?q={quote_plus(query + ' official documentation tutorial')}",
            }
        )
    return items[:6]


async def discover_public_resources(query: str, *, limit: int = 12) -> List[Dict[str, Any]]:
    """Aggregate trusted public sources and return a diverse candidate set."""
    results: List[Dict[str, Any]] = []
    for batch in await _gather_searches(query):
        results.extend(batch)

    # Deduplicate by URL/title
    seen: set[str] = set()
    unique: List[Dict[str, Any]] = []
    for item in results:
        key = (item.get("url") or item.get("title") or "").lower()
        if not key or key in seen:
            continue
        seen.add(key)
        unique.append(item)
        if len(unique) >= limit:
            break
    logger.info("public_resources_discovered", query=query, count=len(unique))
    return unique


async def _gather_searches(query: str) -> List[List[Dict[str, Any]]]:
    import asyncio

    return list(
        await asyncio.gather(
            search_arxiv(query, limit=3),
            search_github(query, limit=3),
            search_youtube(query, limit=3),
            search_docs_and_courses(query),
        )
    )
