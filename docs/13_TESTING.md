# Testing

To ensure reliability in a non-deterministic AI application, BlackSwan employs multiple testing strategies.

## Manual Testing
- **E2E Smoke Tests:** Verified the complete user flow from Onboarding -> Dashboard Load -> Recommendation Click -> Plan Generation.
- **UI Responsiveness:** Tested the dashboard and recommendation modal on desktop, tablet, and mobile viewports using Tailwind's responsive classes.

## AI Testing & Validation
- **Schema Validation:** The hardest part of LLM engineering is ensuring the AI returns parseable data. We use Pydantic to enforce strict validation. If the LLM returns invalid JSON, the `acomplete_json` service catches the exception and logs it.
- **Fallback Heuristics:** To ensure the system never breaks during a demo, if the LLM fails completely, the backend falls back to mathematically deterministic functions (`_heuristic_plan`, `_fallback_rank`).
- **Prompt Isolation:** Agents are tested in isolation. We verify that changing the `mood` variable explicitly changes the `duration_minutes` output of the Planner Agent.

## Error Handling
- **Graceful UI Degradation:** The frontend expects certain fields. If the backend cannot generate recommendations, the UI gracefully falls back to empty states or generic loading skeletons rather than crashing.

## Edge Cases Handled
- **Missing Onboarding Data:** Handled by injecting generic defaults ("your future self") into the prompts.
- **Database Connection Failure:** Handled by standard `try/except` blocks in the repositories.

## Known Limitations
- The system currently lacks an automated regression test suite (e.g., `pytest` or `jest`) due to hackathon time constraints.
- LLM outputs can occasionally hallucinate fake URLs. This is mitigated by RAG (providing real URLs via ChromaDB), but not entirely eliminated.
