# Future Scope

We have identified numerous areas for future enhancement to transition BlackSwan from a hackathon prototype to a massive consumer application.

## High Priority

1. **OAuth Integration:** Add Google and GitHub login for seamless onboarding.
2. **Automated Resource Ingestion:** Build a web scraper pipeline to automatically ingest top HackerNews, Medium, and YouTube content into the ChromaDB vector store daily.
3. **Context Window Summarization Agent:** Build an agent specifically to summarize the `feedback_history` array to prevent token limits from being reached as users interact with the app for months.
4. **Streaming LLM Responses (SSE):** Stream the reasoning of the AI to the UI to improve perceived latency.
5. **Email / Push Notifications:** Send the user their daily plan every morning at 8:00 AM.

## Medium Priority

6. **GitHub Integration:** Automatically fetch a user's commits and PRs to validate if they actually practiced the coding skills they claimed to learn.
7. **Mobile Application:** Port the Next.js web application to React Native for iOS/Android native experiences.
8. **Community Mentorship Matching:** Use the Identity Graph vector embeddings to find users with similar growth gaps and connect them.
9. **Dark/Light Mode Toggle:** (Currently dark mode only).
10. **Calendar Integration:** Sync the AI's Daily Plan directly with Google Calendar or Apple Calendar.
11. **Gamification Economy:** Introduce points and badges based on the Growth Score to unlock premium AI models.

## Low Priority

12. **Voice Interface:** Allow users to dictate their daily reflections via audio.
13. **Browser Extension:** A Chrome extension allowing users to highlight text and click "Add to BlackSwan Brain" for immediate vector storage.
14. **Custom LLM Fine-tuning:** Fine-tune an open-source model (like Llama 3 8B) purely on productivity and coaching data to run locally and save inference costs.
15. **Localization:** Support multiple languages for the AI agents (Spanish, Hindi, Mandarin).
