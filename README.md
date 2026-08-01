# FutureSelf OS

Agentic AI Operating System that transforms passive digital consumption into purposeful personal growth.

## Status

Production-ready local implementation matching the PRD and Frontend Architecture Specification in `/documents`.

- Six LangGraph-orchestrated agents
- MongoDB long-term memory + ChromaDB RAG
- Future Self Chat (streaming)
- Premium Next.js AI OS frontend (glass, aurora, AI Control Center)

## Documentation

| Document | Description |
|----------|-------------|
| [Installation Guide](docs/INSTALLATION.md) | Setup and environment |
| [Development Guide](docs/DEVELOPMENT.md) | Local development workflow |
| [Architecture Overview](docs/ARCHITECTURE.md) | System design |
| [Folder Structure](docs/FOLDER_STRUCTURE.md) | Codebase layout |
| [API Documentation](docs/API.md) | REST + SSE endpoints |
| [Deployment Guide](docs/DEPLOYMENT.md) | Vercel + Render |

Product requirements live in `/documents`.

## Quick Start

```bash
# 1. Copy environment
cp .env.example .env
cp .env.example frontend/.env.local
# Set JWT_SECRET (32+ chars) and LLM_API_KEY (Groq key from console.groq.com)

# 2. Start MongoDB
docker compose up -d

# 3. Backend
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 4. Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 · API docs http://localhost:8000/docs

## Verify

```bash
cd backend && source .venv/bin/activate && PYTHONPATH=. pytest -q
cd frontend && npm test && npm run build
curl http://localhost:8000/ready
```

## Stack

- **Frontend:** Next.js, TypeScript, Tailwind, Framer Motion, shadcn/ui
- **Backend:** FastAPI, LangGraph, LangChain, Groq (provider-agnostic LLM layer; OpenAI-compatible)
- **Data:** MongoDB (long-term memory), ChromaDB (semantic retrieval)

## License

Proprietary — Hackathon / Product Build
