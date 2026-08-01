# Action Required

No immediate external manual actions are required to run the core features of the application, provided the `.env` variables are correctly set.

## API Keys Needed for Full Functionality:
1. **Groq API Key**: Required for the LLM agents. Get it at [console.groq.com](https://console.groq.com).
2. **MongoDB Atlas URI**: Required for state persistence. Create a free cluster at [mongodb.com](https://mongodb.com).

## To-Do for Production Deployment:
- Configure CORS origins in `backend/main.py` to only accept traffic from the deployed Vercel domain.
- Migrate local in-memory ChromaDB to a managed cloud instance.
