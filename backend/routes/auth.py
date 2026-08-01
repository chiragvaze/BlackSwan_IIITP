"""Authentication routes."""

from typing import Annotated, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from database.repositories.domain import SettingsRepository, UserRepository
from schemas.auth import (
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
    UserPublic,
)
from services.auth_service import AuthService
from utils.dependencies import get_current_user, get_settings_repo, get_user_repo

router = APIRouter(prefix="/auth", tags=["authentication"])


class AuthResponse(BaseModel):
    user: UserPublic
    tokens: TokenResponse


class LogoutRequest(BaseModel):
    refresh_token: Optional[str] = None


def get_auth_service(
    users: Annotated[UserRepository, Depends(get_user_repo)],
    settings_repo: Annotated[SettingsRepository, Depends(get_settings_repo)],
) -> AuthService:
    return AuthService(users, settings_repo)


@router.post("/register", response_model=AuthResponse)
async def register(
    payload: RegisterRequest,
    auth: Annotated[AuthService, Depends(get_auth_service)],
) -> AuthResponse:
    user, tokens = await auth.register(payload)
    return AuthResponse(user=user, tokens=tokens)


@router.post("/login", response_model=AuthResponse)
async def login(
    payload: LoginRequest,
    auth: Annotated[AuthService, Depends(get_auth_service)],
) -> AuthResponse:
    user, tokens = await auth.login(payload)
    return AuthResponse(user=user, tokens=tokens)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    payload: RefreshRequest,
    auth: Annotated[AuthService, Depends(get_auth_service)],
) -> TokenResponse:
    return await auth.refresh(payload.refresh_token)


@router.post("/logout")
async def logout(
    payload: LogoutRequest,
    user: Annotated[dict, Depends(get_current_user)],
    auth: Annotated[AuthService, Depends(get_auth_service)],
) -> dict:
    await auth.logout(user["id"], payload.refresh_token)
    return {"ok": True}
