"""Application configuration loaded exclusively from environment variables."""

from functools import lru_cache
from typing import List

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        # Later files win — prefer backend/.env over repo-root .env for local runs
        env_file=("../.env", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # -----------------------------------------------------------------------
    # LLM provider — provider-agnostic variables
    # To switch providers set LLM_PROVIDER and update LLM_API_KEY / LLM_MODEL.
    # Supported values for LLM_PROVIDER: "groq", "openai"
    # -----------------------------------------------------------------------
    llm_provider: str = Field(default="groq", alias="LLM_PROVIDER")
    llm_api_key: str = Field(default="", alias="LLM_API_KEY")
    llm_model: str = Field(default="llama-3.3-70b-versatile", alias="LLM_MODEL")
    llm_base_url: str = Field(
        default="https://api.groq.com/openai/v1", alias="LLM_BASE_URL"
    )

    # -----------------------------------------------------------------------
    # MongoDB
    # -----------------------------------------------------------------------
    mongodb_uri: str = Field(
        default="mongodb://localhost:27017/futureself_os", alias="MONGODB_URI"
    )
    mongodb_db_name: str = Field(default="futureself_os", alias="MONGODB_DB_NAME")

    # -----------------------------------------------------------------------
    # JWT Authentication
    # -----------------------------------------------------------------------
    jwt_secret: str = Field(
        default="dev-secret-change-me-to-at-least-32-characters",
        alias="JWT_SECRET",
    )
    jwt_algorithm: str = Field(default="HS256", alias="JWT_ALGORITHM")
    jwt_access_expire_minutes: int = Field(default=30, alias="JWT_ACCESS_EXPIRE_MINUTES")
    jwt_refresh_expire_days: int = Field(default=7, alias="JWT_REFRESH_EXPIRE_DAYS")

    # -----------------------------------------------------------------------
    # ChromaDB vector store
    # -----------------------------------------------------------------------
    chroma_directory: str = Field(default="./data/chroma", alias="CHROMA_DIRECTORY")

    # -----------------------------------------------------------------------
    # Server
    # -----------------------------------------------------------------------
    backend_host: str = Field(default="0.0.0.0", alias="BACKEND_HOST")
    backend_port: int = Field(default=8000, alias="BACKEND_PORT")
    cors_origins: str = Field(default="http://localhost:3000", alias="CORS_ORIGINS")
    environment: str = Field(default="development", alias="ENVIRONMENT")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    # -----------------------------------------------------------------------
    # Validators
    # -----------------------------------------------------------------------
    @field_validator("jwt_secret")
    @classmethod
    def validate_jwt_secret(cls, value: str) -> str:
        if len(value) < 32:
            raise ValueError("JWT_SECRET must be at least 32 characters")
        return value

    @field_validator("llm_provider")
    @classmethod
    def validate_llm_provider(cls, value: str) -> str:
        supported = {"groq", "openai"}
        normalised = value.lower().strip()
        if normalised not in supported:
            raise ValueError(
                f"LLM_PROVIDER '{value}' is not supported. "
                f"Supported providers: {sorted(supported)}"
            )
        return normalised

    # -----------------------------------------------------------------------
    # Computed properties
    # -----------------------------------------------------------------------
    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
