# Security

BlackSwan employs standard modern security practices to protect user identity profiles, personal reflections, and system integrity.

## Authentication
- **Mechanism:** JWT (JSON Web Tokens) based stateless authentication.
- **Flow:** User logs in with email/password -> Backend issues a signed JWT -> Frontend stores it in secure state and attaches it as a Bearer token in the `Authorization` header for all protected API calls.

## Password Protection
- **Hashing:** Passwords are never stored in plaintext. The backend uses the `passlib` library with the `bcrypt` algorithm for robust, salted password hashing.

## Environment Variables & Secrets
- **Configuration:** All sensitive keys (MongoDB URI, Groq API Key, JWT Secret Key) are loaded via `dotenv` and `pydantic-settings`.
- **Exclusion:** `.env` is strictly excluded from version control via `.gitignore`.
- **Deployment:** Secrets will be managed via secure environment variables in production (e.g., Vercel / Render / AWS Secrets Manager).

## Database Security
- **MongoDB Atlas:** Connections are secured via TLS/SSL.
- **Access Control:** The database requires username/password authentication. Production instances will utilize IP whitelisting to restrict access solely to the backend application servers.

## Input Validation
- **Pydantic:** All incoming REST API payloads are strictly validated using Pydantic models. Malformed payloads are rejected with 422 Unprocessable Entity, preventing injection attacks.

## Future Improvements
- **Rate Limiting:** Implement Redis-based rate limiting on the `/api/chat` and LLM orchestrator endpoints to prevent API abuse and control Groq API costs.
- **CSRF Protection:** Implement Anti-CSRF tokens if session cookies are introduced.
- **OAuth Integration:** Add Google/GitHub OAuth for safer, passwordless onboarding.
