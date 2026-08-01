"""LangGraph chat intelligence workflow: memory → agents → RAG → response."""

from __future__ import annotations

from typing import Any, Dict, List, Optional, TypedDict

from langgraph.graph import END, StateGraph

from agents.behavior.agent import run_behavior_agent
from agents.curator.agent import run_curator_agent
from agents.gap.agent import run_growth_gap_agent
from agents.identity.agent import run_identity_agent
from database.chroma import search_chat_memory, search_resources
from schemas.agents import BehaviorInput, FutureIdentity, GrowthGap
from utils.logging import get_logger

logger = get_logger(__name__)


class ChatIntelState(TypedDict, total=False):
    user_id: str
    message: str
    user_profile: Dict[str, Any]
    memory: Dict[str, Any]
    short_term: Dict[str, Any]
    chat_history: List[Dict[str, Any]]
    semantic_chat: List[Dict[str, Any]]
    rag_snippets: List[Dict[str, Any]]
    identity: Dict[str, Any]
    behavior: Dict[str, Any]
    gap: Dict[str, Any]
    recommendations: List[Dict[str, Any]]
    available_minutes: int
    status: str
    error: Optional[str]


async def load_context_node(state: ChatIntelState) -> ChatIntelState:
    return {
        "status": "memory_loaded",
        "semantic_chat": search_chat_memory(
            state.get("user_id") or "",
            state.get("message") or "",
            n_results=5,
        ),
        "rag_snippets": search_resources(
            " ".join(
                [
                    state.get("message") or "",
                    str((state.get("user_profile") or {}).get("dream_career") or ""),
                    " ".join((state.get("user_profile") or {}).get("goals") or []),
                ]
            ),
            n_results=6,
        ),
    }


async def identity_node(state: ChatIntelState) -> ChatIntelState:
    profile = state.get("user_profile") or {}
    existing = (state.get("memory") or {}).get("identity")
    if existing and isinstance(existing, dict) and existing.get("dream_career"):
        # Refresh lightly with current profile when question is identity-related
        message = (state.get("message") or "").lower()
        if not any(k in message for k in ("who", "identity", "become", "career", "goal")):
            return {"identity": existing, "status": "identity_ready"}
    result = await run_identity_agent(profile)
    return {"identity": result.model_dump(), "status": "identity_ready"}


async def behavior_node(state: ChatIntelState) -> ChatIntelState:
    stm = state.get("short_term") or {}
    profile = state.get("user_profile") or {}
    habits = profile.get("current_habits") or []
    behavior_input = BehaviorInput(
        journal=(state.get("message") or "")[:500],
        mood=str(stm.get("mood") or "neutral"),
        study_hours=float(stm.get("study_hours") or 1.0),
        coding_hours=float(stm.get("coding_hours") or 1.0),
        screen_time_hours=float(stm.get("screen_time_hours") or 3.0),
        completed_tasks=int(stm.get("completed_tasks") or 2),
        planned_tasks=int(stm.get("planned_tasks") or 4),
        calendar_events=list(habits)[:5],
    )
    result = await run_behavior_agent(behavior_input)
    return {"behavior": result.model_dump(), "status": "behavior_ready"}


async def gap_node(state: ChatIntelState) -> ChatIntelState:
    identity = state.get("identity") or {}
    behavior = state.get("behavior") or {}
    result = await run_growth_gap_agent(identity, behavior)
    return {"gap": result.model_dump(), "status": "gap_ready"}


async def curator_node(state: ChatIntelState) -> ChatIntelState:
    profile = state.get("user_profile") or {}
    minutes = int(state.get("available_minutes") or profile.get("daily_available_time_minutes") or 60)
    items = await run_curator_agent(
        state.get("identity") or {},
        state.get("gap") or {},
        available_minutes=minutes,
        query=state.get("message"),
        user_goals=list(profile.get("goals") or []),
        cache_web_results=True,
    )
    return {
        "recommendations": [item.model_dump() for item in items],
        "status": "recommendations_ready",
    }


def build_chat_intelligence_graph():
    graph = StateGraph(ChatIntelState)
    graph.add_node("load_context", load_context_node)
    graph.add_node("identity", identity_node)
    graph.add_node("behavior", behavior_node)
    graph.add_node("gap", gap_node)
    graph.add_node("curator", curator_node)

    graph.set_entry_point("load_context")
    graph.add_edge("load_context", "identity")
    graph.add_edge("identity", "behavior")
    graph.add_edge("behavior", "gap")
    graph.add_edge("gap", "curator")
    graph.add_edge("curator", END)
    return graph.compile()


_chat_graph = None


def get_chat_intelligence_graph():
    global _chat_graph
    if _chat_graph is None:
        _chat_graph = build_chat_intelligence_graph()
    return _chat_graph


async def run_chat_intelligence(
    *,
    user_id: str,
    message: str,
    user_profile: Dict[str, Any],
    memory: Dict[str, Any],
    short_term: Dict[str, Any],
    chat_history: List[Dict[str, Any]],
) -> ChatIntelState:
    graph = get_chat_intelligence_graph()
    initial: ChatIntelState = {
        "user_id": user_id,
        "message": message,
        "user_profile": user_profile,
        "memory": memory,
        "short_term": short_term,
        "chat_history": chat_history,
        "available_minutes": int(user_profile.get("daily_available_time_minutes") or 60),
        "status": "started",
    }
    result = await graph.ainvoke(initial)
    logger.info(
        "chat_intelligence_complete",
        user_id=user_id,
        recs=len(result.get("recommendations") or []),
    )
    return result
