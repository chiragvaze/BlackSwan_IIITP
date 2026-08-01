# ACTION REQUIRED — Hackathon Setup

Welcome to the **BlackSwan** project. To get this running on your local machine or prepare for a demo, follow these critical actions.

---

## Action 1 — Configure Environment Variables

**Status:** ⚠️ Required

### What
You need to set up your `.env` files for both the frontend and backend.

### Exact Steps
1. Copy the example file in the root directory:
   ```bash
   cp .env.example .env
   cp .env.example frontend/.env.local
   ```
2. Open `.env` and set your Groq API key:
   - `LLM_PROVIDER=groq`
   - `LLM_API_KEY=gsk_your-api-key`
3. Set your MongoDB Atlas connection string:
   - `MONGODB_URI=mongodb+srv://...`

---

## Action 2 — Start the Database (MongoDB)

**Status:** ⚠️ Required

### What
BlackSwan requires a running instance of MongoDB to store the Identity Graph, logs, and generated plans.

### Exact Steps
If using Docker locally:
```bash
docker compose up -d
```
*If using MongoDB Atlas, simply ensure the URI in your `.env` is correct.*

---

## Action 3 — Start the Backend Server

**Status:** ⚠️ Required

### What
The FastAPI backend runs the LangGraph agents and connects to ChromaDB and MongoDB.

### Exact Steps
```bash
cd backend
python -m venv .venv
# Activate venv (Windows: .venv\Scripts\activate | Mac/Linux: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
**Expected Result**: You should see `Application startup complete` and `resources_seeded count=46` in the terminal.

---

## Action 4 — Start the Frontend Server

**Status:** ⚠️ Required

### What
The Next.js frontend powers the AI OS Dashboard.

### Exact Steps
```bash
cd frontend
npm install
npm run dev
```
**Expected Result**: The app is accessible at `http://localhost:3000`.

---

## Action 5 — Enter Presentation Mode

**Status:** Recommended for Demo

### What
When showing the app to judges, you want to remove sidebars and distractions.

### Exact Steps
1. Log in to the application.
2. Navigate to the Dashboard.
3. Press `Ctrl + Shift + P` on your keyboard.
4. The dashboard will instantly scale up and fade out the sidebars. Press it again to exit.
