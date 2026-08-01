# BlackSwan (FutureSelf OS)

An Agentic AI Operating System that transforms passive digital consumption into purposeful personal growth.

## Status: 100% Feature Complete

Production-ready local implementation built over 5 phases.

- Six LangGraph-orchestrated agents
- Live Discovery Engine (API integration with NewsData, GitHub, Google Books)
- MongoDB long-term memory + ChromaDB RAG
- Future Self Chat (streaming)
- Premium Next.js AI OS frontend (glass, aurora, Presentation Mode)

## Documentation

| Document | Description |
|----------|-------------|
| [Final Report](docs/FINAL_PROJECT_REPORT.md) | Summary of Phase 5 Completion |
| [Demo Guide](docs/DEMO.md) | Hackathon Presentation Script |
| [Judge Q&A](docs/PRESENTATION_GUIDE.md) | Architectural Cheat Sheet |
| [Deployment](docs/DEPLOYMENT.md) | Vercel & Render Guide |
| [Testing](docs/TESTING.md) | QA Checklist |
| [Changelog](docs/CHANGELOG.md) | Phase History |
| [Known Limitations](docs/KNOWN_LIMITATIONS.md) | API & Architecture Constraints |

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
