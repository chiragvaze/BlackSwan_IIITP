"""LangGraph node wrappers for each agent.

Each node now forwards the richest possible context to its agent so that
LLM reasoning is grounded in the user's full state, not just the bare inputs.
"""

from __future__ import annotations

from agents.behavior.agent import run_behavior_agent
from agents.curator.agent import run_curator_agent
from agents.gap.agent import run_growth_gap_agent
from agents.identity.agent import run_identity_agent
from agents.planner.agent import run_planner_agent
from agents.reflection.agent import run_reflection_agent
from orchestration.state import AgentState, event
from schemas.agents import BehaviorInput, ReflectionInput
from services.discovery.discovery_service import DiscoveryService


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
    profile = state.get("user_profile") or {}
    result = await run_behavior_agent(
        BehaviorInput.model_validate(raw) if raw else BehaviorInput(),
        user_profile=profile,
    )
    return {
        "behavior": result.model_dump(),
        "events": [
            event("behavior", "started", progress=0.1, reasoning="Scoring current behavior patterns"),
            event(
                "behavior",
                "completed",
                progress=1.0,
                reasoning=(
                    f"Behavior {result.behavior_score:.0f} | "
                    f"Focus {result.focus_score:.0f} | "
                    f"Consistency {result.consistency_score:.0f}"
                ),
                data=result.model_dump(),
            ),
        ],
    }


async def gap_node(state: AgentState) -> AgentState:
    identity = state.get("identity") or {}
    behavior = state.get("behavior") or {}
    profile = state.get("user_profile") or {}
    result = await run_growth_gap_agent(identity, behavior, user_profile=profile)
    return {
        "gap": result.model_dump(),
        "events": [
            event("gap", "started", progress=0.1, reasoning="Comparing current self vs future self"),
            event(
                "gap",
                "completed",
                progress=1.0,
                reasoning=result.gap_summary or f"Primary gap: {result.biggest_weakness}",
                data=result.model_dump(),
            ),
        ],
    }


async def curator_node(state: AgentState) -> AgentState:
    identity = state.get("identity") or {}
    gap = state.get("gap") or {}
    minutes = int(state.get("available_minutes") or 60)
    profile = state.get("user_profile") or {}

    # Extract mood from short-term memory if available in state
    mood = str(state.get("mood") or profile.get("last_mood") or "neutral")

    # Extract recent reflection insights for context injection
    recent_reflections: list[str] = []
    reflection = state.get("reflection") or {}
    if reflection.get("insights"):
        recent_reflections = [str(reflection["insights"])]

    items = await run_curator_agent(
        identity,
        gap,
        available_minutes=minutes,
        user_profile=profile,
        mood=mood,
        recent_reflections=recent_reflections or None,
    )
    payload = [item.model_dump() for item in items]
    return {
        "recommendations": payload,
        "events": [
            event(
                "curator",
                "started",
                progress=0.1,
                reasoning="Retrieving and ranking resources via semantic search + LLM",
            ),
            event(
                "curator",
                "completed",
                progress=1.0,
                reasoning=f"Curated {len(payload)} personalized resources (mood: {mood})",
                data={"count": len(payload)},
            ),
        ],
    }


async def opportunity_node(state: AgentState) -> AgentState:
    identity = state.get("identity") or {}
    gap = state.get("gap") or {}
    
    discovery = DiscoveryService()
    items = await discovery.discover_opportunities(identity, gap)
    
    return {
        "opportunities": items,
        "events": [
            event(
                "opportunity",
                "started",
                progress=0.1,
                reasoning="Scanning external APIs for real-world opportunities",
            ),
            event(
                "opportunity",
                "completed",
                progress=1.0,
                reasoning=f"Discovered {len(items)} Black Swan opportunities",
                data={"count": len(items)},
            ),
        ],
    }


async def planner_node(state: AgentState) -> AgentState:
    recommendations = state.get("recommendations") or []
    gap = state.get("gap") or {}
    identity = state.get("identity") or {}
    profile = state.get("user_profile") or {}
    minutes = int(state.get("available_minutes") or 60)
    mood = str(state.get("mood") or profile.get("last_mood") or "neutral")

    # Count tasks completed today from behavior input
    behavior_input = state.get("behavior_input") or {}
    completed_tasks = int(behavior_input.get("completed_tasks") or 0)

    plan = await run_planner_agent(
        recommendations,
        available_minutes=minutes,
        gap_summary=str(gap.get("gap_summary") or ""),
        dream_career=str(identity.get("dream_career") or ""),
        mood=mood,
        completed_tasks=completed_tasks,
        identity=identity,
        user_profile=profile,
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
    behavior = state.get("behavior") or {}
    profile = state.get("user_profile") or {}
    recommendations = state.get("recommendations") or []

    # Extract streak from short-term memory if stored in state
    streak = int(state.get("current_streak") or 0)

    # Build recent recommendation titles for context
    recent_rec_titles = [
        str(r.get("title", "")) for r in recommendations[:3] if r.get("title")
    ]

    result = await run_reflection_agent(
        ReflectionInput.model_validate(raw) if raw else ReflectionInput(),
        identity_summary=str(identity.get("summary") or identity.get("dream_career") or ""),
        gap_summary=str(gap.get("gap_summary") or ""),
        identity=identity,
        behavior=behavior,
        streak=streak,
        recent_recommendations=recent_rec_titles or None,
    )
    return {
        "reflection": result.model_dump(),
        "events": [
            event(
                "reflection",
                "started",
                progress=0.1,
                reasoning="Integrating today's experience into persistent memory",
            ),
            event(
                "reflection",
                "completed",
                progress=1.0,
                reasoning=result.insights[:120] if result.insights else "Reflection captured",
                data=result.model_dump(),
            ),
        ],
    }
