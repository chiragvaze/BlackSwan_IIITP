# BlackSwan – Product Requirement Document (PRD)

**Project Name:** BlackSwan – Agentic AI Curator
**Hackathon:** Hack Better Than Me (HBTM) 2026 – IIIT Pune
**Version:** 1.0 (Hackathon MVP)
**Prepared By:** Team BlackSwan

---

# 1. Executive Summary

BlackSwan is an AI-powered personal curator that understands a user's aspirations, interests, habits, skills, learning style, and evolving identity to deliver highly personalized recommendations. Unlike traditional recommendation systems that rely mainly on previous interactions, BlackSwan continuously learns from user behavior and proactively discovers opportunities that users may never have searched for themselves.

The platform combines Identity Graphs, Long-Term Memory, Semantic Search, Multi-Agent AI, and Reasoning to recommend books, research papers, courses, podcasts, GitHub repositories, internships, hackathons, communities, scholarships, events, and career opportunities.

The vision is to help users discover their next "Black Swan" opportunity—unexpected but highly impactful discoveries that accelerate personal and professional growth.

---

# 2. Problem Statement

Today's recommendation platforms are siloed and reactive. YouTube recommends videos, LinkedIn recommends jobs, Spotify recommends music, and GitHub suggests repositories independently. None of these systems truly understand the user's complete identity.

As a result:

* Recommendations are repetitive and filter-bubble driven.
* Users miss valuable opportunities outside their existing interests.
* There is no unified understanding of a person's goals, skills, or aspirations.
* Users spend significant time searching across multiple platforms.

There is a need for an intelligent system that understands users holistically and continuously curates opportunities across multiple domains.

---

# 3. Vision Statement

To build an AI Curator that deeply understands each user's evolving identity and proactively discovers meaningful opportunities that maximize learning, career growth, and personal development.

---

# 4. Mission

Enable every learner, developer, researcher, and professional to discover unexpected yet valuable opportunities through intelligent AI-driven curation.

---

# 5. Goals

## Primary Goals

* Build a personalized AI curator.
* Create a dynamic Identity Graph.
* Deliver cross-platform recommendations.
* Discover opportunities proactively.
* Learn continuously from user feedback.
* Provide explainable AI recommendations.

## Secondary Goals

* Increase user engagement.
* Encourage continuous learning.
* Promote career development.
* Reduce information overload.
* Improve recommendation diversity.

---

# 6. Target Users

### Students

* Learn new skills
* Find internships
* Participate in hackathons
* Build projects
* Discover research opportunities

### Software Developers

* Open-source projects
* GitHub repositories
* Developer communities
* Technical blogs
* Conferences

### Researchers

* Research papers
* Journals
* Academic events
* Collaborators
* Grants

### Professionals

* Upskilling courses
* Industry news
* Career opportunities
* Networking events
* Certifications

### Lifelong Learners

* Books
* Podcasts
* Videos
* Learning paths
* Communities

---

# 7. User Personas

## Persona 1 – Engineering Student

Goals:

* Crack internships
* Build projects
* Learn AI

Pain Points:

* Too many resources
* Doesn't know where to start
* Misses deadlines

Expected Outcome:

A personalized roadmap with curated resources and opportunities.

---

## Persona 2 – Working Professional

Goals:

* Career growth
* Upskill
* Network

Pain Points:

* Limited time
* Information overload

Expected Outcome:

Relevant recommendations with clear reasoning.

---

# 8. Product Scope

## Included in MVP

* User Authentication
* AI Onboarding
* Identity Graph
* Long-Term Memory
* Personalized Dashboard
* Recommendation Feed
* Opportunity Discovery
* Reflection Journal
* Bookmarking
* AI Reasoning
* Feedback System

## Future Scope

* Mobile App
* Voice Assistant
* Browser Extension
* Calendar Integration
* Email Integration
* Slack/Discord Integration
* Team Recommendations
* AI Mentor

---

# 9. Functional Requirements

## User Authentication

Users can register and log in securely.

Features:

* Sign Up
* Login
* Forgot Password
* Google Authentication
* Profile Management

---

## AI Onboarding

The onboarding process gathers detailed information to initialize the user's Identity Graph.

Information collected:

* Career Goals
* Interests
* Skills
* Learning Style
* Favorite Topics
* Current Projects
* Preferred Content Formats
* Available Learning Time

---

## Identity Graph

The system maintains a dynamic graph representing the user's identity.

Stores:

* Goals
* Skills
* Interests
* Habits
* Achievements
* Career Preferences
* Communities
* Reading History
* Watch History
* Bookmarks

---

## Personalized Recommendations

The system recommends:

* Books
* Articles
* Podcasts
* YouTube Videos
* Courses
* GitHub Repositories
* Open Source Projects
* Hackathons
* Competitions
* Research Papers
* Conferences
* Communities
* Meetups
* Scholarships
* Internships
* Jobs

Each recommendation includes:

* Why it matches
* Confidence Score
* Novelty Score
* Difficulty
* Estimated Time
* Expected Impact
* AI Explanation

