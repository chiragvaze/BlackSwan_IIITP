"""Agent, dashboard, recommendations, planner, reflection, chat routes."""

from __future__ import annotations

import json
from typing import Annotated, Any, AsyncIterator, Dict

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sse_starlette.sse import EventSourceResponse

from database.repositories.domain import (
    BehaviorLogRepository,
    ChatHistoryRepository,
    DailyTaskRepository,
    GrowthTimelineRepository,
    IdentityProfileRepository,
    PlannerRepository,
    RecommendationRepository,
    ReflectionRepository,
    UserRepository,
)
from memory.services import LongTermMemoryService, ShortTermMemoryService
from schemas.agents import AgentRunRequest, ChatRequest, ReflectionInput
from services.chat_service import FutureSelfChatService
from services.pipeline_service import PipelineService
from utils.dependencies import (
    get_behavior_repo,
    get_chat_repo,
    get_current_user,
    get_identity_repo,
    get_planner_repo,
    get_recommendation_repo,
    get_reflection_repo,
    get_stm_repo,
    get_task_repo,
    get_timeline_repo,
    get_user_repo,
)

router = APIRouter(tags=["agents"])


def get_pipeline(
    users: Annotated[UserRepository, Depends(get_user_repo)],
    identity_repo: Annotated[IdentityProfileRepository, Depends(get_identity_repo)],
    behavior_repo: Annotated[BehaviorLogRepository, Depends(get_behavior_repo)],
    recommendation_repo: Annotated[RecommendationRepository, Depends(get_recommendation_repo)],
    planner_repo: Annotated[PlannerRepository, Depends(get_planner_repo)],
    task_repo: Annotated[DailyTaskRepository, Depends(get_task_repo)],
    reflection_repo: Annotated[ReflectionRepository, Depends(get_reflection_repo)],
    timeline_repo: Annotated[GrowthTimelineRepository, Depends(get_timeline_repo)],
    chat_repo: Annotated[ChatHistoryRepository, Depends(get_chat_repo)],
    stm_repo=Depends(get_stm_repo),
) -> PipelineService:
    ltm = LongTermMemoryService(
        users,
        identity_repo,
        behavior_repo,
        recommendation_repo,
        reflection_repo,
        timeline_repo,
        chat_repo,
    )
    stm = ShortTermMemoryService(stm_repo)
    return PipelineService(
        users,
        identity_repo,
        behavior_repo,
        recommendation_repo,
        planner_repo,
        task_repo,
        reflection_repo,
        timeline_repo,
        ltm,
        stm,
    )


def get_chat_service(
    chat_repo: Annotated[ChatHistoryRepository, Depends(get_chat_repo)],
    users: Annotated[UserRepository, Depends(get_user_repo)],
    identity_repo: Annotated[IdentityProfileRepository, Depends(get_identity_repo)],
    behavior_repo: Annotated[BehaviorLogRepository, Depends(get_behavior_repo)],
    recommendation_repo: Annotated[RecommendationRepository, Depends(get_recommendation_repo)],
    reflection_repo: Annotated[ReflectionRepository, Depends(get_reflection_repo)],
    timeline_repo: Annotated[GrowthTimelineRepository, Depends(get_timeline_repo)],
    stm_repo=Depends(get_stm_repo),
) -> FutureSelfChatService:
    ltm = LongTermMemoryService(
        users,
        identity_repo,
        behavior_repo,
        recommendation_repo,
        reflection_repo,
        timeline_repo,
        chat_repo,
    )
    stm = ShortTermMemoryService(stm_repo)
    return FutureSelfChatService(
        chat_repo,
        ltm,
        stm,
        users,
        identity_repo,
        recommendation_repo,
    )


