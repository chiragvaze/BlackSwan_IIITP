# Architecture Overview

FutureSelf OS is an identity-transformation AI operating system.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js App Router, TypeScript, Tailwind, Framer Motion, TanStack Query, Zustand |
| Backend | FastAPI, Pydantic, Uvicorn |
| Orchestration | LangGraph |
| Agents | LangChain + OpenAI-compatible LLM |
| Long-term memory | MongoDB |
| Semantic retrieval | ChromaDB |

## Request flow

```
UI → API client (JWT) → FastAPI routes → Services → LangGraph → Agents → MongoDB/ChromaDB
```

## Agent pipeline

1. Identity Agent — future identity JSON (no recommendations)
2. Behavior Agent — numerical explainable scores
3. Growth Gap Agent — current vs future deltas
4. Curator Agent — ChromaDB RAG + LLM ranking with WHY
5. Planner Agent — timed realistic roadmap
6. Reflection Agent — memory updates

## Growth score

Habits 35% + Consistency 25% + Learning 20% + Reflection 10% + Goal Completion 10%

## Security

- bcrypt password hashing
- JWT access + refresh tokens
- Refresh token revocation on logout
- Protected routes via bearer dependency
- CORS allowlist from env

## Portability

Business logic lives in backend services and frontend `features/` / `services/` so the UI can migrate to PWA, Electron, Tauri, or React Native with minimal logic changes.
