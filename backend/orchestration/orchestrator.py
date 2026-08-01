"""LangGraph orchestrator for the FutureSelf OS agent pipeline."""

from __future__ import annotations

from typing import Any, AsyncIterator, Dict, Optional

from langgraph.graph import END, StateGraph

from orchestration.nodes import (
    behavior_node,
    curator_node,
    gap_node,
    opportunity_node,
    identity_node,
    planner_node,
    reflection_node,
)
from orchestration.state import AgentState
from utils.logging import get_logger

logger = get_logger(__name__)

AGENT_ORDER = ["identity", "behavior", "gap", "opportunity", "curator", "planner", "reflection"]


def build_graph():
    graph = StateGraph(AgentState)
    graph.add_node("identity", identity_node)
    graph.add_node("behavior", behavior_node)
    graph.add_node("gap", gap_node)
    graph.add_node("opportunity", opportunity_node)
    graph.add_node("curator", curator_node)
    graph.add_node("planner", planner_node)
    graph.add_node("reflection", reflection_node)

    graph.set_entry_point("identity")
    graph.add_edge("identity", "behavior")
    graph.add_edge("behavior", "gap")
    graph.add_edge("gap", "opportunity")
    graph.add_edge("opportunity", "curator")
    graph.add_edge("curator", "planner")
    graph.add_edge("planner", "reflection")
    graph.add_edge("reflection", END)
    return graph.compile()


_graph = None


def get_graph():
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph


class OrchestratorService:
    def __init__(self) -> None:
        self.graph = get_graph()

    async def run_full_pipeline(
        self,
        *,
        user_id: str,
        user_profile: Dict[str, Any],
        behavior_input: Optional[Dict[str, Any]] = None,
        reflection_input: Optional[Dict[str, Any]] = None,
        available_minutes: int = 60,
    ) -> AgentState:
        initial: AgentState = {
            "user_id": user_id,
            "user_profile": user_profile,
            "behavior_input": behavior_input or {},
            "reflection_input": reflection_input or {},
            "available_minutes": available_minutes,
            "events": [],
        }
        result = await self.graph.ainvoke(initial)
        logger.info("pipeline_completed", user_id=user_id)
        return result

    async def stream_full_pipeline(
        self,
        *,
        user_id: str,
        user_profile: Dict[str, Any],
        behavior_input: Optional[Dict[str, Any]] = None,
        reflection_input: Optional[Dict[str, Any]] = None,
        available_minutes: int = 60,
    ) -> AsyncIterator[Dict[str, Any]]:
        initial: AgentState = {
            "user_id": user_id,
            "user_profile": user_profile,
            "behavior_input": behavior_input or {},
            "reflection_input": reflection_input or {},
            "available_minutes": available_minutes,
            "events": [],
        }
        final_state: Dict[str, Any] = dict(initial)
        async for event in self.graph.astream_events(initial, version="v2"):
            kind = event.get("event")
            name = event.get("name")
            if kind == "on_chain_start" and name in AGENT_ORDER:
                yield {
                    "type": "agent_start",
                    "agent": name,
                    "status": "started",
                    "progress": 0.05,
                }
            elif kind == "on_chain_end" and name in AGENT_ORDER:
                output = event.get("data", {}).get("output") or {}
                if isinstance(output, dict):
                    final_state.update(output)
                events = output.get("events") or [] if isinstance(output, dict) else []
                reasoning = events[-1].get("reasoning", "") if events else ""
                yield {
                    "type": "agent_complete",
                    "agent": name,
                    "status": "completed",
                    "progress": 1.0,
                    "reasoning": reasoning,
                    "data": {
                        k: output.get(k)
                        for k in (
                            "identity",
                            "behavior",
                            "gap",
                            "recommendations",
                            "plan",
                            "reflection",
                        )
                        if isinstance(output, dict) and k in output
                    },
                }
        yield {"type": "pipeline_complete", "state": final_state}

    async def run_single_agent(
        self,
        agent: str,
        state: AgentState,
    ) -> AgentState:
        nodes = {
            "identity": identity_node,
            "behavior": behavior_node,
            "gap": gap_node,
            "opportunity": opportunity_node,
            "curator": curator_node,
            "planner": planner_node,
            "reflection": reflection_node,
        }
        if agent not in nodes:
            raise ValueError(f"Unknown agent: {agent}")
        update = await nodes[agent](state)
        merged = dict(state)
        merged.update(update)
        return merged  # type: ignore[return-value]
