## Living Workflow

This file tracks the current workstream and is updated as tasks change.

### Current Goal

Get the project runnable in this environment, then close the biggest product gaps against the curator problem statement.

### Completed So Far

1. Verified the frontend builds successfully with the installed dependencies.
2. Verified the backend currently fails local startup when MongoDB is unavailable.
3. Confirmed the app lacks bookmark, feedback, and discovery flows required by the PRD.
4. Added an in-memory MongoDB fallback so backend startup works without Docker.
5. Added recommendation feedback and bookmark actions to the curator loop.
6. Validated with `pytest`, `vitest`, and `next build`.

### Next Tasks

1. Turn recommendation feedback into ranking bias instead of just persistence.
2. Add opportunity discovery for real-world growth resources.
3. Expand the identity graph with richer preference and bookmark history.
4. Keep updating this file after each task slice and validation result.
