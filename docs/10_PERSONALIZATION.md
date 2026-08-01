# Personalization Engine

BlackSwan achieves hyper-personalization not through rigid tags, but through a living, continuous AI feedback loop.

## How Personalization Works

1. **Initial Baseline:** During onboarding, users provide natural language answers about their goals and available time. The Identity Agent structures this into a baseline Identity Graph.
2. **The Growth Gap:** Personalization isn't just about what you *like*, it's about what you *need*. The Growth Gap agent calculates the exact skills missing between the Identity Graph and the Dream Career, ensuring recommendations are aspirational, not just comfortable.

## What User Data is Collected
- Explicit Data: Declared goals, skills, learning styles, daily available minutes.
- Interaction Data: Bookmarks, resource completions, dismissed recommendations.
- Reflection Data: Daily journal entries, self-reported mood, and energy levels.

## How Recommendations Change
The Curator Agent receives the user's `feedback_history` directly in its system prompt. 
- **Completed Tasks:** If a user completes a beginner Python course, the Curator sees this and increments the difficulty for the next recommendation to intermediate Python or data structures.
- **Ignored Recommendations:** If a user consistently ignores video content, the Curator Agent learns this from the feedback array and shifts to prioritizing articles or books.

## How Mood Affects the AI
The Planner Agent receives the user's daily `mood` from the Short-Term Memory (updated via the Reflection Agent).
- If `mood == "energized"`, the AI schedules 90-minute deep-work blocks.
- If `mood == "tired"`, the AI schedules 20-minute micro-learning or light reading blocks.
This prevents burnout and makes the daily plan highly empathetic to the user's human reality.

## Evolving Identity
As the user completes plans and logs reflections, the Growth Timeline logs these events. Periodically, the Identity Agent is re-triggered to ingest the Growth Timeline and produce an updated `FutureIdentity` JSON, effectively letting the AI system "watch" the user grow and adjust its coaching strategy accordingly.
