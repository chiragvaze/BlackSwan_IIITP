"""OpenAI LLM provider — drop-in swap for the Groq provider.

This provider is ready to use when ``LLM_PROVIDER=openai`` is set in the
environment.  It reads from the same provider-agnostic variables so switching
is a one-line change in ``.env``.

Usage:
    LLM_PROVIDER=openai
    LLM_API_KEY=sk-xxxxxxxxxxxxxxxx
    LLM_MODEL=gpt-4o-mini
    LLM_BASE_URL=https://api.openai.com/v1
"""

from __future__ import annotations

import logging
from typing import AsyncIterator, Dict, List

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

from .base import BaseLLMProvider

logger = logging.getLogger(__name__)

_OPENAI_DEFAULT_BASE_URL = "https://api.openai.com/v1"
_OPENAI_DEFAULT_MODEL = "gpt-4o-mini"


class OpenAIProvider(BaseLLMProvider):
    """OpenAI implementation of :class:`BaseLLMProvider`.

    Structurally identical to :class:`GroqProvider`; the only difference is
    the default base URL and model name.
    """

    def __init__(
        self,
        api_key: str,
        model: str = _OPENAI_DEFAULT_MODEL,
        base_url: str = _OPENAI_DEFAULT_BASE_URL,
    ) -> None:
        self._api_key = api_key
        self._model = model
        self._base_url = base_url
        logger.info(
            "llm_provider_initialized",
            extra={"provider": "openai", "model": self._model},
        )

    def _build_client(self, temperature: float, streaming: bool = False) -> ChatOpenAI:
        return ChatOpenAI(
            model=self._model,
            api_key=self._api_key,
            base_url=self._base_url,
            temperature=temperature,
            streaming=streaming,
        )

    def _to_lc_messages(self, messages: List[Dict[str, str]]):
        result = []
        for msg in messages:
            role = msg.get("role", "user")
            content = msg.get("content", "")
            if role == "system":
                result.append(SystemMessage(content=content))
            else:
                result.append(HumanMessage(content=content))
        return result

    async def generate(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.4,
    ) -> str:
        client = self._build_client(temperature=temperature)
        lc_messages = self._to_lc_messages(messages)
        try:
            response = await client.ainvoke(lc_messages)
            content = response.content
            return content if isinstance(content, str) else str(content)
        except Exception as exc:
            logger.error(
                "llm_generate_failed",
                extra={"provider": "openai", "model": self._model, "error": str(exc)},
            )
            raise

    async def stream(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.5,
    ) -> AsyncIterator[str]:
        client = self._build_client(temperature=temperature, streaming=True)
        lc_messages = self._to_lc_messages(messages)
        try:
            async for chunk in client.astream(lc_messages):
                text = chunk.content if isinstance(chunk.content, str) else str(chunk.content or "")
                if text:
                    yield text
        except Exception as exc:
            logger.error(
                "llm_stream_failed",
                extra={"provider": "openai", "model": self._model, "error": str(exc)},
            )
            raise
