"""Abstract base class for all LLM providers.

Every concrete provider must implement these two async methods so the
rest of the application never depends on a specific SDK.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import AsyncIterator, Dict, List


class BaseLLMProvider(ABC):
    """Minimal interface that every LLM provider must satisfy."""

    @abstractmethod
    async def generate(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.4,
    ) -> str:
        """Return the full text completion for the given messages list.

        Args:
            messages: OpenAI-style list of ``{"role": ..., "content": ...}``
                      dicts. Roles are ``"system"`` or ``"user"``.
            temperature: Sampling temperature (0.0 – 1.0).

        Returns:
            The model's text response as a plain string.
        """

    @abstractmethod
    async def stream(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.5,
    ) -> AsyncIterator[str]:
        """Yield text tokens one by one as they arrive from the model.

        Args:
            messages: Same format as :meth:`generate`.
            temperature: Sampling temperature (0.0 – 1.0).

        Yields:
            Individual string tokens/chunks from the model response.
        """
