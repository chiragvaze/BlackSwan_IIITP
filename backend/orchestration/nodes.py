"""LangGraph node wrappers for each agent."""

from __future__ import annotations

from agents.behavior.agent import run_behavior_agent
from agents.curator.agent import run_curator_agent
from agents.gap.agent import run_growth_gap_agent
from agents.identity.agent import run_identity_agent
from agents.planner.agent import run_planner_agent
from agents.reflection.agent import run_reflection_agent
from orchestration.state import AgentState, event
from schemas.agents import BehaviorInput, ReflectionInput


async def identity_node(state: AgentState) -> AgentState:
    profile = state.get("user_profile") or {}
    result = await run_identity_agent(profile)
    return {
        "identity": result.model_dump(),
        "events": [
            event("identity", "started", progress=0.1, reasoning="Analyzing future identity signals"),
            event(
                "identity",
                "completed",
                progress=1.0,
                reasoning=result.summary or f"Future identity: {result.dream_career}",
                data=result.model_dump(),
            ),
        ],
    }


async def behavior_node(state: AgentState) -> AgentState:
    raw = state.get("behavior_input") or {}
    result = await run_behavior_agent(BehaviorInput.model_validate(raw) if raw else BehaviorInput())
    return {
        "behavior": result.model_dump(),
        "events": [
            event("behavior", "started", progress=0.1, reasoning="Scoring current behavior patterns"),
            event(
                "behavior",
                "completed",
                progress=1.0,
                reasoning=f"Behavior score {result.behavior_score}",
                data=result.model_dump(),
            ),
        ],
    }


async def gap_node(state: AgentState) -> AgentState:
    identity = state.get("identity") or {}
    behavior = state.get("behavior") or {}
    result = await run_growth_gap_agent(identity, behavior)
    return {
        "gap": result.model_dump(),
        "events": [
            event("gap", "started", progress=0.1, reasoning="Comparing current self vs future self"),
            event(
                "gap",
                "completed",
                progress=1.0,
                reasoning=result.gap_summary,
                data=result.model_dump(),
            ),
        ],
    }


async def curator_node(state: AgentState) -> AgentState:
    identity = state.get("identity") or {}
    gap = state.get("gap") or {}
    minutes = int(state.get("available_minutes") or 60)
    user_profile = state.get("user_profile") or {}
    items = await run_curator_agent(
        identity,
        gap,
        available_minutes=minutes,
        user_profile=user_profile,
    )
    payload = [item.model_dump() for item in items]
    return {
        "recommendations": payload,
        "events": [
            event("curator", "started", progress=0.1, reasoning="Retrieving and ranking resources via RAG"),
            event(
                "curator",
                "completed",
                progress=1.0,
                reasoning=f"Curated {len(payload)} personalized resources",
                data={"count": len(payload)},
            ),
        ],
    }


async def planner_node(state: AgentState) -> AgentState:
    recommendations = state.get("recommendations") or []
    gap = state.get("gap") or {}
    identity = state.get("identity") or {}
    minutes = int(state.get("available_minutes") or 60)
    plan = await run_planner_agent(
        recommendations,
        available_minutes=minutes,
        gap_summary=str(gap.get("gap_summary") or ""),
        dream_career=str(identity.get("dream_career") or ""),
    )
    return {
        "plan": plan.model_dump(),
        "events": [
            event("planner", "started", progress=0.1, reasoning="Building today's actionable roadmap"),
            event(
                "planner",
                "completed",
                progress=1.0,
                reasoning=plan.mission,
                data=plan.model_dump(),
            ),
        ],
    }


async def reflection_node(state: AgentState) -> AgentState:
    raw = state.get("reflection_input") or {}
    identity = state.get("identity") or {}
    gap = state.get("gap") or {}
    result = await run_reflection_agent(
        ReflectionInput.model_validate(raw) if raw else ReflectionInput(),
        identity_summary=str(identity.get("summary") or identity.get("dream_career") or ""),
        gap_summary=str(gap.get("gap_summary") or ""),
    )
    return {
        "reflection": result.model_dump(),
        "events": [
            event("reflection", "started", progress=0.1, reasoning="Integrating today's lessons into memory"),
            event(
                "reflection",
                "completed",
                progress=1.0,
                reasoning=result.insights,
                data=result.model_dump(),
            ),
        ],
    }
