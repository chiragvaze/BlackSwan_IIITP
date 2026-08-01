"""Unit tests for growth score, security, and agent heuristics."""

import pytest

from agents.behavior.agent import _heuristic_scores
from agents.gap.agent import _heuristic_gap
from agents.planner.agent import _heuristic_plan
from schemas.agents import BehaviorInput, BehaviorScores, FutureIdentity, RecommendationItem
from utils.growth_score import WEIGHTS, calculate_growth_score
from utils.security import (
    create_access_token,
    decode_token,
    hash_password,
    verify_password,
)


def test_growth_score_weights_sum_to_one():
    assert abs(sum(WEIGHTS.values()) - 1.0) < 1e-9


def test_growth_score_formula():
    score = calculate_growth_score(
        {
            "habits": 100,
            "consistency": 100,
            "learning_progress": 100,
            "reflection": 100,
            "goal_completion": 100,
        }
    )
    assert score == 100.0
    partial = calculate_growth_score({"habits": 100})
    assert partial == 35.0


def test_password_hash_roundtrip():
    hashed = hash_password("password123")
    assert hashed != "password123"
    assert verify_password("password123", hashed)
    assert not verify_password("wrong", hashed)


def test_jwt_access_token():
    token = create_access_token("user-1", "a@b.com")
    payload = decode_token(token, expected_type="access")
    assert payload["sub"] == "user-1"
    assert payload["email"] == "a@b.com"


def test_behavior_heuristic_scores():
    scores = _heuristic_scores(
        BehaviorInput(
            mood="good",
            study_hours=2,
            coding_hours=2,
            screen_time_hours=2,
            completed_tasks=3,
            planned_tasks=4,
        )
    )
    assert 0 <= scores.behavior_score <= 100
    assert "focus_score" in scores.explanations


def test_gap_heuristic():
    identity = FutureIdentity(dream_career="AI Engineer", skills=["Python", "LLMs"])
    behavior = BehaviorScores(
        behavior_score=40,
        focus_score=30,
        energy_score=50,
        consistency_score=25,
        discipline_score=35,
    )
    gap = _heuristic_gap(identity, behavior)
    assert gap.biggest_weakness == "consistency"
    assert gap.highest_priority_skill == "Python"
    assert gap.priority in {"low", "medium", "high"}


def test_planner_heuristic_blocks():
    plan = _heuristic_plan(
        [
            RecommendationItem(
                title="LangGraph Docs",
                description="Orchestrate agents",
                type="article",
                source="article",
                why="Closes consistency gap",
            )
        ],
        available_minutes=60,
        mission="Become AI Engineer",
    )
    assert len(plan.blocks) >= 3
    assert plan.total_minutes > 0
