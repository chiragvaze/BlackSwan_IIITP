"""LLM client factory with OpenAI-compatible endpoint support."""

from __future__ import annotations

import json
from typing import AsyncIterator, Dict, List, Type, TypeVar

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from pydantic import BaseModel

from utils.config import get_settings
from utils.logging import get_logger

logger = get_logger(__name__)
T = TypeVar("T", bound=BaseModel)


def get_llm(*, temperature: float = 0.4, streaming: bool = False) -> ChatOpenAI:
    settings = get_settings()
    return ChatOpenAI(
        model=settings.openai_model,
        api_key=settings.openai_api_key or "missing-key",
        base_url=settings.openai_base_url,
        temperature=temperature,
        streaming=streaming,
    )


async def acomplete_json(
    *,
    system: str,
    user: str,
    schema: Type[T],
    temperature: float = 0.3,
) -> T:
    """Ask the LLM for JSON matching a Pydantic schema, with safe fallback parsing."""
    settings = get_settings()
    if not settings.openai_api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    llm = get_llm(temperature=temperature)
    prompt = (
        f"{user}\n\nRespond with valid JSON only matching this schema:\n"
        f"{json.dumps(schema.model_json_schema(), indent=2)}"
    )
    response = await llm.ainvoke(
        [SystemMessage(content=system), HumanMessage(content=prompt)]
    )
    content = response.content if isinstance(response.content, str) else str(response.content)
    content = content.strip()
    if content.startswith("```"):
        content = content.strip("`")
        if content.startswith("json"):
            content = content[4:].strip()
    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        start = content.find("{")
        end = content.rfind("}")
        if start >= 0 and end > start:
            data = json.loads(content[start : end + 1])
        else:
            raise
    return schema.model_validate(data)


async def astream_text(
    *,
    system: str,
    user: str,
    temperature: float = 0.5,
) -> AsyncIterator[str]:
    settings = get_settings()
    if not settings.openai_api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    llm = get_llm(temperature=temperature, streaming=True)
    async for chunk in llm.astream(
        [SystemMessage(content=system), HumanMessage(content=user)]
    ):
        text = chunk.content if isinstance(chunk.content, str) else str(chunk.content or "")
        if text:
            yield text


def messages_to_prompt(messages: List[Dict[str, str]]) -> str:
    return "\n".join(f"{m['role'].upper()}: {m['content']}" for m in messages)
