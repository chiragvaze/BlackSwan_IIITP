# BlackSwan Demo Guide

This document outlines the "Golden Path" for demoing BlackSwan to hackathon judges.

## Prerequisites
1. Ensure Docker (MongoDB) is running.
2. Ensure the backend `uvicorn` server is running.
3. Ensure the frontend Next.js server is running.
4. Have your browser open to `http://localhost:3000`.

## The Story Arc

Start by presenting the problem: "We consume endless content, but it doesn't translate to real growth because it's untracked, uncurated, and lacks action."

Then introduce BlackSwan: "BlackSwan is a Live AI Curator. It doesn't just recommend generic tutorials; it actively discovers real-world opportunities based on your personal growth trajectory."

### 1. The Dashboard (Presentation Mode)
- **Action:** Press `Ctrl + Shift + P` on the dashboard.
- **Narrative:** "This removes all navigation clutter so we can focus. Notice the dashboard isn't static. It's fully dynamic based on my 'Identity Graph'."
- **Highlight:** Point out the "Your Evolving Identity" section and the Growth Score ring.

### 2. Meet Your Future Self
- **Action:** Click the "Meet Future Self" button.
- **Narrative:** "Because BlackSwan tracks my daily habits and consistency, the AI predicts my actual career trajectory over 1, 3, 6, and 12 months. It knows if I'm slacking."

### 3. Agent Transparency
- **Action:** Point to the "Agent Activity" panel on the right sidebar.
- **Narrative:** "Instead of one massive, slow AI prompt, BlackSwan uses a swarm of specialized LangGraph agents. Here you can see exactly when they run, making the AI's thought process completely transparent."

### 4. Live Discovery Engine
- **Action:** Scroll to the "🔥 Black Swan Opportunities" row.
- **Narrative:** "This is the core innovation. While other apps use a static database, BlackSwan is scraping the live internet right now—GitHub issues, News APIs, Google Books—finding opportunities specifically tailored to my skill gaps."
- **Action:** Click on one of the Opportunity cards to open the Modal.
- **Highlight:** Point out the "Why This?" and "Why Now?" AI reasoning, as well as the dynamic Novelty Score, Deadline, and Location.

### 5. Fallback & Stability
- **Narrative:** "We designed this for enterprise reliability. If an external API like GitHub goes down, the system gracefully degrades to cached opportunities. It never crashes."

### 6. Achievements
- **Action:** Scroll down to the "Unlocked Achievements" section.
- **Narrative:** "Finally, gamification keeps users engaged. Badges unlock automatically as the AI validates my consistency and learning progress."
