"""FutureSelf OS FastAPI application entrypoint."""

from __future__ import annotations

from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from database.chroma import connect_chromadb, upsert_resources
from database.mongodb import connect_mongodb, disconnect_mongodb
from database.seed_resources import SEED_RESOURCES
from routes import api, auth, health, profile
from utils.config import get_settings
from utils.exceptions import AppError, app_error_handler, unhandled_error_handler
from utils.logging import configure_logging, get_logger

configure_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    logger.info("startup", environment=settings.environment)

    # Validate LLM configuration before anything else — fail fast with a
    # clear message rather than a cryptic error on the first AI request.
    from services.llm.service import validate_llm_config

    validate_llm_config()
    logger.info(
        "llm_ready",
        provider=settings.llm_provider,
        model=settings.llm_model,
    )

    await connect_mongodb()
    connect_chromadb()
    count = upsert_resources(SEED_RESOURCES)
    logger.info("resources_seeded", count=count)
    # Warm LangGraph compile
    from orchestration.orchestrator import get_graph

    get_graph()
    yield
    await disconnect_mongodb()
    logger.info("shutdown")


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="FutureSelf OS API",
        description="Agentic AI Operating System for identity-aligned personal growth",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_origin_regex=r"https://(.*\.vercel\.app|.*\.onrender\.com)",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.middleware("http")
    async def request_id_middleware(request: Request, call_next):
        request_id = request.headers.get("X-Request-ID", str(uuid4()))
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        return response

    app.add_exception_handler(AppError, app_error_handler)
    app.add_exception_handler(Exception, unhandled_error_handler)

    app.include_router(health.router)
    app.include_router(auth.router, prefix="/api")
    app.include_router(profile.router, prefix="/api")
    app.include_router(api.router, prefix="/api")

    return app


app = create_app()
