# Deployment Guide

## Frontend — Vercel

1. Set root directory to `frontend`
2. Build command: `npm run build`
3. Output: Next.js default
4. Env:
   - `NEXT_PUBLIC_API_URL=https://<your-backend>`
   - `NEXT_PUBLIC_APP_NAME=FutureSelf OS`

## Backend — Render

1. Runtime: Python
2. Root directory: `backend`
3. Build: `pip install -r requirements.txt`
4. Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Env vars from `.env.example` (`OPENAI_API_KEY`, `MONGODB_URI`, `JWT_SECRET`, `CHROMA_DIRECTORY`, `CORS_ORIGINS`)

Use a persistent disk for `CHROMA_DIRECTORY` or an external volume.

## MongoDB

Use MongoDB Atlas and set `MONGODB_URI` accordingly.

## Docker (backend)

```bash
docker build -t futureself-backend ./backend
docker run --env-file .env -p 8000:8000 futureself-backend
```

## Security checklist

- Rotate `JWT_SECRET` in production
- Restrict `CORS_ORIGINS` to the real frontend origin
- Never commit `.env`
- Enable HTTPS at the platform edge
- Keep OpenAI keys server-side only
