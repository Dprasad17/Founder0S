# ARCHITECTURE.md

## Orchestration flow (LangGraph)

```
START
  │
  ▼
delegate            (Supervisor precomputes shared metrics via local tools)
  │
  ├──▶ ceo_agent        ─┐
  ├──▶ finance_agent     │  parallel fan-out
  ├──▶ marketing_agent   │  (each is an independent LangChain call)
  └──▶ legal_agent      ─┘
  │
  ▼
consensus           (Supervisor synthesizes final decision)
  │
  ▼
END
```

This is implemented as a `langgraph.graph.StateGraph` in
`backend/graph/workflow.py`. Node names (`ceo_agent`, `finance_agent`, …)
are deliberately distinct from the state keys they write (`ceo`, `finance`,
…) — LangGraph forbids a node sharing a name with a state field.

Each of the four specialist edges fans out from `delegate` and fans back
into `consensus`; LangGraph runs the four specialist nodes concurrently and
waits for all four before running `consensus`.

## State shape

`backend/graph/state.py` defines `FounderOSState`, a `TypedDict` carrying:

- `founder_input` — the validated `FounderInput` Pydantic model
- `history` — recent session conversation text (from memory service)
- `metrics` — precomputed tool outputs (runway, market score, compliance, readiness)
- `ceo`, `finance`, `marketing`, `legal` — each agent's `AgentOutput`
- `supervisor` — the final `SupervisorOutput`

## Agents

Every agent (`backend/agents/*.py`) is a thin LangChain-driven function:
it builds a prompt from `backend/prompts/agent_prompts.py`, calls the
configured chat model (`backend/services/llm_factory.py`) with a system +
user message, and parses a strict JSON response into a typed Pydantic
model (`backend/schemas/models.py`). This keeps every agent forced through
LangChain's message abstractions rather than raw string formatting to the
provider SDK.

- **CEO Agent** — vision, product readiness, launch call
- **Finance Agent** — runway, burn, revenue, financial risk
- **Marketing Agent** — beta users, traffic, market readiness
- **Legal Agent** — privacy policy, terms, compliance blockers
- **Supervisor Agent** — delegates (via the graph), then synthesizes the
  four opinions into one consensus decision. Two scores
  (`consensus_score`, `launch_readiness_score`) are computed
  **deterministically in code**, not by the LLM, so they're reproducible:
  - `consensus_score` = average of the four agents' confidence scores
  - `launch_readiness_score` = weighted blend of market score, runway
    health, and legal compliance, penalized per blocker

## Tools

`backend/tools/business_tools.py` defines four LangChain `@tool`-decorated
functions, all local/deterministic, no external APIs:

- `calculate_runway(cash, monthly_burn, revenue)` — net-burn runway in months
- `calculate_market_score(beta_users, website_visitors)` — 0–100 demand score
- `privacy_check(privacy_policy, terms_available)` — compliance gap check
- `launch_readiness(critical_bugs, runway_months, market_score, compliant)` — blocker rollup

`run_all_metrics()` calls all four once per request; the result is injected
into every agent's prompt as ground-truth context, so agents reason about
metrics rather than re-deriving them (and rather than hallucinating them).

## Memory

`backend/services/memory_service.py` keeps an in-process dict of
`session_id -> LangChain ChatMessageHistory`. No database — matches the
MVP scope. A session ID is created on first request and returned to the
frontend, which sends it back on subsequent calls in the same browser
session so the Supervisor gets prior-turn context.

## LLM provider

`backend/services/llm_factory.py` returns either `ChatGoogleGenerativeAI`
(Gemini, default) or `ChatOpenAI`, selected by `LLM_PROVIDER` in
`backend/.env`. Every agent goes through this single factory, so switching
providers is a one-line env change with no code changes elsewhere.

## API surface

- `POST /api/analyze` — runs the full graph for one founder question,
  returns all four agent outputs plus the supervisor consensus
- `GET /api/health` — liveness check

## Frontend

- `FounderForm` — intake form, client-validated, posts a typed `FounderInput`
- `DecisionTimeline` — renders the pipeline stage (Founder → Supervisor →
  Specialists → Consensus → Final) as the request progresses
- `AgentCard` × 4 — shows queued/running/done state per agent, then
  opinion, confidence bar, and reasoning once results arrive
- `VerdictPanel` — final stamp (Go/Wait/No-Go), consensus + readiness score
  gauges, top risks/opportunities, next steps, copy/export actions
- `HistoryPanel` — session-only list of past questions and decisions (no
  persistence beyond the browser tab's memory + `localStorage` theme pref)

The staged agent reveal (`App.tsx`) is a client-side animation: the backend
runs all four specialists in parallel and returns once, but the UI reveals
each card sequentially with short delays so the "independent execution"
of the executive team reads clearly.
