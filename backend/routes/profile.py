"""Profile and settings routes."""

from typing import Annotated, Any, Dict

from fastapi import APIRouter, Depends

from database.repositories.domain import SettingsRepository, UserRepository
from schemas.auth import OnboardingRequest, ProfileUpdateRequest, UserPublic
from services.auth_service import AuthService
from utils.dependencies import (
    get_current_user,
    get_settings_repo,
    get_user_repo,
)

router = APIRouter(tags=["profile"])


@router.get("/profile", response_model=UserPublic)
async def get_profile(
    user: Annotated[dict, Depends(get_current_user)],
    users: Annotated[UserRepository, Depends(get_user_repo)],
    settings_repo: Annotated[SettingsRepository, Depends(get_settings_repo)],
) -> UserPublic:
    auth = AuthService(users, settings_repo)
    fresh = await users.find_by_id(user["id"])
    return auth.to_public(fresh or user)


@router.put("/profile", response_model=UserPublic)
async def update_profile(
    payload: ProfileUpdateRequest,
    user: Annotated[dict, Depends(get_current_user)],
    users: Annotated[UserRepository, Depends(get_user_repo)],
    settings_repo: Annotated[SettingsRepository, Depends(get_settings_repo)],
) -> UserPublic:
    updates: Dict[str, Any] = {}
    if payload.full_name is not None:
        updates["full_name"] = payload.full_name
    if payload.profile is not None:
        merged = {**(user.get("profile") or {}), **payload.profile}
        updates["profile"] = merged
    if payload.onboarding_completed is not None:
        updates["onboarding_completed"] = payload.onboarding_completed
    updated = await users.update_one({"_id": user["id"]}, updates) if updates else user
    auth = AuthService(users, settings_repo)
    return auth.to_public(updated or user)


@router.post("/onboarding", response_model=UserPublic)
async def complete_onboarding(
    payload: OnboardingRequest,
    user: Annotated[dict, Depends(get_current_user)],
    users: Annotated[UserRepository, Depends(get_user_repo)],
    settings_repo: Annotated[SettingsRepository, Depends(get_settings_repo)],
) -> UserPublic:
    profile = payload.model_dump()
    updated = await users.update_one(
        {"_id": user["id"]},
        {"profile": profile, "onboarding_completed": True},
    )
    auth = AuthService(users, settings_repo)
    return auth.to_public(updated or user)


@router.get("/settings")
async def get_settings(
    user: Annotated[dict, Depends(get_current_user)],
    settings_repo: Annotated[SettingsRepository, Depends(get_settings_repo)],
) -> dict:
    return await settings_repo.get_or_create(user["id"])


@router.put("/settings")
async def update_settings(
    payload: Dict[str, Any],
    user: Annotated[dict, Depends(get_current_user)],
    settings_repo: Annotated[SettingsRepository, Depends(get_settings_repo)],
) -> dict:
    allowed = {
        k: v
        for k, v in payload.items()
        if k in {"theme", "notifications_enabled", "reduced_motion", "preferences"}
    }
    return await settings_repo.update_one({"user_id": user["id"]}, allowed) or await settings_repo.get_or_create(
        user["id"]
    )
