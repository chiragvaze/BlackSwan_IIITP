# APIs and Services

BlackSwan integrates several external services to power its AI and data layers.

## 1. Groq API
- **Purpose:** Primary LLM inference provider for all intelligent agents (Identity, Gap, Curator, Planner, Reflection).
- **Endpoint Usage:** `https://api.groq.com/openai/v1/chat/completions`
- **Authentication:** Bearer token via `GROQ_API_KEY`.
- **Environment Variable:** `GROQ_API_KEY`
- **Fallback Strategy:** If Groq fails, agents fallback to deterministic heuristics (e.g., `_fallback_plan`, `_fallback_rank`) to ensure UI continuity without throwing 500 errors.

## 2. MongoDB Atlas
- **Purpose:** Primary persistent state storage (Users, Profiles, Plans, Recommendations).
- **Endpoint Usage:** `mongodb+srv://...`
- **Authentication:** Username/Password connection string.
- **Environment Variable:** `MONGO_URI`
- **Fallback Strategy:** Required for operation. If down, backend returns 503 Service Unavailable.

## 3. ChromaDB
- **Purpose:** Vector database for semantic search, serving as the Long-Term Memory (LTM).
- **Endpoint Usage:** Runs locally in-memory or via local persistence layer during the hackathon.
- **Authentication:** None (Local).
- **Environment Variable:** `CHROMA_PERSIST_DIR`
- **Fallback Strategy:** If uninitialized, returns empty RAG candidates, forcing the LLM to rely entirely on general pre-training knowledge.

## 4. Future Planned APIs
- **Google Books API:** To fetch real book metadata and covers for recommendations.
- **GitHub API:** To analyze user commits and automatically update the `skills_learned` Identity Graph metric.
- **YouTube Data API:** To curate specific video tutorials based on exact video duration.
- **Tavily / Serper:** For real-time web search discovery to find hackathons or local events for the user.
