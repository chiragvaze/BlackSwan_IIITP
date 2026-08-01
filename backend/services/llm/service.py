"""LLM service — public orchestration layer.

This module exposes the same three symbols that the old ``services/llm.py``
file did, so every existing caller (agents, chat_service) continues to work
without modification:

    from services.llm import acomplete_json, astream_text, messages_to_prompt

Internally, all calls are routed through the factory to the configured
provider (Groq by default).  No caller ever imports a provider directly.
"""

from __future__ import annotations

import json
import logging
from typing import AsyncIterator, Dict, List, Type, TypeVar

from pydantic import BaseModel

from utils.config import get_settings

from .factory import get_provider

logger = logging.getLogger(__name__)
T = TypeVar("T", bound=BaseModel)


# ---------------------------------------------------------------------------
# Startup validation
# ---------------------------------------------------------------------------


def validate_llm_config() -> None:
    """Validate LLM environment variables at startup.

    Raises:
        RuntimeError: With a descriptive message if the configuration is
            incomplete or the provider is unknown.
    """
    settings = get_settings()
    errors: list[str] = []

    if not settings.llm_api_key:
        errors.append(
            "LLM_API_KEY is not set. "
            "Add your Groq API key to backend/.env: LLM_API_KEY=gsk_..."
        )

    if not settings.llm_model:
        errors.append(
            "LLM_MODEL is not set. "
            "Example: LLM_MODEL=llama-3.3-70b-versatile"
        )

    if not settings.llm_provider:
        errors.append(
            "LLM_PROVIDER is not set. "
            "Example: LLM_PROVIDER=groq"
        )

    if errors:
        raise RuntimeError(
            "LLM configuration is invalid:\n" + "\n".join(f"  • {e}" for e in errors)
        )

    logger.info(
        "llm_config_validated",
        extra={
            "provider": settings.llm_provider,
            "model": settings.llm_model,
            "base_url": settings.llm_base_url,
        },
    )


# ---------------------------------------------------------------------------
# Public API — identical surface to the old services/llm.py
# ---------------------------------------------------------------------------


async def acomplete_json(
    *,
    system: str,
    user: str,
    schema: Type[T],
    temperature: float = 0.3,
) -> T:
    """Ask the LLM for a JSON payload matching a Pydantic schema.

    Handles markdown code-fence stripping and best-effort JSON extraction
    from a partially wrapped response.

    Args:
        system: System prompt text.
        user:   User prompt text. The schema definition is appended automatically.
        schema: Pydantic model class the response must conform to.
        temperature: Sampling temperature (lower = more deterministic).

    Returns:
        A validated instance of *schema*.

    Raises:
        RuntimeError: If ``LLM_API_KEY`` is not configured.
        json.JSONDecodeError: If the response cannot be parsed as JSON after
            all cleanup attempts.
    """
    settings = get_settings()
    if not settings.llm_api_key:
        raise RuntimeError(
            "LLM_API_KEY is not configured. "
            "Set it in backend/.env and restart the server."
        )

    provider = get_provider()
    prompt = (
        f"{user}\n\nRespond with valid JSON only matching this schema:\n"
        f"{json.dumps(schema.model_json_schema(), indent=2)}"
    )
    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": prompt},
    ]

    content = await provider.generate(messages=messages, temperature=temperature)
    content = content.strip()

    # Strip markdown code fences (```json ... ``` or ``` ... ```)
    if content.startswith("```"):
        content = content.strip("`")
        if content.startswith("json"):
            content = content[4:].strip()

    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        # Last-resort: extract outermost JSON object
        start = content.find("{")
        end = content.rfind("}")
        if start >= 0 and end > start:
            data = json.loads(content[start : end + 1])
        else:
            logger.error(
                "llm_json_parse_failed",
                extra={"raw_content_preview": content[:200]},
            )
            raise

    return schema.model_validate(data)


async def astream_text(
    *,
    system: str,
    user: str,
    temperature: float = 0.5,
) -> AsyncIterator[str]:
    """Stream text tokens from the LLM as an async generator.

    Args:
        system: System prompt text.
        user:   User prompt text.
        temperature: Sampling temperature.

    Yields:
        Individual string tokens as they arrive from the provider.

    Raises:
        RuntimeError: If ``LLM_API_KEY`` is not configured.
    """
    settings = get_settings()
    if not settings.llm_api_key:
        raise RuntimeError(
            "LLM_API_KEY is not configured. "
            "Set it in backend/.env and restart the server."
        )

    provider = get_provider()
    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]
    async for token in provider.stream(messages=messages, temperature=temperature):
        yield token


def messages_to_prompt(messages: List[Dict[str, str]]) -> str:
    """Convert a list of role/content dicts to a plain text prompt string."""
    return "\n".join(f"{m['role'].upper()}: {m['content']}" for m in messages)
