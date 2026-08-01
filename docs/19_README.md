# BlackSwan (FutureSelf OS)

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248)
![Groq](https://img.shields.io/badge/AI-Groq-f55036)

**Your personal AI curator and growth strategist for building your future identity.**

BlackSwan is a hyper-personalized, agentic AI platform that orchestrates multiple LLM agents to curate resources, plan your daily schedule, and dynamically evolve your identity graph.

---

## 🚀 Features
- **Multi-Agent Orchestration:** Specialized AI agents handle Identity, Growth Gaps, Curation, Planning, and Reflection.
- **Deep Reasoning Curation:** The AI explains *why* a resource is recommended based on your specific career goals.
- **Mood-Aware Scheduling:** Generates daily schedules that adapt to your energy levels.
- **Vector Memory:** Uses ChromaDB (RAG) to maintain long-term semantic memory.

## 🛠️ Architecture

BlackSwan uses a decoupled Next.js frontend and a FastAPI backend.

```text
frontend/ (Next.js 14, Tailwind, Framer Motion)
backend/ (FastAPI, Motor/MongoDB, ChromaDB, Groq)
docs/ (Extensive Hackathon Documentation)
```

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone <repo-url>
cd BlackSwan_IIITP
```

### 2. Backend Setup
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory:
```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/
JWT_SECRET=your_super_secret_key
GROQ_API_KEY=gsk_...
```

Run the backend:
```bash
uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create a `.env.local` file in the `frontend/` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Run the frontend:
```bash
npm run dev
```

## 📚 Documentation
For complete technical details, algorithms, and AI pipeline explanations, see the `/docs/` folder in this repository.
