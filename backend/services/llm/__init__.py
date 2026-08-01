"""LLM provider abstraction package.

Public API — identical to the old services/llm.py surface so all existing
agents and services continue to work without modification.
"""

from .service import acomplete_json, astream_text, messages_to_prompt

__all__ = ["acomplete_json", "astream_text", "messages_to_prompt"]
