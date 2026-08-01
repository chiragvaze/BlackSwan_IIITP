# API Documentation

Base URL: `http://localhost:8000`

All protected endpoints require `Authorization: Bearer <access_token>`.

## Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Liveness |
| GET | `/ready` | No | MongoDB + ChromaDB readiness |

## Authentication

| Method | Path | Body |
|--------|------|------|
| POST | `/api/auth/register` | `{email, password, full_name}` |
| POST | `/api/auth/login` | `{email, password}` |
| POST | `/api/auth/refresh` | `{refresh_token}` |
| POST | `/api/auth/logout` | `{refresh_token?}` |

Register/login return `{ user, tokens: { access_token, refresh_token } }`.

## Profile

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/profile` | Current user |
| PUT | `/api/profile` | Update name/profile/onboarding flag |
| POST | `/api/onboarding` | Complete onboarding questionnaire |
| GET/PUT | `/api/settings` | Theme and preferences |

## Agents

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/agents/pipeline` | Run full LangGraph pipeline |
| POST | `/api/agents/pipeline/stream` | SSE agent progress events |
| POST | `/api/agents/identity` | Identity only |
| POST | `/api/agents/behavior` | Behavior only |
| POST | `/api/agents/gap` | Growth gap only |
| POST | `/api/agents/curator` | Curator/RAG only |
| POST | `/api/agents/planner` | Planner only |
| POST | `/api/agents/reflection` | Reflection only |

Optional body:

```json
{
  "behavior": { "mood": "good", "study_hours": 1, "coding_hours": 1, "screen_time_hours": 3, "completed_tasks": 2, "planned_tasks": 4 },
  "reflection": { "distracted_by": "", "proud_of": "", "learned": "", "improve_tomorrow": "", "mood": "neutral" }
}
```

## Dashboard & content

| Method | Path |
|--------|------|
| GET | `/api/dashboard` |
| GET | `/api/recommendations/today` |
| GET | `/api/recommendations/history` |
| GET | `/api/planner/today` |
| POST | `/api/reflection` |
| GET | `/api/growth-timeline` |

## Future Self Chat

| Method | Path | Notes |
|--------|------|-------|
| GET | `/api/chat/history` | Recent messages |
| POST | `/api/chat` | Body `{message}` — streams `text/plain` |

Interactive OpenAPI: `/docs`
