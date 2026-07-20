# FounderOS Lite

An agentic AI executive team for startup founders. Ask a business question,
and instead of one model answering, a **Supervisor Agent** delegates the
question to four specialist agents — **CEO, Finance, Marketing, Legal** —
who each reason independently with their own tools and context. The
Supervisor then synthesizes their opinions into one consensus recommendation.

Built to demonstrate real multi-agent orchestration with **LangGraph** +
**LangChain**, not a single-prompt chatbot.

## What it does

1. Founder fills out a short intake form (question + business metrics).
2. The **Supervisor Agent** precomputes shared metrics (runway, market score,
   compliance, readiness) using local tools, then fans out to four specialist
   agents in parallel via a LangGraph graph.
3. Each specialist agent (CEO / Finance / Marketing / Legal) independently
   returns an opinion, reasoning, confidence score, and recommendation.
4. The Supervisor Agent fans back in, synthesizes a final **Go / Wait / No-Go**
   decision, risk level, top risks/opportunities, and next steps.
5. The frontend animates the pipeline (Founder → Supervisor → 4 agents →
   Consensus → Final Recommendation) and renders a board-style report you can
   copy, export as Markdown, or export as PDF.

## Tech stack

- **Frontend:** React + TypeScript + Tailwind CSS + Vite
- **Backend:** Python + FastAPI
- **Orchestration:** LangGraph (StateGraph, parallel fan-out/fan-in)
- **Agent reasoning:** LangChain (every agent is a LangChain-driven call)
- **LLM:** Gemini by default, OpenAI supported via one env var
- **Validation:** Pydantic v2
- **Memory:** LangChain in-memory `ChatMessageHistory`, session-scoped, no database

## Quick start

See [`SETUP.md`](./SETUP.md) for full setup instructions.

```bash
# Backend (run from the repo root — imports use the backend.* package path)
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # add your GOOGLE_API_KEY (or OPENAI_API_KEY)
cd ..
uvicorn backend.main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Project layout

See [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md).

## Architecture

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the LangGraph flow, agent
design, and data model.

## Scope

This is a 2-day MVP demonstrating agent orchestration — not a full startup
operating system. No auth, no database, no Docker, no RAG. Everything runs
in-memory for the session. See [`CONTINUE_FROM_HERE.md`](./CONTINUE_FROM_HERE.md)
for what a v2 could add.
