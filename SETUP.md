# BlackSwan Setup & Configuration Guide

Everything you need to run BlackSwan locally from scratch.

---

## Table of Contents

1. Prerequisites
2. API Keys - What You Need & Where to Put Them
3. MongoDB Atlas Setup
4. Backend Setup
5. Frontend Setup
6. Running Locally
7. Switching LLM Providers
8. Docker Compose (Alternative)
9. Troubleshooting

---

## 1. Prerequisites

| Tool     | Required Version | Install Link              |
|----------|------------------|---------------------------|
| Python   | 3.11+            | https://python.org        |
| Node.js  | 18+              | https://nodejs.org        |
| npm      | 9+               | Included with Node.js     |
| Git      | any              | https://git-scm.com       |

---

## 2. API Keys

### A. Groq API Key (REQUIRED)

What it is for: Powers all AI agents - identity analysis, recommendations, planning, chat.
Groq is free to start — no credit card required.

Get it from: https://console.groq.com/keys

Where to put it: backend/.env

```
LLM_PROVIDER=groq
LLM_API_KEY=gsk_your-key-here
LLM_MODEL=llama-3.3-70b-versatile
LLM_BASE_URL=https://api.groq.com/openai/v1
```

Cost note: Groq's free tier is extremely generous for development. The
llama-3.3-70b-versatile model is fast and high-quality.

---

### B. MongoDB Atlas Connection String (ALREADY CONFIGURED)

What it is for: Primary database - users, profiles, recommendations, plans, reflections.

Your connection string is already set in backend/.env:
  MONGODB_URI=mongodb+srv://ccchiragvaze_db_user:n6g4jncl4sa69hy2@cluster0.yk0fbes.mongodb.net
  MONGODB_DB_NAME=blackswan_db

SECURITY WARNING: Never commit backend/.env to Git. It is already in .gitignore.

---

### C. JWT Secret (REQUIRED - Change This!)

What it is for: Signs authentication tokens for user sessions.

Generate a secure secret (run in PowerShell):
  python -c "import secrets; print(secrets.token_hex(32))"

Where to put it: backend/.env
  JWT_SECRET=your-generated-secret-here

---

### D. Optional Keys (for OAuth social login)

| Key                  | Feature           | Where to get                        |
|----------------------|-------------------|-------------------------------------|
| GOOGLE_CLIENT_ID     | Google sign-in    | https://console.cloud.google.com    |
| GOOGLE_CLIENT_SECRET | Google sign-in    | Same as above                       |
| GITHUB_CLIENT_ID     | GitHub sign-in    | https://github.com/settings/apps    |
| GITHUB_CLIENT_SECRET | GitHub sign-in    | Same as above                       |

These are optional. The app works with email/password without them.

---

## 3. MongoDB Atlas

Your cluster is already configured. If you need a new one:

1. Go to https://cloud.mongodb.com
2. Create a free M0 cluster
3. Create a database user under Security > Database Access
4. Allow connections: Security > Network Access > Add 0.0.0.0/0
5. Click Connect > Connect your application, copy the URI
6. Replace <password> in the URI with your user password
7. Set MONGODB_URI in backend/.env

---

## 4. Backend Setup

### Step 1 - Verify backend/.env

Make sure backend/.env contains:

  LLM_PROVIDER=groq
  LLM_API_KEY=gsk_your-actual-key   <- REPLACE THIS
  LLM_MODEL=llama-3.3-70b-versatile
  LLM_BASE_URL=https://api.groq.com/openai/v1
  MONGODB_URI=mongodb+srv://ccchiragvaze_db_user:n6g4jncl4sa69hy2@cluster0.yk0fbes.mongodb.net
  MONGODB_DB_NAME=blackswan_db
  JWT_SECRET=your-secret              <- REPLACE THIS
  CHROMA_DIRECTORY=./data/chroma
  BACKEND_HOST=0.0.0.0
  BACKEND_PORT=8000
  CORS_ORIGINS=http://localhost:3000
  ENVIRONMENT=development

### Step 2 - Create Python virtual environment

  cd BlackSwan_IIITP\backend
  python -m venv ..\venv

  # Activate on Windows PowerShell:
  ..\.venv\Scripts\Activate.ps1

  # Activate on Windows CMD:
  ..\.venv\Scripts\activate.bat

  # Activate on macOS/Linux:
  source ../.venv/bin/activate

### Step 3 - Install dependencies

  pip install -r requirements.txt

### Step 4 - Verify

  python -c "from utils.config import get_settings; s = get_settings(); print('Config OK:', s.llm_provider, s.llm_model)"

