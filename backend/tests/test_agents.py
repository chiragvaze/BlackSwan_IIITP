"""Agent and LangGraph orchestration tests."""

import pytest

from agents.curator.agent import run_curator_agent
from agents.identity.agent import run_identity_agent
from orchestration.orchestrator import OrchestratorService, build_graph
from schemas.agents import FutureIdentity, GrowthGap


@pytest.mark.asyncio
async def test_graph_compiles():
    graph = build_graph()
    assert graph is not None


@pytest.mark.asyncio
async def test_identity_agent_fallback():
    result = await run_identity_agent(
        {
            "dream_career": "AI Engineer",
            "skills": ["Python"],
            "personal_values": ["Curiosity"],
            "learning_style": "project_based",
            "interests": ["LLMs"],
            "goals": ["Build agents"],
        }
    )
    assert result.dream_career
    assert isinstance(result.skills, list)


@pytest.mark.asyncio
async def test_curator_rag_returns_why():
    identity = FutureIdentity(
        dream_career="AI Engineer",
        skills=["Python", "LLMs"],
        values=["Learning"],
        learning_style="project_based",
        interests=["agents"],
    )
    gap = GrowthGap(
        biggest_weakness="consistency",
        biggest_opportunity="Daily deliberate practice",
        highest_priority_skill="LangGraph",
        immediate_improvement_area="Protected practice blocks",
        priority="high",
        gap_summary="Consistency is the blocker",
    )
    items = await run_curator_agent(identity, gap, available_minutes=60)
    assert len(items) >= 1
    assert items[0].why


@pytest.mark.asyncio
async def test_orchestrator_full_pipeline():
    orch = OrchestratorService()
    state = await orch.run_full_pipeline(
        user_id="test-user",
        user_profile={
            "dream_career": "AI Engineer",
            "skills": ["Python"],
            "goals": ["Ship"],
            "interests": ["RAG"],
            "learning_style": "project_based",
            "personal_values": ["Consistency"],
            "daily_available_time_minutes": 60,
        },
        behavior_input={
            "mood": "good",
            "study_hours": 1,
            "coding_hours": 1,
            "screen_time_hours": 3,
            "completed_tasks": 2,
            "planned_tasks": 3,
        },
        reflection_input={
            "distracted_by": "slack",
            "proud_of": "finished a kata",
            "learned": "small blocks work",
            "improve_tomorrow": "start earlier",
            "mood": "good",
        },
        available_minutes=60,
    )
    assert state["identity"]["dream_career"]
    assert state["behavior"]["behavior_score"] >= 0
    assert state["gap"]["biggest_weakness"]
    assert len(state["recommendations"]) >= 1
    assert state["plan"]["blocks"]
    assert state["reflection"]["insights"]
