# Development Guide

## Backend workflow

```bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload --port 8000
```

Run tests:

```bash
pytest -q
```

Lint:

```bash
ruff check .
```

## Frontend workflow

```bash
cd frontend
npm run dev
npm run lint
npm run build
```

## Architecture conventions

- Routes validate input via Pydantic and delegate to services
- Services orchestrate repositories and agents
- Agents never call each other directly — LangGraph state is the bus
- Frontend features own hooks/business logic; components stay presentational where possible
- No secrets in source — environment variables only

## Adding a feature module

1. Add schemas in `backend/schemas`
2. Add repository methods if persistence is needed
3. Add service + route
4. Add `frontend/features/<name>` hooks
5. Add UI under `frontend/components/<name>`
6. Wire a page under `frontend/src/app`

## Agent development

Each agent lives in `backend/agents/<name>/agent.py` with:

- Dedicated system prompt
- Pydantic I/O
- Heuristic fallback when LLM is unavailable
- Node wrapper in `backend/orchestration/nodes.py`
