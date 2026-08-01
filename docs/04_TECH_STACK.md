# Tech Stack

BlackSwan utilizes a modern, decoupled architecture separating a high-performance frontend from an AI-heavy, agentic backend.

## Frontend

| Technology | Purpose |
|---|---|
| **Next.js 14** | React framework with App Router for SSR, routing, and fast page loads. |
| **React** | Component-based UI library. |
| **TypeScript** | Static typing for robust frontend code and API contract matching. |
| **Tailwind CSS** | Utility-first CSS framework for rapid, responsive styling. |
| **Framer Motion** | Complex UI animations and modal transitions. |
| **Lucide React** | Scalable, clean SVG icons. |
| **Zustand** | Lightweight global state management (e.g., Auth Store). |

## Backend

| Technology | Purpose |
|---|---|
| **Python 3.10+** | Core backend language, optimized for AI and data processing. |
| **FastAPI** | High-performance async web framework for API routing. |
| **Pydantic** | Data validation and serialization for API payloads and LLM structured outputs. |
| **Uvicorn** | ASGI web server implementation for Python. |

## Database & Memory

| Technology | Purpose |
|---|---|
| **MongoDB (Motor)** | Async NoSQL database for flexible document storage (Users, Profiles, Plans). |
| **ChromaDB** | Vector database for Long-Term Memory (semantic search of resources and identity). |

## AI & Machine Learning

| Technology | Purpose |
|---|---|
| **Groq API** | Ultra-fast LLM inference provider (defaulting to Llama-3 models). |
| **SentenceTransformers** | Local text embedding generation for ChromaDB vector storage. |
| **Custom Agent Pipeline** | In-house multi-agent orchestration framework (no bloated LangChain/LlamaIndex dependencies). |

## Infrastructure & Tooling

| Technology | Purpose |
|---|---|
| **JWT / Custom Auth** | Secure, stateless authentication layer. |
| **Dotenv / Pydantic Settings** | Environment variable and configuration management. |
| **Ruff / Black / MyPy** | Code formatting, linting, and type checking. |
