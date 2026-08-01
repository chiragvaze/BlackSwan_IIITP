"""Groq LLM provider using Groq's OpenAI-compatible REST endpoint.

Groq exposes an endpoint that is 100 % wire-compatible with the OpenAI Chat
Completions API, so we reuse ``langchain_openai.ChatOpenAI`` — no extra SDK
or package is required.

Configuration is read exclusively from the provider-agnostic environment
variables (``LLM_API_KEY``, ``LLM_MODEL``, ``LLM_BASE_URL``).  No Groq SDK
import means the rest of the application has zero awareness of the underlying
vendor.
"""

from __future__ import annotations

import logging
from typing import AsyncIterator, Dict, List

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

from .base import BaseLLMProvider

logger = logging.getLogger(__name__)

_GROQ_DEFAULT_BASE_URL = "https://api.groq.com/openai/v1"
_GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile"


class GroqProvider(BaseLLMProvider):
    """Groq implementation of :class:`BaseLLMProvider`.

    Uses Groq's OpenAI-compatible endpoint via ``langchain_openai.ChatOpenAI``.
    """

    def __init__(
        self,
        api_key: str,
        model: str = _GROQ_DEFAULT_MODEL,
        base_url: str = _GROQ_DEFAULT_BASE_URL,
    ) -> None:
        self._api_key = api_key
        self._model = model
        self._base_url = base_url
        logger.info(
            "llm_provider_initialized",
            extra={"provider": "groq", "model": self._model, "base_url": self._base_url},
        )

    def _build_client(self, temperature: float, streaming: bool = False) -> ChatOpenAI:
        """Construct a ``ChatOpenAI`` client pointed at the Groq endpoint."""
        return ChatOpenAI(
            model=self._model,
            api_key=self._api_key,
            base_url=self._base_url,
            temperature=temperature,
            streaming=streaming,
        )

    def _to_lc_messages(self, messages: List[Dict[str, str]]):
        """Convert plain dicts to LangChain message objects."""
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
        """Return a full text completion from Groq."""
        client = self._build_client(temperature=temperature)
        lc_messages = self._to_lc_messages(messages)
        try:
            response = await client.ainvoke(lc_messages)
            content = response.content
            return content if isinstance(content, str) else str(content)
        except Exception as exc:
            logger.error(
                "llm_generate_failed",
                extra={"provider": "groq", "model": self._model, "error": str(exc)},
            )
            raise

    async def stream(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.5,
    ) -> AsyncIterator[str]:
        """Yield text tokens one-by-one from a Groq streaming response."""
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
                extra={"provider": "groq", "model": self._model, "error": str(exc)},
            )
            raise
