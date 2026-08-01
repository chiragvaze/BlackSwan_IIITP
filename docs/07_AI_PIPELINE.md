# AI Pipeline

BlackSwan's intelligence is not a single prompt, but a highly orchestrated pipeline of specialized AI agents.

## The Agentic Flow

1. **Identity Agent**
   - **Trigger:** Upon user onboarding.
   - **Role:** Parses raw questionnaire answers into a structured `FutureIdentity` JSON object.
   - **Output:** Current skills, interests, and a summarized learning style.

2. **Growth Gap Agent**
   - **Trigger:** Daily, before curation.
   - **Role:** Compares the `FutureIdentity` against the user's stated `dream_career`.
   - **Output:** Identifies the `biggest_weakness` and `highest_priority_skill` required to bridge the gap.

3. **Curator Agent**
   - **Trigger:** After the Growth Gap is identified.
   - **Role:** Semantically searches ChromaDB for resources matching the gap. Uses the LLM to rank and filter candidates, ensuring they fit within the user's daily available time.
   - **Output:** A list of `RecommendationItem` objects containing deep reasoning (`why_this`, `why_now`).

4. **Planner Agent**
   - **Trigger:** After recommendations are finalized.
   - **Role:** Converts the top recommendations into an actionable schedule. Adapts block sizes (e.g., 90-min deep work vs 20-min micro-learning) based on the user's current mood.
   - **Output:** A `DailyPlan` with specific `PlanBlock` schedules for Morning, Afternoon, and Evening.

5. **Reflection Agent**
   - **Trigger:** When the user submits an end-of-day reflection.
   - **Role:** Extracts the underlying mood and long-term memory updates from free-form text.
   - **Output:** A `ReflectionResult` containing insights and state updates.

## LLM Provider Layer
The pipeline is built on a clean provider abstraction.
- **Provider:** Groq
- **Model:** `llama3-70b-8192` (default)
- **Integration:** Standard HTTP API calls.
- **Structured Output:** We enforce structured JSON generation by passing Pydantic model schemas to the LLM and strictly validating the output.

## Context Injection
To prevent hallucinations, agents are provided with highly specific context strings generated from the database. For example, the Curator Agent receives:
- The user's Identity Graph dump.
- The Growth Gap summary.
- The user's explicit `feedback_history` (e.g., "User rejected article X, user completed course Y").
- The user's available daily minutes.
