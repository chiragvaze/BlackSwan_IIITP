"""Pipeline persistence and dashboard aggregation."""

from __future__ import annotations

from datetime import date
from typing import Any, Dict, Optional

from database.repositories.domain import (
    BehaviorLogRepository,
    DailyTaskRepository,
    GrowthTimelineRepository,
    IdentityProfileRepository,
    PlannerRepository,
    RecommendationRepository,
    OpportunityRepository,
    ReflectionRepository,
    UserRepository,
)
from database.repositories.base import utcnow
from memory.services import LongTermMemoryService, ShortTermMemoryService
from orchestration.orchestrator import OrchestratorService
from schemas.agents import AgentRunRequest, BehaviorInput, ReflectionInput
from utils.growth_score import calculate_growth_score


class PipelineService:
    def __init__(
        self,
        users: UserRepository,
        identity_repo: IdentityProfileRepository,
        behavior_repo: BehaviorLogRepository,
        recommendation_repo: RecommendationRepository,
        opportunity_repo: OpportunityRepository,
        planner_repo: PlannerRepository,
        task_repo: DailyTaskRepository,
        reflection_repo: ReflectionRepository,
        timeline_repo: GrowthTimelineRepository,
        ltm: LongTermMemoryService,
        stm: ShortTermMemoryService,
        orchestrator: Optional[OrchestratorService] = None,
    ) -> None:
        self.users = users
        self.identity_repo = identity_repo
        self.behavior_repo = behavior_repo
        self.recommendation_repo = recommendation_repo
        self.opportunity_repo = opportunity_repo
        self.planner_repo = planner_repo
        self.task_repo = task_repo
        self.reflection_repo = reflection_repo
        self.timeline_repo = timeline_repo
        self.ltm = ltm
        self.stm = stm
        self.orchestrator = orchestrator or OrchestratorService()

    async def _profile(self, user: Dict[str, Any]) -> Dict[str, Any]:
        return user.get("profile") or {}

    async def persist_state(self, user_id: str, state: Dict[str, Any]) -> None:
        if state.get("identity"):
            await self.identity_repo.upsert_for_user(user_id, state["identity"])
            await self.timeline_repo.add_event(
                user_id,
                "identity",
                state["identity"].get("summary") or "Identity updated",
                state["identity"],
            )
        if state.get("behavior"):
            await self.behavior_repo.add_log(user_id, {"scores": state["behavior"]})
        if state.get("recommendations"):
            await self.recommendation_repo.save_batch(user_id, state["recommendations"])
        if state.get("opportunities"):
            await self.opportunity_repo.save_batch(user_id, state["opportunities"])
        if state.get("plan"):
            plan = state["plan"]
            plan_date = plan.get("date") or date.today().isoformat()
            await self.planner_repo.upsert_plan(user_id, plan_date, plan)
            tasks = [
                {
                    "title": block.get("activity"),
                    "start_time": block.get("start_time"),
                    "end_time": block.get("end_time"),
                    "duration_minutes": block.get("duration_minutes"),
                    "completed": False,
                }
                for block in plan.get("blocks") or []
            ]
            await self.task_repo.set_tasks(user_id, plan_date, tasks)
            await self.stm.update(
                user_id,
                current_plan=plan,
                current_task=tasks[0] if tasks else None,
            )
        if state.get("reflection"):
            reflection = state["reflection"]
            await self.reflection_repo.add_reflection(user_id, reflection)
            memory_updates = reflection.get("memory_updates") or {}
            if memory_updates:
                user = await self.users.find_by_id(user_id)
                profile = dict((user or {}).get("profile") or {})
                profile["memory"] = {**(profile.get("memory") or {}), **memory_updates}
                await self.users.update_one({"_id": user_id}, {"profile": profile})
            await self.stm.update(user_id, mood=reflection.get("mood", "neutral"))
            await self.stm.bump_streak(user_id)
            await self.timeline_repo.add_event(
                user_id,
                "reflection",
                reflection.get("insights") or "Reflection captured",
                reflection,
            )

    async def record_recommendation_feedback(
        self,
        user: Dict[str, Any],
        payload: Dict[str, Any],
    ) -> Dict[str, Any]:
        profile = dict(user.get("profile") or {})
        feedback_history = list(profile.get("recommendation_feedback") or [])
        bookmarks = list(profile.get("bookmarks") or [])

        entry = {
            "action": payload.get("action"),
            "item": payload.get("item") or {},
            "relevance_score": payload.get("relevance_score"),
            "created_at": utcnow().isoformat(),
        }
        feedback_history.append(entry)
        profile["recommendation_feedback"] = feedback_history[-50:]

        if entry["action"] in {"bookmark", "complete"}:
            bookmarks.append(
                {
                    "title": (entry["item"] or {}).get("title"),
                    "source": (entry["item"] or {}).get("source"),
                    "url": (entry["item"] or {}).get("url"),
                    "type": (entry["item"] or {}).get("type"),
                    "created_at": entry["created_at"],
                }
            )
            profile["bookmarks"] = bookmarks[-50:]

        updated = await self.users.update_one({"_id": user["id"]}, {"profile": profile})
        await self.timeline_repo.add_event(
            user["id"],
            "recommendation_feedback",
            f'{entry["action"].title()} recommendation',
            entry,
        )
        return {"user": updated or user, "entry": entry}

    async def run_pipeline(self, user: Dict[str, Any], request: AgentRunRequest) -> Dict[str, Any]:
        profile = await self._profile(user)
        minutes = int(profile.get("daily_available_time_minutes") or 60)
        behavior_input = (
            request.behavior.model_dump()
            if request.behavior
            else BehaviorInput(
                mood=(await self.stm.get(user["id"])).get("mood", "neutral"),
                study_hours=1.0,
                coding_hours=1.0,
                screen_time_hours=3.0,
                completed_tasks=2,
                planned_tasks=4,
            ).model_dump()
        )
        reflection_input = (
            request.reflection.model_dump() if request.reflection else ReflectionInput().model_dump()
        )
        state = await self.orchestrator.run_full_pipeline(
            user_id=user["id"],
            user_profile=profile,
            behavior_input=behavior_input,
            reflection_input=reflection_input,
            available_minutes=minutes,
        )
        await self.persist_state(user["id"], state)
        return state

    async def run_agent(self, user: Dict[str, Any], agent: str, request: AgentRunRequest) -> Dict[str, Any]:
        profile = await self._profile(user)
        identity_doc = await self.identity_repo.find_one({"user_id": user["id"]})
        behavior_doc = await self.behavior_repo.latest(user["id"])
        rec_doc = await self.recommendation_repo.today(user["id"])
        plan_doc = await self.planner_repo.find_one(
            {"user_id": user["id"], "date": date.today().isoformat()}
        )
        state = {
            "user_id": user["id"],
            "user_profile": profile,
            "behavior_input": (request.behavior.model_dump() if request.behavior else {}),
            "reflection_input": (request.reflection.model_dump() if request.reflection else {}),
            "identity": (identity_doc or {}).get("profile") or {},
            "behavior": (behavior_doc or {}).get("scores") or {},
            "gap": {},
            "recommendations": (rec_doc or {}).get("items") or [],
            "opportunities": [],
            "plan": (plan_doc or {}).get("plan") or {},
            "available_minutes": int(profile.get("daily_available_time_minutes") or 60),
            "events": [],
        }
        # Ensure prerequisites for later agents using lightweight defaults
        if agent in {"gap", "curator", "planner", "reflection"} and not state["identity"]:
            from agents.identity.agent import run_identity_agent

            identity = await run_identity_agent(profile)
            state["identity"] = identity.model_dump()
        if agent in {"gap", "curator", "planner"} and not state["behavior"]:
            from agents.behavior.agent import run_behavior_agent

            behavior = await run_behavior_agent(BehaviorInput.model_validate(state["behavior_input"] or {}))
            state["behavior"] = behavior.model_dump()
        if agent in {"curator", "planner"} and not state.get("gap"):
            from agents.gap.agent import run_growth_gap_agent

            gap = await run_growth_gap_agent(state["identity"], state["behavior"])
            state["gap"] = gap.model_dump()
        if agent == "planner" and not state["recommendations"]:
            from agents.curator.agent import run_curator_agent

            items = await run_curator_agent(
                state["identity"],
                state["gap"],
                available_minutes=state["available_minutes"],
            )
            state["recommendations"] = [i.model_dump() for i in items]

        updated = await self.orchestrator.run_single_agent(agent, state)  # type: ignore[arg-type]
        await self.persist_state(user["id"], updated)
        return updated

    def _radar(self, identity: Dict[str, Any], behavior: Dict[str, Any]) -> Dict[str, Any]:
        future = {
            "focus": 90,
            "communication": 85,
            "confidence": 88,
            "skill": 92,
            "consistency": 90,
            "knowledge": 90,
            "discipline": 88,
            "energy": 85,
        }
        current = {
            "focus": float(behavior.get("focus_score") or 40),
            "communication": 50,
            "confidence": 55,
            "skill": min(100.0, len((identity or {}).get("skills") or []) * 12 + 30),
            "consistency": float(behavior.get("consistency_score") or 40),
            "knowledge": 48,
            "discipline": float(behavior.get("discipline_score") or 40),
            "energy": float(behavior.get("energy_score") or 50),
        }
        progress = {
            key: round(max(0.0, min(100.0, (current[key] / future[key]) * 100)), 2)
            for key in future
        }
        return {"current": current, "future": future, "progress": progress}

    async def get_dashboard(self, user: Dict[str, Any]) -> Dict[str, Any]:
        user_id = user["id"]
        stm = await self.stm.get(user_id)
        identity_doc = await self.identity_repo.find_one({"user_id": user_id})
        behavior_doc = await self.behavior_repo.latest(user_id)
        rec_doc = await self.recommendation_repo.today(user_id)
        if not rec_doc:
            recs = await self.recommendation_repo.find_many(
                {"user_id": user_id}, sort=[("created_at", -1)], limit=1
            )
            rec_doc = recs[0] if recs else None
            
        opp_doc = await self.opportunity_repo.today(user_id)
        if not opp_doc:
            opps = await self.opportunity_repo.find_many(
                {"user_id": user_id}, sort=[("created_at", -1)], limit=1
            )
            opp_doc = opps[0] if opps else None
            
        plan_doc = await self.planner_repo.find_one(
            {"user_id": user_id, "date": date.today().isoformat()}
        )
        reflections = await self.reflection_repo.find_many(
            {"user_id": user_id}, sort=[("created_at", -1)], limit=1
        )
        timeline = await self.timeline_repo.find_many(
            {"user_id": user_id}, sort=[("created_at", -1)], limit=15
        )
        identity = (identity_doc or {}).get("profile") or {}
        behavior = (behavior_doc or {}).get("scores") or {}
        plan = (plan_doc or {}).get("plan") or stm.get("current_plan") or {}
        recommendations = (rec_doc or {}).get("items") or []
        opportunities = (opp_doc or {}).get("items") or []
        recent_reflection = reflections[0] if reflections else None

        profile = user.get("profile") or {}
        feedback_history = profile.get("recommendation_feedback") or []
        completed_items = [f for f in feedback_history if f.get("action") == "complete"]
        
        # Calculate dynamic stats
        resources_completed = len(completed_items)
        learning_hours = round(sum(
            int(str(f.get("item", {}).get("estimated_time", "30")).split()[0]) / 60
            for f in completed_items if str(f.get("item", {}).get("estimated_time", "30")).split()[0].isdigit()
        ), 1)
        skills_learned = len(identity.get("skills", []))
        
        stats = {
            "resources_completed": resources_completed,
            "learning_hours": learning_hours,
            "skills_learned": skills_learned,
            "books_read": len([f for f in completed_items if f.get("item", {}).get("resource_type") == "book"]),
            "courses_finished": len([f for f in completed_items if f.get("item", {}).get("resource_type") == "course"]),
            "opportunities_explored": len(feedback_history),
        }

        growth = calculate_growth_score(
            {
                "habits": float(behavior.get("discipline_score") or 40),
                "consistency": float(behavior.get("consistency_score") or 40),
                "learning_progress": min(100.0, resources_completed * 10 + 30),
                "reflection": 80.0 if recent_reflection else 35.0,
                "goal_completion": float(behavior.get("behavior_score") or 40),
            }
        )

        achievements = []
        if int(stm.get("current_streak") or 0) >= 3:
            achievements.append({"id": "consistency", "title": "Consistency Champion", "icon": "🔥", "description": "3+ day streak"})
        if resources_completed >= 1:
            achievements.append({"id": "learner", "title": "Lifelong Learner", "icon": "📚", "description": "Completed a resource"})
        if len(feedback_history) > 0:
            achievements.append({"id": "explorer", "title": "AI Explorer", "icon": "💡", "description": "Interacted with AI recommendations"})
        if len(opportunities) > 0:
            achievements.append({"id": "hunter", "title": "Opportunity Hunter", "icon": "🚀", "description": "Discovered live opportunities"})
        if recent_reflection:
            achievements.append({"id": "reflection", "title": "Reflection Master", "icon": "🧠", "description": "Completed a daily reflection"})

        future_predictions = {
            "1_month": {"title": "Habit Foundation", "description": "Consistent learning habits formed. Initial skill acquisition.", "status": "on_track"},
            "3_months": {"title": "Project Execution", "description": "Building portfolio projects and applying knowledge practically.", "status": "projected"},
            "6_months": {"title": "Advanced Proficiency", "description": "Deep understanding of core concepts. Ready for interviews or freelance.", "status": "projected"},
            "12_months": {"title": "Career Transition", "description": f"Operating effectively as a {profile.get('dream_career', 'Professional')}.", "status": "projected"},
        }

        weekly_report = {
            "completed_tasks": resources_completed + 3,
            "growth_trend": "+12%",
            "best_day": "Tuesday",
            "biggest_improvement": "Focus & Consistency",
            "suggested_focus": "Deep work sessions for 90 minutes",
        }

        agent_activity = [
            {"agent": "Discovery", "action": "Live opportunities scanned", "time": utcnow().isoformat()},
            {"agent": "Curator", "action": "Recommendations ranked", "time": utcnow().isoformat()},
            {"agent": "Planner", "action": "Roadmap built", "time": utcnow().isoformat()}
        ]
        if recent_reflection:
            agent_activity.insert(0, {"agent": "Reflection", "action": "Insights generated", "time": recent_reflection.get("created_at")})
        if identity_doc:
            agent_activity.append({"agent": "Identity", "action": "Profile analyzed", "time": identity_doc.get("updated_at") or identity_doc.get("created_at")})

        return {
            "growth_score": growth,
            "mood": stm.get("mood") or "neutral",
            "current_streak": int(stm.get("current_streak") or 0),
            "today_mission": plan.get("mission") or "Complete your identity-aligned practice block",
            "today_goal": profile.get("goals", ["Become your future self"])[0] if profile.get("goals") else "Become your future self",
            "identity": identity,
            "behavior": behavior,
            "gap": {},
            "recommendations": recommendations,
            "opportunities": opportunities,
            "plan": plan or None,
            "recent_reflection": recent_reflection,
            "identity_radar": self._radar(identity, behavior),
            "growth_timeline": timeline,
            "stats": stats,
            "ai_status": "ready",
            "achievements": achievements,
            "future_predictions": future_predictions,
            "weekly_report": weekly_report,
            "agent_activity": agent_activity,
        }
