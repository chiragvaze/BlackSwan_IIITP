"""LLM provider factory.

Reads ``LLM_PROVIDER`` from settings and returns the appropriate
:class:`~services.llm.base.BaseLLMProvider` instance.

The singleton is cached at module level after the first call so the
provider is only constructed once per process lifetime.

Adding a new provider
---------------------
1. Create ``services/llm/my_provider.py`` implementing :class:`BaseLLMProvider`.
2. Add a new branch in :func:`_build_provider`.
3. Set ``LLM_PROVIDER=my_provider`` in ``.env``.
"""

from __future__ import annotations

import logging
from functools import lru_cache
from typing import TYPE_CHECKING

from .base import BaseLLMProvider

if TYPE_CHECKING:
    from utils.config import Settings

logger = logging.getLogger(__name__)

_SUPPORTED_PROVIDERS = {"groq", "openai"}


def _build_provider(settings: "Settings") -> BaseLLMProvider:
    """Instantiate the correct provider from configuration."""
    provider_name = settings.llm_provider.lower().strip()

    logger.info(
        "llm_factory_building",
        extra={
            "provider": provider_name,
            "model": settings.llm_model,
        },
    )

    if provider_name == "groq":
        from .groq_provider import GroqProvider

        return GroqProvider(
            api_key=settings.llm_api_key,
            model=settings.llm_model,
            base_url=settings.llm_base_url,
        )

    if provider_name == "openai":
        from .openai_provider import OpenAIProvider

        return OpenAIProvider(
            api_key=settings.llm_api_key,
            model=settings.llm_model,
            base_url=settings.llm_base_url,
        )

    raise ValueError(
        f"Unsupported LLM_PROVIDER '{provider_name}'. "
        f"Supported providers: {sorted(_SUPPORTED_PROVIDERS)}. "
        "Add a new provider class and register it in services/llm/factory.py."
    )


@lru_cache(maxsize=1)
def get_provider() -> BaseLLMProvider:
    """Return the cached, singleton provider instance.

    The cache is keyed on function arguments; since there are none, the
    provider is created exactly once per process and reused for every request.
    Call :func:`get_provider.cache_clear()` in tests to reset.
    """
    from utils.config import get_settings

    settings = get_settings()
    return _build_provider(settings)
