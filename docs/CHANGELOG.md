# Changelog

## Phase 5 (Current) — Production Readiness
- **Added**: Global Frontend Error Boundary (`error.tsx`).
- **Added**: Comprehensive documentation suite (`DEPLOYMENT.md`, `TESTING.md`, `KNOWN_LIMITATIONS.md`).
- **Improved**: React rendering performance (memoized `GrowthRingMini` and `RecommendCard`).
- **Cleaned**: Verified dead code removal across both frontend and backend.
- **Audited**: Verified `.env.example` configurations.

## Phase 4 — Demo Polish & UX Excellence
- **Added**: `AgentProgress` component to visualize the AI thought process instead of generic loading spinners.
- **Added**: `FutureSelfModal` to display 1, 3, 6, and 12-month timeline predictions based on user habits.
- **Added**: `WeeklyReflection` visual metrics panel.
- **Added**: Glowing gamification badge system (`Achievements.tsx`).
- **Added**: `AIActivityPanel` for agent transparency (Right Sidebar).
- **Added**: Presentation Mode shortcut (`Ctrl + Shift + P`) to maximize the dashboard.

## Phase 3 — Live Discovery Engine
- **Added**: `OpportunityRepository` to persist discovered opportunities.
- **Added**: `DiscoveryAgent` in LangGraph to trigger web searches based on user's Growth Gap.
- **Integrated**: NewsData API for real-time article/opportunity discovery.
- **Integrated**: GitHub API for open-source repository discovery (tokenless execution).

## Phase 2.5 — Dynamic Personalization
- **Modified**: Dashboard UI to connect dynamically with the backend MongoDB aggregations.
- **Added**: Identity Graph visualization rendering.
- **Added**: Dynamic Streak and Impact statistics calculation based on user behavior logs.

## Phase 2 — AI Intelligence Injection
- **Removed**: Placeholder / mock implementations.
- **Added**: Fully functional LangGraph orchestration (Identity, Behavior, Gap, Curator, Planner, Reflection agents).
- **Integrated**: ChromaDB vector store for semantic similarity matching of recommendations.

## Phase 1 — LLM Provider Refactor
- **Refactored**: Removed hardcoded OpenAI dependencies.
- **Added**: Provider-agnostic LLM interface in `backend/llm/`.
- **Integrated**: Groq LPU API as the default fast-inference engine (using `llama-3.3-70b-versatile`).
