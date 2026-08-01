# BlackSwan - Final Project Report

## Overview
**BlackSwan** is a "Live AI Curator" designed to solve the problem of passive content consumption. Instead of just delivering static courses, it builds a dynamic **Identity Graph** of the user, evaluates their **Growth Gap**, and actively crawls the live internet (News, GitHub) to discover real-world, actionable opportunities tailored to their specific trajectory.

## Project Completion Status: 100% (Feature Complete)

Over the course of 5 intensive phases, we have completely transformed the architecture from a static mockup into a fully intelligent, production-ready AI application.

### Key Deliverables Met:
- ✅ **Provider-Agnostic LLM Layer**: Swapped OpenAI for **Groq** to utilize incredibly fast LPU inference, essential for running our multi-agent LangGraph orchestration in near real-time.
- ✅ **Multi-Agent Orchestration**: Replaced standard RAG with a dedicated pipeline of 6 agents (Identity, Behavior, Gap, Curator, Planner, Reflection).
- ✅ **Live Discovery Engine**: Integrated `newsdata.io` and `api.github.com` for real-time opportunity curation.
- ✅ **Dynamic UI/UX**: Overhauled the frontend Dashboard with `AgentProgress` timelines, `FutureSelfModal` predictions, and an `AIActivityPanel`.
- ✅ **Gamification & Persistence**: Built a robust MongoDB/FastAPI backend that tracks habit streaks, unlocking glowing achievements based on real data.

## Architecture Summary
1. **Frontend**: Next.js 15, TailwindCSS 4, Framer Motion, Zustand (State).
2. **Backend**: Python 3, FastAPI, Uvicorn, Motor (Async MongoDB).
3. **AI/ML Core**: LangGraph (Agent Orchestration), Groq (LLM Inference), ChromaDB (Local Vector Store).
4. **External APIs**: NewsData.io, GitHub REST API.

## Known Limitations & Future Scope
While fully functional, we are currently limited by the free-tier API quotas of Groq and NewsData. 
**Future scope** includes:
- Implementing WebSocket/SSE streaming natively on the frontend for live, token-by-token UI updates.
- Adding OAuth2 integration (Google/GitHub) for frictionless onboarding.
- Expanding the Discovery Engine to crawl Twitter/X, Reddit, and LinkedIn for deeper niche opportunities.

## Deployment Status
- **Backend**: Ready for Render / Railway.
- **Frontend**: Ready for Vercel.
- **Database**: Configured for MongoDB Atlas.

*The codebase has been audited, cleaned of dead code, and equipped with global error boundaries for safe presentation.*
