# ACTION REQUIRED — BlackSwan LLM Provider Refactor

This file lists every manual step you need to take after the Phase 1 refactor.
Each action includes what to do, why it is required, exact steps, and the
expected outcome.

---

## Action 1 — Verify your Groq API key in `backend/.env`

**Status:** ⚠️ Verify before starting the backend

### What

Confirm that `backend/.env` now contains the Groq credentials under the new
`LLM_*` variable names.

### Why

The refactor renamed `OPENAI_API_KEY → LLM_API_KEY`. The existing Groq key was
migrated automatically. However you should confirm the file looks correct before
restarting the server so there are no surprises.

### Exact Steps

Open `backend/.env` and confirm it contains:

```env
LLM_PROVIDER=groq
LLM_API_KEY=gsk_...          ← should be your Groq key (starts with gsk_)
LLM_MODEL=llama-3.3-70b-versatile
LLM_BASE_URL=https://api.groq.com/openai/v1
```

If the key is missing or wrong:
1. Go to https://console.groq.com/keys
2. Create a new API key (free account, no credit card)
3. Copy the key (it starts with `gsk_`)
4. Paste it as the value of `LLM_API_KEY` in `backend/.env`

### Expected Result

Backend starts with these log lines (no error):

```
llm_config_validated  provider=groq  model=llama-3.3-70b-versatile
llm_ready             provider=groq  model=llama-3.3-70b-versatile
```

---

## Action 2 — Restart the backend server

**Status:** Required after any `.env` change

### What

Stop and restart `uvicorn` so it picks up the renamed environment variables.

### Why

The old process has the old `OPENAI_*` variables cached in memory. The new
`LLM_*` variables won't be visible until the process restarts.

### Exact Steps

```powershell
# In the backend terminal — press Ctrl+C to stop, then:
cd BlackSwan_IIITP\backend
..\.venv\Scripts\Activate.ps1
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Expected Result

```
INFO:     Application startup complete.
```

No `RuntimeError: LLM_API_KEY is not configured` message.

---

## Action 3 — Smoke-test AI endpoints (optional but recommended)

**Status:** Recommended after restart

### What

Verify that AI-powered features work end-to-end with Groq.

### Why

Confirms the Groq key is valid and the provider wiring is correct.

### Exact Steps

With the backend running, open http://localhost:8000/docs and:

1. **POST /api/agents/run** — triggers the full pipeline (identity → behavior → gap → curator → planner → reflection). Expect a JSON state object back.
2. **GET /api/dashboard** — returns the dashboard aggregate. Expect `"ai_status": "ready"`.
3. **POST /api/chat/stream** — sends a message to Future Self Chat. Expect a streamed text response.

Alternatively, run from PowerShell:

```powershell
# Health check
curl http://localhost:8000/health

# Verify config via Python
cd backend
python -c "from utils.config import get_settings; s = get_settings(); print('Provider:', s.llm_provider, '| Model:', s.llm_model)"

# Verify LLM imports
python -c "from services.llm import acomplete_json, astream_text; print('LLM imports OK')"
```

### Expected Result

- Health endpoint returns `{"status": "ok"}`
- Config check prints `Provider: groq | Model: llama-3.3-70b-versatile`
- LLM import check prints `LLM imports OK`

---

## Action 4 — Remove stale `__pycache__` (if you hit ImportError)

**Status:** Only needed if you see `ModuleNotFoundError: No module named 'services.llm'`

### What

Delete the cached `.pyc` files from the old flat `services/llm.py`.

### Why

Python's `__pycache__` may still reference the deleted `llm.py` file if the
virtual environment was active during the refactor.

### Exact Steps

```powershell
Remove-Item -Recurse -Force backend\services\__pycache__
```

Then restart uvicorn (see Action 2).

### Expected Result

No `ImportError`. Backend starts cleanly.

---

## Summary Table

| # | Action | Required? | Effort |
|---|--------|-----------|--------|
| 1 | Verify `LLM_API_KEY` in `backend/.env` | ✅ Yes | 1 min |
| 2 | Restart the backend server | ✅ Yes | 30 sec |
| 3 | Smoke-test AI endpoints | Recommended | 5 min |
| 4 | Clear `__pycache__` on ImportError | Only if needed | 30 sec |
| 5 | Reseed ChromaDB with 46 resources (Phase 2) | ✅ Auto on restart | 0 min |
| 6 | Run end-to-end pipeline smoke test (Phase 2) | Recommended | 5 min |

---

## Phase 2 Actions — Real Agent Intelligence

---

## Action 5 — Reseed ChromaDB with the expanded resource corpus

**Status:** ✅ Automatic on backend restart

### What

The seed corpus grew from 24 to 46 resources across 14 categories (research papers,
newsletters, competitions, fellowships, Discord communities, open-source projects,
podcasts). ChromaDB needs to be reseeded so the curator agent retrieves them.

### Why

The curator agent uses semantic search over ChromaDB. New resources won't appear
in recommendations until they are indexed.

### Exact Steps

Restart the backend — seeding is automatic:

```powershell
cd BlackSwan_IIITP\backend
..\.venv\Scripts\Activate.ps1
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Look for this startup log line:
```
resources_seeded  count=46
```

**Manual reseed (if needed):**
```powershell
..\.venv\Scripts\python.exe -c "
from database.chroma import connect_chromadb, upsert_resources
from database.seed_resources import SEED_RESOURCES
connect_chromadb()
print('Seeded', upsert_resources(SEED_RESOURCES), 'resources')
"
```

### Expected Result

`resources_seeded  count=46` in the startup logs.

---

## Action 6 — End-to-end pipeline smoke test

**Status:** Recommended after Phase 2 restart

### What

Trigger the full 6-agent pipeline and verify outputs are personalized and data-grounded.

### Exact Steps

1. Open http://localhost:8000/docs
2. **POST /api/agents/pipeline** with body `{}`
3. Verify:
   - `identity.summary` → 2 specific sentences (no "passionate about")
   - `gap.gap_summary` → names career + gap dimension + score number
   - `recommendations[0].why` → references user's specific gap/career + has confidence_score & novelty_score
   - `reflection.insights` → contains at least one number
   - `plan.rationale` → names the top resource title

### Expected Result

Rich, specific outputs. If you see "You should learn Python" as a why field,
the ChromaDB reseed (Action 5) may not have completed — restart the server.
