"""Agent and domain Pydantic schemas."""

from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field, model_validator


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
    description: str = ""
    type: str = "article"
    source: str = "unknown"
    url: str = ""
    difficulty: str = "intermediate"
    duration: str = "unknown"
    estimated_time: str = ""
    tags: List[str] = Field(default_factory=list)
    why: str
    impact_score: float = Field(default=0.0, ge=0, le=100)
    identity_impact_score: float = Field(default=0.0, ge=0, le=100)
    relevance_score: float = Field(default=0.0, ge=0, le=100)
    priority: Literal["low", "medium", "high"] = "medium"

    @model_validator(mode="after")
    def sync_aliases(self) -> "RecommendationItem":
        if not self.estimated_time:
            self.estimated_time = self.duration or "unknown"
        if not self.duration or self.duration == "unknown":
            self.duration = self.estimated_time or "unknown"
        if self.identity_impact_score <= 0 and self.impact_score > 0:
            self.identity_impact_score = self.impact_score
        if self.impact_score <= 0 and self.identity_impact_score > 0:
            self.impact_score = self.identity_impact_score
        return self



class PlanBlock(BaseModel):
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
    force_refresh: bool = False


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
    plan: Optional[Dict[str, Any]] = None
    recent_reflection: Optional[Dict[str, Any]] = None
    identity_radar: Dict[str, Any] = Field(default_factory=dict)
    growth_timeline: List[Dict[str, Any]] = Field(default_factory=list)
    ai_status: str = "idle"
