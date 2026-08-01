# BlackSwan Live Discovery Engine

## Overview
While the Curator Agent retrieves high-quality static resources (like textbooks, seminal papers, or structured courses) from our internal Vector DB, the **Live Discovery Engine** breaks out of the walled garden to scour the live internet for fleeting, high-impact opportunities (Black Swans).

The Discovery Engine powers the "🔥 Black Swan Opportunities" dashboard component.

## Architecture

The Discovery Engine operates as a separate pipeline node (`opportunity_node`) running asynchronously via LangGraph. 

1. **Multi-Threaded Providers:** It simultaneously queries multiple external APIs (GitHub, Google Books, NewsAPI) to find raw, uncurated data based on the user's `highest_priority_skill` from the Growth Gap.
2. **Rate Limit Protection:** It utilizes MongoDB to cache responses to ensure we don't hit external API rate limits during heavy usage.
3. **LLM Ranking Engine:** A dedicated LLM prompt (`ranking.py`) evaluates the raw JSON dump against the user's `FutureIdentity` and `GrowthGap`. 

## The LLM Ranking Criteria

The LLM is instructed to score and filter opportunities based on three dimensions:
- **Relevance:** Does this directly address the user's immediate growth gap?
- **Urgency (Why Now?):** Is there a deadline or a timely reason to act on this immediately?
- **Novelty (Confidence/Novelty Score):** Is this a rare, high-impact opportunity (e.g., a lesser-known hackathon, a "good first issue" on a trending open-source repo) rather than a generic tutorial?

## Provider Implementations

- **GitHub Provider:** Searches `/search/repositories` and `/search/issues` to find open-source projects the user can contribute to.
- **Newsdata.io Provider:** Fetches the latest articles, tech news, or startup opportunities.
- **Google Books Provider:** Fetches highly relevant, recently published volumes.

## Data Flow
```mermaid
graph TD
    A[Growth Gap / Identity] --> B(Discovery Service)
    B -->|Async Fetch| C[GitHub API]
    B -->|Async Fetch| D[NewsAPI]
    B -->|Async Fetch| E[Google Books]
    C --> F(Raw JSON)
    D --> F(Raw JSON)
    E --> F(Raw JSON)
    F --> G[LLM Ranking Engine]
    G -->|Novelty & Confidence Scoring| H[MongoDB Cache]
    H --> I[Dashboard UI]
```

## Future Extensibility
The `DiscoveryProvider` base class makes it trivial to add new scrapers (e.g., a Reddit scraper for communities, a Devpost scraper for hackathons, or a LinkedIn jobs scraper).
