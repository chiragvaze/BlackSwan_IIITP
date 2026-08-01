# Algorithms

While BlackSwan relies heavily on LLM reasoning, several deterministic algorithms and heuristics are used to ensure stability, speed, and mathematical consistency.

## 1. Dynamic Growth Score Calculation

The Growth Score is a weighted metric (0-100) representing the user's overall momentum toward their Future Self. It is calculated dynamically upon dashboard load.

**Formula Parameters:**
- `habits`: Discipline score derived from Behavior Agent (Weight: 35%)
- `consistency`: General consistency score (Weight: 25%)
- `learning_progress`: Calculated dynamically based on `resources_completed * 10 + 30` (Weight: 20%)
- `reflection`: 80.0 if a reflection exists for today, else 35.0 (Weight: 10%)
- `goal_completion`: Behavior score (Weight: 10%)

**Formula:**
```python
growth_score = sum(value * WEIGHTS[key] for key, value in inputs.items())
```

## 2. Recommendation Fallback Algorithm

If the Curator LLM fails to respond or returns invalid JSON, the system employs a deterministic fallback ranking algorithm to ensure the user always receives content.

**Logic:**
1. Retrieve candidates from ChromaDB using semantic similarity to the Growth Gap.
2. Filter out candidates whose `duration` heavily exceeds the user's `available_minutes`.
3. Sort remaining candidates by their raw vector similarity distance.
4. Inject fallback reasoning strings (e.g., `why_this = "Selected to address '{gap.biggest_weakness}'."`).

## 3. Heuristic Task Scheduling

If the Planner LLM fails, the system uses a mood-aware mathematical heuristic to slice the user's available time.

**Logic:**
- Base Start Time: 20:00 (if generated in morning/afternoon) or Current Hour + 1 (if evening).
- Max Budget: Capped at 180 minutes to prevent burnout.
- Sizing based on `mood`:
  - **Energized**: Learn (33%, max 45m), Practice (50%, max 60m), Reflect (10m).
  - **Tired**: Learn (25%, max 15m), Practice (33%, max 20m), Reflect (10m).
  - **Neutral**: Learn (33%, max 25m), Practice (50%, max 35m), Reflect (10m).

## 4. Semantic Matching (RAG)

The system uses `SentenceTransformers` to convert the `Growth Gap` summary into a high-dimensional vector. 
It queries ChromaDB using L2 distance (Euclidean distance) to find the nearest neighbor resources.
```python
results = collection.query(
    query_embeddings=[gap_vector],
    n_results=10
)
```