---

## Opportunity Discovery

The system continuously searches for:

* New Hackathons
* Open Source Programs
* Startup Competitions
* Fellowships
* Grants
* Scholarships
* Developer Events

---

## Reflection Journal

Users can record:

* Daily Progress
* Wins
* Challenges
* Mood
* Learning Notes

The AI analyzes reflections to update recommendations.

---

## Bookmark Manager

Users can save:

* Articles
* Books
* Courses
* Projects
* Events

Bookmarks influence future recommendations.

---

## Feedback System

Users can:

* Like Recommendations
* Dislike Recommendations
* Mark as Completed
* Hide Content
* Rate Relevance

The system learns from this feedback.

---

# 10. Non-Functional Requirements

### Performance

* API response under 2 seconds
* Fast semantic search
* Responsive UI

### Security

* JWT Authentication
* HTTPS
* Encrypted API Keys
* Secure Password Storage

### Scalability

* Modular AI Agents
* Independent Services
* Cloud Deployment
* Async Processing

### Availability

* 99% uptime target
* Graceful error handling

### Accessibility

* Keyboard navigation
* Responsive design
* High-contrast UI
* Screen-reader friendly

---

# 11. AI Features

## Identity Graph

Represents the user's evolving identity using interconnected nodes and relationships.

## Long-Term Memory

Stores important interactions and preferences to improve personalization over time.

## Semantic Search

Uses embeddings to retrieve contextually relevant resources instead of relying on keyword matching.

## Multi-Agent System

Specialized AI agents collaborate to analyze user data, discover resources, and generate recommendations.

## Reasoning Engine

Evaluates, ranks, and explains recommendations before presenting them.

---

# 12. User Journey

1. User signs up.
2. Completes AI onboarding.
3. Identity Graph is created.
4. Initial recommendations are generated.
5. User interacts with content.
6. Feedback updates the Identity Graph.
7. Memory is refined.
8. Future recommendations become increasingly personalized.

---

# 13. Success Metrics (KPIs)

### User Metrics

* Daily Active Users (DAU)
* Weekly Active Users (WAU)
* Session Duration
* Returning Users

### Recommendation Metrics

* Recommendation Click-Through Rate
* Save Rate
* Completion Rate
* Feedback Accuracy
* Diversity Score

### AI Metrics

* Recommendation Confidence
* User Satisfaction Score
* Identity Graph Completeness
* Memory Accuracy

---

# 14. Tech Stack

## Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Framer Motion

## Backend

* FastAPI
* Python
* Pydantic

## Database

* Supabase (PostgreSQL)

## Vector Database

* Pinecone / ChromaDB

## AI Models

* OpenAI GPT
* Gemini
* Groq
* Cohere Embeddings

## External APIs

* GitHub
* YouTube
* arXiv
* Reddit
* Dev.to
* Product Hunt
* Event Platforms

---

# 15. Risks & Challenges

| Risk                         | Impact | Mitigation                               |
| ---------------------------- | ------ | ---------------------------------------- |
| Cold-start user profiles     | Medium | Detailed AI onboarding                   |
| API rate limits              | Medium | Caching and batching                     |
| Hallucinated recommendations | High   | Reasoning validation and trusted sources |
| Privacy concerns             | High   | Secure storage and user consent          |
| Information overload         | Medium | Recommendation ranking and filtering     |

---

# 16. Future Roadmap

## Phase 1 – Hackathon MVP

* User onboarding
* Identity Graph
* AI recommendations
* Dashboard
* Feedback loop

## Phase 2

* Browser Extension
* Calendar Integration
* Email Summaries
* AI Mentor
* Mobile App

## Phase 3

* Multi-user Collaboration
* Team Discovery
* Organization Dashboards
* Enterprise Version

---

# 17. Competitive Advantage

| Traditional Platforms             | BlackSwan                       |
| --------------------------------- | ------------------------------- |
| Platform-specific recommendations | Cross-platform recommendations  |
| Based mainly on past activity     | Based on evolving identity      |
| Passive content suggestions       | Proactive opportunity discovery |
| Limited explainability            | Transparent AI reasoning        |
| Static profiles                   | Dynamic Identity Graph          |
| Single recommendation engine      | Multi-Agent AI architecture     |

---

# 18. Expected Impact

BlackSwan empowers users to discover meaningful opportunities beyond their existing interests. By combining identity understanding, long-term memory, semantic search, and explainable AI, the platform helps users learn faster, build stronger careers, and uncover hidden opportunities they might never have found through traditional recommendation systems.

---

# 19. Conclusion

BlackSwan is more than a recommendation engine—it is an intelligent companion that evolves alongside the user. Through its dynamic Identity Graph, multi-agent architecture, and continuous learning capabilities, it transforms fragmented information into personalized, actionable opportunities. The platform demonstrates how Agentic AI can move beyond reactive recommendations to become a trusted curator of knowledge, growth, and lifelong learning, making it a compelling solution for the Hack Better Than Me 2026 challenge.
