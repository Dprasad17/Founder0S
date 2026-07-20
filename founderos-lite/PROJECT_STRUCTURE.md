# PROJECT_STRUCTURE.md

```
founderos-lite/
├── README.md
├── SETUP.md
├── ARCHITECTURE.md
├── PROJECT_STRUCTURE.md
├── CONTINUE_FROM_HERE.md
├── .gitignore
│
├── backend/
│   ├── main.py                  # FastAPI app, CORS, router mount
│   ├── config.py                # env-backed Settings (LLM provider, keys, ports)
│   ├── requirements.txt
│   ├── .env.example
│   │
│   ├── agents/
│   │   ├── base.py              # shared LLM-call + JSON-parse helper, metrics formatter
│   │   ├── ceo_agent.py
│   │   ├── finance_agent.py
│   │   ├── marketing_agent.py
│   │   ├── legal_agent.py
│   │   └── supervisor_agent.py  # consensus synthesis + deterministic scores
│   │
│   ├── graph/
│   │   ├── state.py             # FounderOSState TypedDict
│   │   └── workflow.py          # LangGraph StateGraph: delegate -> 4 agents -> consensus
│   │
│   ├── tools/
│   │   └── business_tools.py    # calculate_runway, calculate_market_score,
│   │                             # privacy_check, launch_readiness (LangChain @tool)
│   │
│   ├── prompts/
│   │   └── agent_prompts.py     # system + user prompt templates per agent
│   │
│   ├── schemas/
│   │   └── models.py            # Pydantic v2: FounderInput, AgentOutput,
│   │                             # SupervisorOutput, AnalyzeRequest/Response
│   │
│   ├── api/
│   │   └── routes.py            # POST /api/analyze, GET /api/health
│   │
│   └── services/
│       ├── llm_factory.py       # Gemini/OpenAI chat model factory
│       └── memory_service.py    # in-process session ChatMessageHistory
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    │
    ├── public/
    │   └── favicon.svg
    │
    └── src/
        ├── main.tsx
        ├── App.tsx               # page orchestration, staged agent reveal
        ├── index.css             # design tokens (dark/light theme vars), animations
        ├── types.ts              # TS mirrors of backend Pydantic schemas
        │
        ├── api/
        │   └── client.ts         # fetch wrapper for POST /api/analyze
        │
        ├── hooks/
        │   └── useTheme.ts       # dark/light theme toggle (localStorage-persisted)
        │
        ├── components/
        │   ├── Header.tsx
        │   ├── FounderForm.tsx
        │   ├── AgentCard.tsx
        │   ├── DecisionTimeline.tsx
        │   ├── VerdictPanel.tsx
        │   └── HistoryPanel.tsx
        │
        └── utils/
            ├── style.ts           # recommendation/risk color + label maps
            └── report.ts          # markdown report builder, copy/export/print helpers
```

## Data flow (one request)

```
FounderForm (React)
  → POST /api/analyze  { input: FounderInput, session_id }
    → routes.analyze()
      → memory_service.get_or_create_session()
      → graph.invoke({ founder_input, history })
        → delegate_node       → tools.run_all_metrics()
        → ceo/finance/marketing/legal_node (parallel) → agents/*.py → LLM
        → consensus_node      → supervisor_agent.py → LLM + deterministic scores
      → memory_service.record_turn()
    ← AnalyzeResponse { session_id, result: { ceo, finance, marketing, legal, supervisor } }
  ← rendered as AgentCard × 4 + VerdictPanel
```
