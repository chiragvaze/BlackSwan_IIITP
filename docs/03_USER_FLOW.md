# User Flow

The complete user journey in BlackSwan is designed to be highly personalized and continuously adaptive. 

```mermaid
graph TD
    A[Landing Page] --> B[Sign Up / Auth]
    B --> C[Onboarding Questionnaire]
    C --> D[Identity Analysis Agent]
    D --> E[Initial Identity Graph Creation]
    E --> F[Dashboard Dashboard]
    
    F --> G{User Interaction}
    
    G -->|Views Recommendations| H[Curator Agent]
    H --> I[Recommendation Modal]
    I -->|Accept/Reject/Bookmark| J[Feedback Loop]
    J --> K[Update User Profile & Memory]
    
    G -->|Checks Schedule| L[Planner Agent]
    L --> M[Time-of-Day Blocks Created]
    M --> N[Task Execution]
    N -->|Complete Task| J
    
    G -->|End of Day| O[Reflection Agent]
    O --> P[Capture Mood & Insights]
    P --> K
    
    K --> Q[Growth Gap Agent]
    Q --> R[Updated Identity Graph]
    R --> F
```

## Step-by-Step Journey

1. **Landing & Onboarding**: The user signs up and answers a brief set of dynamic questions regarding their current profession, dream career, available time, and learning style.
2. **Identity Initialization**: The system creates an initial Identity Graph, storing structured data about the user in MongoDB and vector embeddings in ChromaDB.
3. **The Dashboard**: The user arrives at their centralized "FutureSelf OS" dashboard. They see a personalized greeting, their dynamic Growth Score, current streak, and a breakdown of their evolving identity.
4. **Curation & Discovery**: The Curator Agent displays recommended resources. When the user clicks a card, a modal explains exactly *why* this resource bridges their specific skill gap.
5. **Daily Planning**: Based on the user's available time (e.g., 60 minutes) and current mood, the Planner Agent generates a schedule (Morning, Afternoon, Evening) prioritizing deep work or light reflection.
6. **Action & Feedback**: As the user completes resources, bookmarks items, or ignores recommendations, the system records this explicit feedback.
7. **Reflection**: At the end of the day, the user submits a brief reflection. The Reflection Agent extracts insights and updates the Short-Term Memory (mood, streak).
8. **Continuous Personalization**: The Growth Gap agent recalculates the distance to the dream career, ensuring that tomorrow's recommendations and plans are strictly aligned with the user's newly evolved identity.
