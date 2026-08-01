# Performance

BlackSwan utilizes an orchestrator pipeline that runs multiple AI agents. Managing LLM latency is critical for a smooth user experience.

## LLM Optimization
- **Groq LPU:** By utilizing Groq instead of standard OpenAI endpoints, LLM inference time is dramatically reduced. Groq's specialized LPU (Language Processing Unit) architecture allows `llama3-70b` to generate responses at over 300+ tokens per second.
- **Parallel Execution:** Where possible, agents that do not depend on each other (e.g., updating Long Term Memory and Short Term Memory) are executed asynchronously.
- **Strict JSON mode:** By enforcing JSON-only output in the system prompt and using optimized schemas, we reduce the amount of conversational "fluff" the LLM generates, cutting down time-to-first-byte (TTFB) and total generation time.

## Estimated AI Response Time
- **Curator Agent:** ~1.5 - 2.5 seconds (Includes ChromaDB retrieval + Groq ranking).
- **Planner Agent:** ~1.0 - 1.5 seconds.
- **Identity Agent:** ~2.0 seconds (Complex parsing of onboarding data).

## Caching Strategy
- **Dashboard State:** The `PipelineService` persists the final aggregated dashboard state to MongoDB. When the user loads the dashboard, the data is served directly from the database (sub-100ms response time) rather than re-running the AI pipeline on every refresh. The pipeline is only triggered by explicit user actions (e.g., generating a new plan, providing feedback).

## Database Queries
- **Indexes:** MongoDB collections will be indexed on `user_id` and `date` to ensure O(1) or O(log N) lookup times for daily dashboard aggregations.

## Future Scaling
- **Streaming UI:** Implementing HTTP Server-Sent Events (SSE) or WebSockets to stream the LLM's thought process (e.g., "Analyzing your gap...", "Finding resources...") to the frontend, drastically improving perceived performance.
- **Redis Cache:** Adding a Redis layer for the Short-Term Memory to offload rapid read/write operations from MongoDB.