---

## 5. Frontend Setup

### Step 1 - Verify frontend/.env.local

The file frontend/.env.local should contain:
  NEXT_PUBLIC_API_URL=http://localhost:8000
  NEXT_PUBLIC_APP_NAME=BlackSwan

### Step 2 - Install dependencies

  cd BlackSwan_IIITP\frontend
  npm install

---

## 6. Running Locally

Open TWO terminal windows:

### Terminal 1 - Backend

  cd BlackSwan_IIITP\backend
  ..\.venv\Scripts\Activate.ps1
  uvicorn main:app --reload --host 0.0.0.0 --port 8000

Backend is ready when you see: Application startup complete
Test at: http://localhost:8000/health
API docs at: http://localhost:8000/docs

Successful startup looks like:
  llm_config_validated  provider=groq  model=llama-3.3-70b-versatile
  llm_ready             provider=groq  model=llama-3.3-70b-versatile

### Terminal 2 - Frontend

  cd BlackSwan_IIITP\frontend
  npm run dev

Frontend is ready when you see: ready - started server on 0.0.0.0:3000
Open: http://localhost:3000

---

## 7. Switching LLM Providers

The backend uses a provider-agnostic LLM layer. Switching providers requires
only a change in backend/.env — no code changes needed.

### Switch to OpenAI

```
LLM_PROVIDER=openai
LLM_API_KEY=sk-your-openai-api-key-here
LLM_MODEL=gpt-4o-mini
LLM_BASE_URL=https://api.openai.com/v1
```

### Switch to another OpenAI-compatible endpoint (e.g. Together AI, OpenRouter)

```
LLM_PROVIDER=openai
LLM_API_KEY=your-api-key
LLM_MODEL=mistralai/Mixtral-8x7B-Instruct-v0.1
LLM_BASE_URL=https://api.together.xyz/v1
```

### Provider architecture

The LLM layer lives entirely in backend/services/llm/:

  backend/services/llm/
  ├── __init__.py        # Re-exports acomplete_json, astream_text (backward-compat)
  ├── base.py            # Abstract interface: generate() + stream()
  ├── factory.py         # Reads LLM_PROVIDER, returns singleton provider
  ├── groq_provider.py   # Groq (default)
  ├── openai_provider.py # OpenAI (ready to use)
  └── service.py         # acomplete_json, astream_text, validate_llm_config

To add a new provider (e.g. Gemini):
1. Create backend/services/llm/gemini_provider.py implementing BaseLLMProvider
2. Add an if-branch in factory.py
3. Set LLM_PROVIDER=gemini in .env

---

## 8. Docker Compose (Alternative)

If you have Docker installed:

  docker-compose up --build

- Frontend: http://localhost:3000
- Backend: http://localhost:8000

---

## 9. Troubleshooting

Problem: ModuleNotFoundError on backend start
Solution:
  ..\.venv\Scripts\Activate.ps1
  pip install -r requirements.txt

Problem: MongoDB connection failed
Solution:
  - Check Atlas cluster is running (not paused on free tier after 60 days idle)
  - Verify connection string in backend/.env
  - Add 0.0.0.0/0 to Network Access in Atlas dashboard

Problem: LLM_API_KEY error on startup
Solution:
  - Replace the placeholder in backend/.env with a real Groq key
  - Get a free key at https://console.groq.com/keys
  - Restart the backend server

Problem: Frontend cannot reach backend (CORS error)
Solution:
  - Ensure backend is running on port 8000
  - Check CORS_ORIGINS=http://localhost:3000 in backend/.env
  - Check NEXT_PUBLIC_API_URL=http://localhost:8000 in frontend/.env.local

Problem: PowerShell execution policy error on Windows
Solution:
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

Problem: ChromaDB data directory missing
Solution:
  mkdir backend\data\chroma

---

## File Structure for Environment Variables

  BlackSwan_IIITP/
  +-- backend/
  |   +-- .env               <- Backend secrets (NEVER commit to Git)
  +-- frontend/
  |   +-- .env.local         <- Frontend env vars (NEVER commit to Git)
  +-- .env.example           <- Template with placeholder values (safe to commit)
  +-- SETUP.md               <- This file

---

## Security Checklist

[ ] backend/.env is in .gitignore (already done)
[ ] frontend/.env.local is in .gitignore (already done)
[ ] Changed JWT_SECRET from the default value
[ ] Set usage limits on Groq: https://console.groq.com
[ ] MongoDB Atlas user has minimal required permissions
