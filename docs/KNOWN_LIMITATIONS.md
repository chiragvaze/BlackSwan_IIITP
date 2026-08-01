# Known Limitations

We built BlackSwan aggressively over the hackathon weekend. While it is stable and demo-ready, there are a few architectural limitations to be aware of.

## 1. Third-Party API Limits
- **NewsData API**: The current API key is on a free tier which allows 200 requests per day. Heavy usage by multiple simultaneous users could trigger a rate limit.
- **Groq LPU Limits**: We are using the free tier of Groq for LangGraph orchestration. This allows for extremely fast inference, but sustained parallel usage might hit requests-per-minute (RPM) limits. 

## 2. Hardcoded Provider (Phase 1 Refactor)
While we refactored the LLM architecture to be provider-agnostic, the current deployment explicitly defaults to `groq`. Switching to OpenAI or TogetherAI requires changing the `.env` variables and restarting the server. We have not yet built a UI toggle for live provider switching.

## 3. Data Syncing
The frontend UI expects near real-time updates from the LangGraph agents. Currently, the `AgentProgress` component simulates the timeline visually, while the backend processes the full pipeline. If the backend takes longer than 5 seconds (due to network latency), the frontend might display "Dashboard Ready" slightly before the final database commit is completed.

## 4. Mobile Responsiveness
While the dashboard grid is fluid and responds nicely to tablet sizes, the "Future Self" timeline modal is best experienced on a desktop view. On very small mobile screens (under 375px), some overlapping may occur.

## Future Scope (Post-Hackathon)
- Implement WebSocket/SSE streaming natively to the frontend UI so users can watch the AI type out its thoughts live.
- Add OAuth (Google/GitHub) authentication.
- Move from the free MongoDB Atlas cluster to a dedicated instance for lower latency.
