# Hackathon Judge Presentation Guide

Use this guide to answer highly technical or architectural questions from the judges.

## Core Architectural Decisions

### Why LangGraph instead of a standard LLM Prompt?
**Talking Point:** "Instead of relying on a monolithic prompt that is prone to hallucination, we broke the intelligence down into specialized agents (Identity, Behavior, Gap, Curator, Discovery, Planner, Reflection). This allows us to strictly enforce JSON outputs for UI rendering and ensures each agent only handles what it's best at. It's much faster and far more reliable."

### How does the Live Discovery Engine work?
**Talking Point:** "We built a concurrent pipeline using Python's `asyncio` to simultaneously query GitHub, Newsdata.io, and Google Books. The raw JSON from these APIs is passed into our Groq-powered Ranking Engine, which scores them against the user's Growth Gap for relevance, novelty, and urgency."

### What happens if an API rate limits you?
**Talking Point:** "We designed this for enterprise reliability. The `PipelineService` caches all discoveries in MongoDB. If a rate limit is hit, the provider fails gracefully, and the dashboard automatically serves the most recent cached opportunities without crashing."

### Why Groq instead of OpenAI?
**Talking Point:** "Speed. Since we run 6 distinct agents in a pipeline, we need near-instant inference. Groq's LPU architecture gives us <500ms response times for complex JSON structuring, making the dashboard load feel native rather than artificial."

## Common Questions

**Q: How do you handle user data?**
A: "Everything is persisted in MongoDB. We built a robust Repository pattern that acts as a Long-Term Memory (LTM) cache for the agents, so the LLM doesn't have to re-evaluate the entire user history every time."

**Q: Is the dashboard hardcoded?**
A: "No. The entire dashboard is dynamically generated. The 'Future Self' predictions, the Weekly Reflection stats, the unlocked Achievements, and the opportunities are all synthesized live by the backend based on actual database entries."

**Q: Did you use a template?**
A: "The UI leverages Tailwind and Framer Motion for animations, but the entire frontend-backend integration, the LangGraph orchestration, the RAG implementation via ChromaDB, and the Discovery Engine were built from scratch for this project."
