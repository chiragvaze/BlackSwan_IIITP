# Folder Structure

Complete tree of the BlackSwan project.

```text
BlackSwan_IIITP/
├── docs/                           # Hackathon documentation package
│   ├── 01_PROJECT_OVERVIEW.md
│   ├── ...
│   └── INDEX.md
├── frontend/                       # Next.js Application
│   ├── public/                     # Static assets
│   ├── src/
│   │   ├── animations/             # Framer motion variants
│   │   ├── app/                    # Next.js App Router (Pages & Layouts)
│   │   │   ├── (app)/              # Authenticated routes (Dashboard, etc)
│   │   │   ├── (auth)/             # Auth routes (Login, Signup)
│   │   │   └── page.tsx            # Landing Page
│   │   ├── components/             # Reusable React components
│   │   │   ├── common/             # UI elements (Buttons, Inputs)
│   │   │   └── layout/             # Sidebar, Navbar
│   │   ├── features/               # Domain-specific logic (Auth, Analytics)
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── lib/                    # API clients (axios)
│   │   ├── store/                  # Zustand global state
│   │   └── types/                  # TypeScript interfaces
│   ├── tailwind.config.ts          # Styling configuration
│   └── package.json
└── backend/                        # FastAPI Application
    ├── agents/                     # The AI Orchestration Layer
    │   ├── behavior/               # Calculates consistency scores
    │   ├── curator/                # Recommends resources via RAG
    │   ├── gap/                    # Calculates the Growth Gap
    │   ├── identity/               # Parses onboarding to Identity Graph
    │   ├── planner/                # Schedules the day
    │   └── reflection/             # Extracts insights from journals
    ├── database/                   # MongoDB & ChromaDB Repositories
    ├── memory/                     # STM and LTM services
    ├── orchestration/              # Manages the agent pipeline flow
    ├── routes/                     # FastAPI HTTP endpoints
    ├── schemas/                    # Pydantic validation models
    ├── services/                   # Business logic (LLM, Pipeline)
    ├── main.py                     # ASGI application entrypoint
    └── requirements.txt            # Python dependencies
```
