"""Agent and domain Pydantic schemas."""

from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field


class FutureIdentity(BaseModel):
    dream_career: str
    skills: List[str] = Field(default_factory=list)
    values: List[str] = Field(default_factory=list)
    learning_style: str = "project_based"
    interests: List[str] = Field(default_factory=list)
    aspirations: List[str] = Field(default_factory=list)
    personality: List[str] = Field(default_factory=list)
    summary: str = ""


class BehaviorScores(BaseModel):
    behavior_score: float = Field(ge=0, le=100)
    focus_score: float = Field(ge=0, le=100)
    energy_score: float = Field(ge=0, le=100)
    consistency_score: float = Field(ge=0, le=100)
    discipline_score: float = Field(ge=0, le=100)
    explanations: Dict[str, str] = Field(default_factory=dict)
    raw_signals: Dict[str, Any] = Field(default_factory=dict)


class GrowthGap(BaseModel):
    biggest_weakness: str
    biggest_opportunity: str
    highest_priority_skill: str
    immediate_improvement_area: str
    priority: Literal["low", "medium", "high"] = "high"
    gap_summary: str = ""
    metric_deltas: Dict[str, float] = Field(default_factory=dict)


class RecommendationItem(BaseModel):
    title: str
    category: str = "general"
    description: str
    why_this: str = ""
    why_now: str = ""
    expected_impact: str = ""
    what_if_ignored: str = ""
    next_action: str = ""
    confidence_score: float = Field(default=0.0, ge=0, le=100)
    novelty_score: float = Field(default=0.0, ge=0, le=100)
    difficulty: str = "intermediate"
    estimated_time: str = "unknown"
    priority: str = "medium"
    tags: List[str] = Field(default_factory=list)
    learning_outcome: str = ""
    resource_type: str = "article"
    source: str = ""
    thumbnail: Optional[str] = None
    
    # Legacy fields (for backward compatibility)
    url: str = ""
    type: str = ""
    duration: str = "unknown"
    why: str = ""
    impact_score: float = Field(default=0.0, ge=0, le=100)
    relevance_score: float = Field(default=0.0, ge=0, le=100)


class OpportunityItem(BaseModel):
    title: str
    category: str = "general"
    description: str
    source: str = ""
    url: str = ""
    why_this: str = ""
    why_now: str = ""
    expected_impact: str = ""
    confidence_score: float = Field(default=0.0, ge=0, le=100)
    novelty_score: float = Field(default=0.0, ge=0, le=100)
    difficulty: str = "intermediate"
    estimated_time: str = "unknown"
    deadline: Optional[str] = None
    location: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    next_action: str = ""


class PlanBlock(BaseModel):
    time_of_day: Literal["morning", "afternoon", "evening", "reflection", "unknown"] = "unknown"
    start_time: str
    end_time: str
    activity: str
    duration_minutes: int
    resource_title: Optional[str] = None
    notes: str = ""


class DailyPlan(BaseModel):
    date: str
    mission: str
    blocks: List[PlanBlock] = Field(default_factory=list)
    total_minutes: int = 0
    rationale: str = ""


class ReflectionResult(BaseModel):
    distracted_by: str = ""
    proud_of: str = ""
    learned: str = ""
    improve_tomorrow: str = ""
    mood: str = "neutral"
    insights: str = ""
    memory_updates: Dict[str, Any] = Field(default_factory=dict)


class BehaviorInput(BaseModel):
    journal: str = ""
    mood: str = "neutral"
    study_hours: float = 0
    coding_hours: float = 0
    screen_time_hours: float = 0
    completed_tasks: int = 0
    planned_tasks: int = 0
    calendar_events: List[str] = Field(default_factory=list)


class ReflectionInput(BaseModel):
    distracted_by: str = ""
    proud_of: str = ""
    learned: str = ""
    improve_tomorrow: str = ""
    mood: str = "neutral"
    notes: str = ""


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)


class AgentRunRequest(BaseModel):
    behavior: Optional[BehaviorInput] = None
    reflection: Optional[ReflectionInput] = None
    opportunities: Optional[List[Dict[str, Any]]] = None
    force_refresh: bool = False


class RecommendationActionRequest(BaseModel):
    action: Literal["like", "dislike", "bookmark", "hide", "complete"]
    item: RecommendationItem
    relevance_score: Optional[float] = Field(default=None, ge=0, le=100)


class DashboardResponse(BaseModel):
    growth_score: float
    mood: str
    current_streak: int
    today_mission: str
    today_goal: str
    identity: Optional[Dict[str, Any]] = None
    behavior: Optional[Dict[str, Any]] = None
    gap: Optional[Dict[str, Any]] = None
    recommendations: List[Dict[str, Any]] = Field(default_factory=list)
    opportunities: List[Dict[str, Any]] = Field(default_factory=list)
    plan: Optional[Dict[str, Any]] = None
    recent_reflection: Optional[Dict[str, Any]] = None
    identity_radar: Dict[str, Any] = Field(default_factory=dict)
    growth_timeline: List[Dict[str, Any]] = Field(default_factory=list)
    stats: Dict[str, Any] = Field(default_factory=dict)
    ai_status: str = "idle"
    agent_activity: List[Dict[str, Any]] = Field(default_factory=list)
    achievements: List[Dict[str, Any]] = Field(default_factory=list)
    future_predictions: Optional[Dict[str, Any]] = None
    weekly_report: Optional[Dict[str, Any]] = None
