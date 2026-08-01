"""Authentication service."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Tuple

from database.repositories.domain import SettingsRepository, UserRepository
from schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserPublic
from utils.exceptions import UnauthorizedError, ValidationAppError
from utils.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)


class AuthService:
    def __init__(self, users: UserRepository, settings_repo: SettingsRepository) -> None:
        self.users = users
        self.settings_repo = settings_repo

    def to_public(self, user: Dict[str, Any]) -> UserPublic:
        return UserPublic(
            id=user["id"],
            email=user["email"],
            full_name=user["full_name"],
            onboarding_completed=bool(user.get("onboarding_completed")),
            profile=user.get("profile") or {},
            created_at=user.get("created_at"),
        )

    async def register(self, payload: RegisterRequest) -> Tuple[UserPublic, TokenResponse]:
        existing = await self.users.find_by_email(payload.email)
        if existing:
            raise ValidationAppError("Email already registered", code="email_taken")
        user = await self.users.create_user(
            email=payload.email,
            hashed_password=hash_password(payload.password),
            full_name=payload.full_name,
        )
        await self.settings_repo.get_or_create(user["id"])
        tokens = await self._issue_tokens(user)
        return self.to_public(user), tokens

    async def login(self, payload: LoginRequest) -> Tuple[UserPublic, TokenResponse]:
        user = await self.users.find_by_email(payload.email)
        if not user or not verify_password(payload.password, user["hashed_password"]):
            raise UnauthorizedError("Invalid email or password")
        tokens = await self._issue_tokens(user)
        return self.to_public(user), tokens

    async def refresh(self, refresh_token: str) -> TokenResponse:
        payload = decode_token(refresh_token, expected_type="refresh")
        user = await self.users.find_by_id(payload["sub"])
        if not user:
            raise UnauthorizedError("User not found")
        jti = payload.get("jti")
        stored = user.get("refresh_tokens") or []
        if not any(item.get("jti") == jti for item in stored):
            raise UnauthorizedError("Refresh token revoked")
        await self.users.revoke_refresh_token(user["id"], jti)
        return await self._issue_tokens(user)

    async def logout(self, user_id: str, refresh_token: str | None = None) -> None:
        if refresh_token:
            try:
                payload = decode_token(refresh_token, expected_type="refresh")
                await self.users.revoke_refresh_token(user_id, payload.get("jti", ""))
                return
            except UnauthorizedError:
                pass
        await self.users.revoke_all_refresh_tokens(user_id)

    async def _issue_tokens(self, user: Dict[str, Any]) -> TokenResponse:
        access = create_access_token(user["id"], user["email"])
        refresh = create_refresh_token(user["id"])
        payload = decode_token(refresh, expected_type="refresh")
        exp = payload.get("exp")
        if isinstance(exp, (int, float)):
            expires_at = datetime.fromtimestamp(exp, tz=timezone.utc)
        else:
            expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        await self.users.add_refresh_token(user["id"], payload["jti"], expires_at)
        return TokenResponse(access_token=access, refresh_token=refresh)
