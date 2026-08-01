# Environment Variables

## Backend (`backend/.env`)

| Variable | Description | Required | Example |
|---|---|:---:|---|
| `MONGO_URI` | Connection string for MongoDB Atlas. Stores all user state, profiles, and logs. | Yes | `mongodb+srv://user:pass@cluster.mongodb.net/` |
| `JWT_SECRET` | Secret key used to sign and verify JSON Web Tokens for authentication. | Yes | `super_secret_key_123` |
| `GROQ_API_KEY` | API key for Groq to access Llama 3 models at ultra-low latency. | Yes | `gsk_xyz123...` |
| `CHROMA_PERSIST_DIR` | Local directory path to persist the ChromaDB vector database. | No | `./chroma_data` |

## Frontend (`frontend/.env.local`)

| Variable | Description | Required | Example |
|---|---|:---:|---|
| `NEXT_PUBLIC_API_URL` | The base URL of the FastAPI backend for client-side Axios requests. | Yes | `http://localhost:8000/api/v1` |
