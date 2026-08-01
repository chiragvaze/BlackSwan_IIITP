# Demo Script

## 30-Second Pitch (Elevator Pitch)
"The internet is full of great content, but navigating it is overwhelming. Meet BlackSwan. It's not a generic course platform—it's a personalized 'FutureSelf OS' powered by an orchestration of AI agents. It maps your current skills, identifies the gap to your dream career, curates specific resources, and schedules your day based on your available time and mood. It’s an intelligent mentor that evolves with you every single day."

## 2-Minute Pitch
*Hook:* "How many of us have 50 bookmarked tutorials we’ve never opened? We don't lack resources; we lack personalized direction."
*Solution:* "BlackSwan solves this using a multi-agent AI pipeline. When you onboard, our Identity Agent maps your current skills and creates a dynamic Identity Graph."
*Tech Highlight:* "Instead of a generic algorithm, our Gap Agent calculates exactly what you are missing. Our Curator Agent uses ChromaDB vector search to find resources, and Groq's lightning-fast LLM ranks them, explaining exactly *why* you need this resource *now*."
*Closing:* "Finally, the Planner Agent schedules your day. If you tell it you are tired, it adapts, giving you a 15-minute reflection rather than a 90-minute deep work session. It’s a completely autonomous, personalized operating system for your career growth."

## 5-Minute Pitch & Live Demo Flow

**1. Setup (0:00 - 1:00): The Problem**
- "Welcome to BlackSwan. We built this because traditional learning platforms treat everyone the same. We wanted a system that actually understands who you are and where you want to go."

**2. The Onboarding (1:00 - 2:00)**
- *Action:* Open the landing page and click "Get Started".
- *Action:* Quickly fill out the onboarding questionnaire (Current state: Student, Dream: AI Engineer).
- *Talking Point:* "Behind the scenes, our Identity Agent is taking these natural language inputs and constructing a structured Identity Graph in MongoDB."

**3. The Dashboard & Curation (2:00 - 3:30)**
- *Action:* Land on the Dashboard.
- *Talking Point:* "This is the FutureSelf OS. Notice the UI is fully personalized. Look at the 'Curated For You' section."
- *Action:* Click on a Recommendation Card to open the AI Modal.
- *Talking Point:* "This is where the magic happens. The AI isn't a black box. It explicitly tells us 'Why This' and 'Why Now' based on my specific Growth Gap. We achieve this using a RAG pipeline with ChromaDB and Groq."

**4. The Mood-Aware Planner (3:30 - 4:30)**
- *Action:* Scroll to the "Today's Plan" section on the right sidebar.
- *Talking Point:* "Our Planner Agent took those curated resources and built this schedule. If I had logged a reflection saying I was 'burned out' today, the AI would dynamically shrink these blocks to 15-minute low-effort tasks. It's empathetic scheduling."

**5. Architecture & Conclusion (4:30 - 5:00)**
- *Action:* Show the System Architecture Mermaid diagram from the docs.
- *Talking Point:* "We built this using Next.js, FastAPI, MongoDB, ChromaDB, and Groq. It's a true multi-agent orchestration pipeline. BlackSwan isn't just an app; it's the operating system for your future self. Thank you."
