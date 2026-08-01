"""API integration tests against live MongoDB + ChromaDB."""

import uuid

import pytest
from starlette.testclient import TestClient

from main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def auth_headers(client: TestClient):
    email = f"user_{uuid.uuid4().hex[:8]}@example.com"
    res = client.post(
        "/api/auth/register",
        json={"email": email, "password": "password123", "full_name": "API Tester"},
    )
    assert res.status_code == 200
    tokens = res.json()["tokens"]
    return {"Authorization": f"Bearer {tokens['access_token']}"}, tokens, email


def test_health(client: TestClient):
    assert client.get("/health").json()["status"] == "ok"
    ready = client.get("/ready").json()
    assert ready["mongodb"] is True
    assert ready["chromadb"] is True


def test_auth_refresh_logout(client: TestClient, auth_headers):
    headers, tokens, _ = auth_headers
    refreshed = client.post("/api/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert refreshed.status_code == 200
    assert "access_token" in refreshed.json()
    logout = client.post(
        "/api/auth/logout",
        headers=headers,
        json={"refresh_token": refreshed.json()["refresh_token"]},
    )
    assert logout.status_code == 200


def test_onboarding_and_dashboard(client: TestClient, auth_headers):
    headers, _, _ = auth_headers
    onboarding = client.post(
        "/api/onboarding",
        headers=headers,
        json={
            "dream_career": "AI Engineer",
            "goals": ["Build agents", "Ship products"],
            "interests": ["LLMs", "systems"],
            "learning_style": "project_based",
            "current_habits": ["journaling"],
            "weaknesses": ["consistency"],
            "strengths": ["curiosity"],
            "daily_available_time_minutes": 60,
            "motivation_level": 8,
            "aspirations": ["Staff AI engineer"],
            "personal_values": ["Learning", "Consistency"],
            "skills": ["Python"],
            "personality": ["curious"],
        },
    )
    assert onboarding.status_code == 200
    assert onboarding.json()["onboarding_completed"] is True
    dashboard = client.get("/api/dashboard", headers=headers)
    assert dashboard.status_code == 200
    body = dashboard.json()
    assert "growth_score" in body
    assert "identity_radar" in body


def test_agent_pipeline_heuristic(client: TestClient, auth_headers):
    headers, _, _ = auth_headers
    client.post(
        "/api/onboarding",
        headers=headers,
        json={
            "dream_career": "AI Researcher",
            "goals": ["Publish"],
            "interests": ["transformers"],
            "learning_style": "project_based",
            "current_habits": [],
            "weaknesses": ["focus"],
            "strengths": ["math"],
            "daily_available_time_minutes": 45,
            "motivation_level": 7,
            "aspirations": [],
            "personal_values": ["curiosity"],
            "skills": ["Python", "ML"],
            "personality": [],
        },
    )
    result = client.post(
        "/api/agents/pipeline",
        headers=headers,
        json={
            "behavior": {
                "journal": "Studied lightly",
                "mood": "neutral",
                "study_hours": 0.5,
                "coding_hours": 0.3,
                "screen_time_hours": 4,
                "completed_tasks": 1,
                "planned_tasks": 4,
                "calendar_events": [],
            },
            "reflection": {
                "distracted_by": "social media",
                "proud_of": "opened the notebook",
                "learned": "attention is scarce",
                "improve_tomorrow": "phone in another room",
                "mood": "neutral",
            },
        },
    )
    assert result.status_code == 200
    state = result.json()
    assert state.get("identity")
    assert state.get("behavior")
    assert state.get("gap")
    assert state.get("recommendations")
    assert state.get("plan")
    assert state.get("reflection")
    why = state["recommendations"][0].get("why")
    assert why and len(why) > 10


def test_recommendations_and_planner(client: TestClient, auth_headers):
    headers, _, _ = auth_headers
    client.post(
        "/api/onboarding",
        headers=headers,
        json={
            "dream_career": "AI Engineer",
            "goals": ["Ship"],
            "interests": ["RAG"],
            "learning_style": "project_based",
            "current_habits": [],
            "weaknesses": [],
            "strengths": [],
            "daily_available_time_minutes": 60,
            "motivation_level": 8,
            "aspirations": [],
            "personal_values": [],
            "skills": ["Python"],
            "personality": [],
        },
    )
    client.post("/api/agents/pipeline", headers=headers, json={})
    today = client.get("/api/recommendations/today", headers=headers)
    assert today.status_code == 200
    planner = client.get("/api/planner/today", headers=headers)
    assert planner.status_code == 200


def test_chat_stream(client: TestClient, auth_headers):
    headers, _, _ = auth_headers
    client.post(
        "/api/onboarding",
        headers=headers,
        json={
            "dream_career": "AI Engineer",
            "goals": ["Consistency"],
            "interests": ["agents"],
            "learning_style": "project_based",
            "current_habits": [],
            "weaknesses": [],
            "strengths": [],
            "daily_available_time_minutes": 60,
            "motivation_level": 8,
            "aspirations": [],
            "personal_values": [],
            "skills": ["Python"],
            "personality": [],
        },
    )
    with client.stream(
        "POST",
        "/api/chat",
        headers=headers,
        json={"message": "What should I focus on today?"},
    ) as response:
        assert response.status_code == 200
        text = "".join(response.iter_text())
    assert len(text) > 20
    history = client.get("/api/chat/history", headers=headers)
    assert history.status_code == 200
    assert len(history.json()["messages"]) >= 2