@router.post("/agents/pipeline")
async def run_pipeline(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_pipeline(user, payload)


@router.post("/agents/pipeline/stream")
async def stream_pipeline(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
):
    profile = user.get("profile") or {}
    minutes = int(profile.get("daily_available_time_minutes") or 60)
    behavior_input = payload.behavior.model_dump() if payload.behavior else {}
    reflection_input = payload.reflection.model_dump() if payload.reflection else {}

    async def event_generator() -> AsyncIterator[Dict[str, str]]:
        final_state = None
        async for item in pipeline.orchestrator.stream_full_pipeline(
            user_id=user["id"],
            user_profile=profile,
            behavior_input=behavior_input,
            reflection_input=reflection_input,
            available_minutes=minutes,
        ):
            if item.get("type") == "pipeline_complete":
                final_state = item.get("state")
            yield {"event": item.get("type", "message"), "data": json.dumps(item, default=str)}
        if final_state:
            await pipeline.persist_state(user["id"], final_state)

    return EventSourceResponse(event_generator())


@router.post("/agents/identity")
async def run_identity(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_agent(user, "identity", payload)


@router.post("/agents/behavior")
async def run_behavior(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_agent(user, "behavior", payload)


@router.post("/agents/gap")
async def run_gap(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_agent(user, "gap", payload)


@router.post("/agents/curator")
async def run_curator(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_agent(user, "curator", payload)


@router.post("/agents/planner")
async def run_planner(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_agent(user, "planner", payload)


@router.post("/agents/reflection")
async def run_reflection(
    payload: AgentRunRequest,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_agent(user, "reflection", payload)


@router.get("/dashboard")
async def dashboard(
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.get_dashboard(user)


@router.get("/recommendations/today")
async def recommendations_today(
    user: Annotated[dict, Depends(get_current_user)],
    recommendation_repo: Annotated[RecommendationRepository, Depends(get_recommendation_repo)],
) -> Dict[str, Any]:
    doc = await recommendation_repo.today(user["id"])
    if not doc:
        items = await recommendation_repo.find_many(
            {"user_id": user["id"]}, sort=[("created_at", -1)], limit=1
        )
        doc = items[0] if items else {"items": []}
    return doc


@router.get("/recommendations/history")
async def recommendations_history(
    user: Annotated[dict, Depends(get_current_user)],
    recommendation_repo: Annotated[RecommendationRepository, Depends(get_recommendation_repo)],
) -> Dict[str, Any]:
    items = await recommendation_repo.find_many(
        {"user_id": user["id"]}, sort=[("created_at", -1)], limit=30
    )
    return {"items": items}


@router.get("/planner/today")
async def planner_today(
    user: Annotated[dict, Depends(get_current_user)],
    planner_repo: Annotated[PlannerRepository, Depends(get_planner_repo)],
) -> Dict[str, Any]:
    from datetime import date

    doc = await planner_repo.find_one({"user_id": user["id"], "date": date.today().isoformat()})
    return doc or {"plan": None}


@router.post("/reflection")
async def submit_reflection(
    payload: ReflectionInput,
    user: Annotated[dict, Depends(get_current_user)],
    pipeline: Annotated[PipelineService, Depends(get_pipeline)],
) -> Dict[str, Any]:
    return await pipeline.run_agent(user, "reflection", AgentRunRequest(reflection=payload))


@router.get("/chat/history")
async def chat_history(
    user: Annotated[dict, Depends(get_current_user)],
    chat_repo: Annotated[ChatHistoryRepository, Depends(get_chat_repo)],
) -> Dict[str, Any]:
    return {"messages": await chat_repo.recent(user["id"], limit=100)}


@router.post("/chat")
async def chat(
    payload: ChatRequest,
    user: Annotated[dict, Depends(get_current_user)],
    chat_service: Annotated[FutureSelfChatService, Depends(get_chat_service)],
):
    async def event_generator() -> AsyncIterator[Dict[str, str]]:
        async for event in chat_service.stream_events(user["id"], payload.message):
            yield {
                "event": str(event.get("type") or "message"),
                "data": json.dumps(event, default=str),
            }

    return EventSourceResponse(event_generator())


@router.post("/chat/text")
async def chat_text(
    payload: ChatRequest,
    user: Annotated[dict, Depends(get_current_user)],
    chat_service: Annotated[FutureSelfChatService, Depends(get_chat_service)],
):
    """Plain-text streaming fallback for simple clients."""

    async def generate() -> AsyncIterator[bytes]:
        async for token in chat_service.stream_reply(user["id"], payload.message):
            yield token.encode("utf-8")

    return StreamingResponse(generate(), media_type="text/plain; charset=utf-8")


@router.get("/growth-timeline")
async def growth_timeline(
    user: Annotated[dict, Depends(get_current_user)],
    timeline_repo: Annotated[GrowthTimelineRepository, Depends(get_timeline_repo)],
) -> Dict[str, Any]:
    items = await timeline_repo.find_many(
        {"user_id": user["id"]}, sort=[("created_at", -1)], limit=50
    )
    return {"items": items}
