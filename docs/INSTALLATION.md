# Installation Guide

## Prerequisites

- Python 3.11+
- Node.js 20+
- Docker (for MongoDB)
- OpenAI API key (optional for heuristic fallbacks; required for live LLM streaming)

## Setup

```bash
git clone <repo-url> futureself-os
cd futureself-os
cp .env.example .env
cp .env.example frontend/.env.local
```

Edit `.env` and set at minimum:

- `JWT_SECRET` (32+ characters)
- `MONGODB_URI`
- `OPENAI_API_KEY` (recommended)
- `CHROMA_DIRECTORY`

## Start MongoDB

```bash
docker compose up -d
```

## Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs

## Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

## Verify

```bash
curl http://localhost:8000/health
curl http://localhost:8000/ready
```

Both should report healthy MongoDB and ChromaDB.
