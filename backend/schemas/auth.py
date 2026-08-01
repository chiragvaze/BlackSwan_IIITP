"""Pydantic schemas for authentication and users."""

from datetime import datetime
from typing import Any, Dict, Optional

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=120)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserPublic(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    onboarding_completed: bool = False
    profile: Dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    profile: Optional[Dict[str, Any]] = None
    onboarding_completed: Optional[bool] = None


class OnboardingRequest(BaseModel):
    dream_career: str
    goals: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    learning_style: str = "project_based"
    current_habits: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    strengths: list[str] = Field(default_factory=list)
    daily_available_time_minutes: int = Field(default=60, ge=15, le=720)
    motivation_level: int = Field(default=7, ge=1, le=10)
    aspirations: list[str] = Field(default_factory=list)
    personal_values: list[str] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    personality: list[str] = Field(default_factory=list)
