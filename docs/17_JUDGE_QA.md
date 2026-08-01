# Judge Q&A

Anticipated technical and product questions from hackathon judges, along with our engineering responses.

**Q1: Why did you choose Groq instead of OpenAI?**
**A:** User experience. BlackSwan is an autonomous agent pipeline, meaning one user action might trigger 2-3 LLM calls sequentially (e.g., Gap Agent -> Curator Agent -> Planner Agent). If we used standard OpenAI endpoints (at ~1-2 seconds per call), the UI would hang for 6 seconds. Groq’s LPU hardware generates tokens at 300-800 tps, bringing total pipeline latency down to ~2 seconds.

**Q2: How is this different from just asking ChatGPT to "give me a learning schedule"?**
**A:** ChatGPT provides static, one-shot answers that you have to manually prompt every day. BlackSwan is an autonomous OS. It persists your Identity Graph, automatically retrieves relevant resources via a Vector Database (RAG), monitors your actual habit completion via MongoDB, and adapts its daily schedule based on your self-reported mood without you having to write a single prompt.

**Q3: How is personalization actually implemented in the code?**
**A:** Personalization is mathematical. We calculate a "Growth Gap" by comparing the user's current skills against their dream career. We then embed this gap into a vector using `SentenceTransformers`. We query `ChromaDB` for resources that are mathematically closest to this gap vector. Furthermore, the Curator Agent's system prompt is injected with the user's `feedback_history` (e.g., resources they previously rejected), creating a continuous feedback loop.

**Q4: Why use a Vector Database (ChromaDB) instead of standard SQL searches?**
**A:** Because human learning paths are semantic, not keyword-based. If a user needs to learn "Frontend State Management", a SQL search requires exact keyword matches. A vector database understands that an article titled "Mastering Redux Toolkit" is highly relevant, even if the exact keywords don't match.

**Q5: What happens if the AI generates malformed JSON?**
**A:** We use the `pydantic` library to enforce strict schemas. Our `acomplete_json` utility forces the LLM into JSON-mode. If parsing fails, the system catches the exception and falls back to deterministic, mathematically derived heuristics (e.g., `_fallback_rank` or `_heuristic_plan`) to ensure the user always sees a beautiful UI, rather than a crash screen.

**Q6: How does the system handle "hallucinations"?**
**A:** We heavily mitigate hallucinations by grounding the LLM in retrieved context (RAG). The Curator Agent is not allowed to invent resources; it must select from the structured candidates retrieved from ChromaDB.

**Q7: How is the "Growth Score" calculated?**
**A:** It is not an arbitrary AI number. It is a deterministic calculation combining: Habit consistency (35%), General consistency (25%), Learning progress via resource completion (20%), Reflection logging (10%), and Goal completion (10%).

**Q8: Why not fine-tune a model instead of using prompt engineering?**
**A:** Fine-tuning teaches an LLM a specific *style* or *format*, but it does not give the LLM memory of a specific user. For BlackSwan, we need the AI to know the user's *current* state (which changes daily). Dynamic prompt injection (RAG) is the only way to provide real-time, user-specific state to an LLM.

**Q9: Where is the Long-Term Memory stored?**
**A:** High-level state (goals, explicit feedback) is stored in MongoDB. Semantic concepts (past journal reflections, consumed resources) are embedded as vectors and stored in ChromaDB.

**Q10: What makes this architecture "Agentic"?**
**A:** Instead of a single monolithic script, the system delegates tasks to specialized personas. The Identity Agent doesn't know about scheduling; it only knows about parsing profiles. The Planner Agent doesn't search for resources; it takes the output of the Curator Agent and applies scheduling logic. This separation of concerns is the core definition of an agentic architecture.
