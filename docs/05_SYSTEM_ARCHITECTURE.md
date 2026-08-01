# System Architecture

BlackSwan follows a decoupled, service-oriented architecture. The Next.js frontend communicates with the FastAPI backend via REST, while the backend orchestrates a complex graph of specialized AI agents.

## High-Level Architecture

```mermaid
graph TD
    Client[Next.js Frontend] <-->|REST API| API[FastAPI Routing Layer]
    API <--> Auth[Auth Service / JWT]
    API <--> Pipeline[Pipeline & Orchestrator Service]
    
    subgraph AI Orchestration Layer
        Pipeline --> Identity[Identity Agent]
        Pipeline --> Gap[Growth Gap Agent]
        Pipeline --> Opportunity[Opportunity Agent / Discovery Engine]
        Pipeline --> Curator[Curator Agent]
        Pipeline --> Planner[Planner Agent]
        Pipeline --> Reflection[Reflection Agent]
    end
    
    subgraph Data & Memory Layer
        Pipeline <--> STM[Short-Term Memory / Redis concept]
        Pipeline <--> Mongo[(MongoDB - State)]
        Curator <--> Chroma[(ChromaDB - Vectors)]
        Reflection <--> Chroma
    end
    
    subgraph LLM Provider Layer
        Identity --> Groq[Groq API via HTTP]
        Gap --> Groq
        Opportunity --> Groq
        Curator --> Groq
        Planner --> Groq
        Reflection --> Groq
    end
```

## Architectural Components

### 1. Frontend Architecture
Built on Next.js 14 App Router, utilizing React Server Components where possible, and Client Components for highly interactive elements (like the Dashboard and Recommendation Modal). State is managed locally via React hooks and globally via Zustand.

### 2. Backend Architecture
A modular FastAPI application. The `routes` layer handles HTTP concerns, delegating business logic to the `services` layer (like `PipelineService` and `OrchestratorService`). 

### 3. Database Architecture
- **MongoDB** acts as the definitive source of truth for user state, profiles, daily plans, and interaction history.
- **ChromaDB** acts as the Long-Term Memory (LTM). It stores embeddings of recommended resources and past reflections, allowing the Curator Agent to perform semantic similarity searches (RAG) to find the most relevant content.

### 4. AI Orchestration Layer
Instead of a single massive prompt, intelligence is divided into highly specialized, isolated agents:
- **Identity Agent:** Analyzes onboarding data to build the initial profile.
- **Gap Agent:** Compares current skills against dream career requirements to define the "Growth Gap."
- **Opportunity Agent (Discovery Engine):** Searches live external APIs (GitHub, Google Books, NewsAPI) and uses an LLM to rank real-world opportunities based on relevance, novelty, and urgency.
- **Curator Agent:** Retrieves candidates from ChromaDB and ranks them using the LLM based on the Growth Gap.
- **Planner Agent:** Takes curated items and the user's available time/mood to construct a schedule.
- **Reflection Agent:** Analyzes end-of-day input to extract insights and update mood.

### 5. LLM Provider Layer
The system uses a custom, provider-agnostic wrapper (`services.llm`). It currently defaults to Groq for extremely low-latency inference, utilizing `pydantic` schemas to enforce strict JSON structured outputs from the LLM. This prevents parsing errors and ensures reliable frontend rendering.
