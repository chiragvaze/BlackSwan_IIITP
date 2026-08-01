"""LangGraph shared state and event helpers."""

from __future__ import annotations

from typing import Annotated, Any, Dict, List, Optional, TypedDict


class AgentEvent(TypedDict, total=False):
    agent: str
    status: str
    progress: float
    reasoning: str
    data: Dict[str, Any]


def merge_events(
    left: Optional[List[AgentEvent]], right: Optional[List[AgentEvent]]
) -> List[AgentEvent]:
    return (left or []) + (right or [])


class AgentState(TypedDict, total=False):
    user_id: str
    user_profile: Dict[str, Any]
    behavior_input: Dict[str, Any]
    reflection_input: Dict[str, Any]
    identity: Dict[str, Any]
    behavior: Dict[str, Any]
    gap: Dict[str, Any]
    recommendations: List[Dict[str, Any]]
    opportunities: List[Dict[str, Any]]
    plan: Dict[str, Any]
    reflection: Dict[str, Any]
    available_minutes: int
    events: Annotated[List[AgentEvent], merge_events]
    error: Optional[str]


def event(
    agent: str,
    status: str,
    *,
    progress: float = 0.0,
    reasoning: str = "",
    data: Optional[Dict[str, Any]] = None,
) -> AgentEvent:
    return {
        "agent": agent,
        "status": status,
        "progress": progress,
        "reasoning": reasoning,
        "data": data or {},
    }
