# Dependencies

A breakdown of the core dependencies used in BlackSwan and why they were chosen.

## Backend Dependencies (`requirements.txt`)

| Package | Purpose | Why Chosen |
|---|---|---|
| `fastapi` | Web framework. | Async support, incredibly fast, automatic OpenAPI docs. |
| `uvicorn` | ASGI server. | The standard server for running FastAPI apps. |
| `motor` | MongoDB driver. | Provides an async interface to MongoDB, preventing IO blocking. |
| `pydantic` | Data validation. | Enforces strict types on both REST payloads and LLM JSON outputs. |
| `pydantic-settings` | Config management. | Strongly typed environment variable loading. |
| `groq` | LLM API Client. | Official SDK for connecting to the Groq LPU inference engine. |
| `chromadb` | Vector Database. | Easy to run locally for hackathons without cloud provisioning. |
| `sentence-transformers` | Embeddings. | Generates vectors locally for ChromaDB, saving API costs. |
| `pyjwt` | Auth tokens. | Standard library for signing and verifying JSON Web Tokens. |
| `passlib[bcrypt]` | Password hashing. | Secure hashing algorithm resistant to brute-force attacks. |

## Frontend Dependencies (`package.json`)

| Package | Purpose | Why Chosen |
|---|---|---|
| `next` | React framework. | App Router provides built-in routing and Server Side Rendering. |
| `react`, `react-dom` | UI Library. | Industry standard component architecture. |
| `tailwindcss` | Styling. | Rapid development without writing separate CSS files. |
| `framer-motion` | Animations. | Smooth page transitions and modal overlays (used in Recommendation Modal). |
| `zustand` | State management. | Much lighter and less boilerplate than Redux for managing the `AuthStore`. |
| `axios` | HTTP client. | Easier interceptors for injecting JWT Bearer tokens than native `fetch`. |
| `lucide-react` | Icons. | Clean, scalable vector icons. |
| `clsx`, `tailwind-merge` | Utility functions. | Essential for dynamically merging Tailwind classes safely. |
