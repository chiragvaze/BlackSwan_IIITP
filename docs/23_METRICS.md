# Metrics

Measurable success criteria for the BlackSwan project.

## Technical Metrics
- **Average LLM Response Time:** Goal < 2.0s (Currently ~1.5s via Groq).
- **Dashboard Load Time:** Goal < 200ms (Data cached in MongoDB).
- **JSON Parse Failure Rate:** Goal < 1% (Fallback heuristics trigger if failure occurs).
- **Vector Search Latency (ChromaDB):** Goal < 50ms for local nearest neighbor search.

## Product Quality Metrics
- **Personalization Quality:** Measured by the Delta between the initial onboarding `Identity Graph` and the month 3 `Identity Graph`.
- **Recommendation Diversity:** The ratio of different content types (Books vs Articles vs Videos) recommended over a week.
- **Growth Score Accuracy:** Measured by correlating the Growth Score to the actual number of completed resources.

## Business Metrics (Future / Placeholder)
- **Daily Active Users (DAU):** Number of users completing a daily reflection.
- **Recommendation Click Rate:** Percentage of curated resources that the user clicks to view the reasoning modal.
- **Resource Completion Rate:** Percentage of opened resources that are marked as "Completed". (Standard EdTech completion is ~10%; our target is >40% due to mood-aware planning).
- **7-Day Retention:** Percentage of users who return to use the planner 7 days after onboarding.
