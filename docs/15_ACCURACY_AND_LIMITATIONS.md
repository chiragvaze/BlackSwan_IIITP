# Accuracy and Limitations

In the spirit of engineering honesty, below are the current estimates for AI accuracy and the known limitations of the BlackSwan system.

## Estimated Accuracy

*Note: These are engineering estimates based on manual testing and prompt refinement, not formal benchmark statistics.*

- **Recommendation Relevance (Curator): 85%**
  - *Reasoning:* RAG combined with the `Growth Gap` logic makes recommendations highly relevant. However, the system is limited by the quality and size of the initial vector database seed.
- **Scheduling Accuracy (Planner): 95%**
  - *Reasoning:* The prompt strictly enforces time-of-day blocks (Morning, Afternoon, Evening) and mathematical constraints. The LLM rarely fails basic arithmetic when guided by few-shot examples.
- **Identity Extraction (Identity Agent): 90%**
  - *Reasoning:* Parsing explicit user answers into JSON is a strong suit of Llama 3 70B.
- **Personalization Quality: 80%**
  - *Reasoning:* The feedback loop works well, but long-term identity drift (understanding how a user changes over months) requires a much larger dataset to accurately test.
- **Growth Score Mathematical Accuracy: 100%**
  - *Reasoning:* This is a deterministic mathematical formula, not an LLM hallucination.

## Known Limitations

1. **Hallucinated URLs:** While the Curator Agent relies on RAG, LLMs have a tendency to fabricate URLs for "perfect" sounding resources if a direct match isn't found in the context window.
2. **Context Window Limits:** Currently, passing the entire user feedback history into the prompt works. However, for a user with 500+ interactions, this will exceed context windows or inflate token costs. Summarization agents will be needed.
3. **Cold Start Problem:** New users with sparse Identity Graphs receive slightly generic recommendations until they provide enough interaction feedback for the AI to specialize.
4. **Local Vector Storage:** ChromaDB is currently running locally. For a production deployment, this needs to be migrated to a managed vector database (e.g., Pinecone, Weaviate, or Chroma Cloud).
