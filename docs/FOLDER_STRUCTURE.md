# Folder Structure

```
hackathon_project/
├── documents/                 # Authoritative PRD + UI specs (PDF)
├── docs/                      # Project documentation
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── agents/
│   │   ├── identity/
│   │   ├── behavior/
│   │   ├── gap/
│   │   ├── curator/
│   │   ├── planner/
│   │   └── reflection/
│   ├── orchestration/         # LangGraph graph (named to avoid shadowing langgraph lib)
│   ├── memory/
│   ├── database/
│   │   ├── repositories/
│   │   └── seed_resources.py
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── utils/
│   ├── scripts/
│   ├── tests/
│   └── data/chroma/
└── frontend/
    └── src/
        ├── app/
        ├── components/
        ├── features/
        ├── hooks/
        ├── services/
        ├── api/
        ├── lib/
        ├── utils/
        ├── constants/
        ├── types/
        ├── store/
        ├── theme/
        ├── assets/
        └── animations/
```

**Note:** The PRD lists a `langgraph/` folder. The implementation uses `orchestration/` for the same responsibility so Python does not shadow the installed `langgraph` package.
