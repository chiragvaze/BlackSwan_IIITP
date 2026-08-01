# BlackSwan Deployment Guide

## Overview
- **Frontend** → [Vercel](https://vercel.com) (Next.js)
- **Backend** → [Render](https://render.com) (FastAPI + Python)
- **Database** → MongoDB Atlas (existing)
- **Vector DB** → ChromaDB (persisted on Render disk)

---

## Step 1 — Deploy Backend to Render

### 1a. Create Render account → New Web Service

1. Go to https://render.com → **New** → **Web Service**
2. Connect your GitHub repo: `BlackSwan_IIITP`
3. Set **Root Directory**: `backend`
4. Set **Runtime**: `Python 3`
5. Set **Build Command**: `pip install -r requirements.txt`
6. Set **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
7. Set **Region**: Singapore (or closest to your users)
8. **Plan**: Free

### 1b. Add Environment Variables in Render Dashboard

Go to your service → **Environment** tab → Add these:

| Key | Value |
|-----|-------|
| `LLM_PROVIDER` | `groq` |
| `LLM_API_KEY` | `gsk_j4KW77nzkWU06krsoJfm...` *(your Groq key)* |
| `LLM_MODEL` | `llama-3.3-70b-versatile` |
| `LLM_BASE_URL` | `https://api.groq.com/openai/v1` |
| `MONGODB_URI` | `mongodb+srv://ccchiragvaze_db_user:...` *(your Atlas URI)* |
| `MONGODB_DB_NAME` | `blackswan_db` |
| `JWT_SECRET` | *(paste a 64-char random string)* |
| `JWT_ALGORITHM` | `HS256` |
| `JWT_ACCESS_EXPIRE_MINUTES` | `30` |
| `JWT_REFRESH_EXPIRE_DAYS` | `7` |
| `CHROMA_DIRECTORY` | `./data/chroma` |
| `CORS_ORIGINS` | `https://your-app.vercel.app,http://localhost:3000` |
| `ENVIRONMENT` | `production` |
| `LOG_LEVEL` | `INFO` |

> **After Step 2**, come back and update `CORS_ORIGINS` with your actual Vercel URL.

### 1c. Note Your Render URL
After deploying, Render gives you a URL like: `https://blackswan-backend.onrender.com`

---

## Step 2 — Deploy Frontend to Vercel

### 2a. Create Vercel account → New Project

1. Go to https://vercel.com → **Add New Project**
2. Import your GitHub repo: `BlackSwan_IIITP`
3. Set **Framework Preset**: `Next.js`
4. Set **Root Directory**: `frontend`
5. Click **Deploy**

### 2b. Add Environment Variables in Vercel Dashboard

Go to your project → **Settings** → **Environment Variables**:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_API_URL` | `https://blackswan-backend.onrender.com` |
| `NEXT_PUBLIC_APP_NAME` | `BlackSwan` |

> Set these for **Production**, **Preview**, and **Development** environments.

### 2c. Redeploy
After adding env vars, go to **Deployments** → click the latest → **Redeploy**.

---

## Step 3 — Update CORS on Render

Go back to Render → your backend service → **Environment**:

Update `CORS_ORIGINS`:
```
https://your-app.vercel.app,https://your-app-preview.vercel.app,http://localhost:3000
```

Click **Save Changes** — Render will auto-redeploy.

---

## Step 4 — Verify Deployment

Test your backend health endpoint:
```bash
curl https://blackswan-backend.onrender.com/health
# Expected: {"status":"ok","service":"futureself-os"}
```

Test readiness:
```bash
curl https://blackswan-backend.onrender.com/ready
# Expected: {"status":"ready","mongodb":true,"chromadb":true}
```

Open your Vercel URL → try registering and logging in.

---

## Important Notes

### Free Tier Limitations
- **Render Free**: Spins down after 15 min of inactivity → first request takes ~30s to wake up
- **Vercel Free**: 100GB bandwidth/month, unlimited personal projects

### ChromaDB on Render Free
The free Render plan does NOT have persistent disk. ChromaDB data resets on redeploy.

**To fix this**: 
- Upgrade to Render Starter ($7/mo) and add a Disk
- OR use [Chroma Cloud](https://www.trychroma.com/) instead
- OR migrate to Pinecone/Weaviate for production vector storage

### Environment Variables Security
Never commit secrets to git. The `.gitignore` already excludes:
- `backend/.env`
- `frontend/.env.local`

Use Render and Vercel dashboards to manage secrets.

---

## Local Development (Quick Start)

```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend  
cd frontend
npm install
npm run dev
```

Make sure `frontend/.env.local` has:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=BlackSwan
```
