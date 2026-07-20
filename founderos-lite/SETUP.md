# SETUP.md

## Prerequisites

- Python 3.11+
- Node.js 18+
- A Gemini API key ([aistudio.google.com](https://aistudio.google.com/apikey)) — or an OpenAI key as an alternative

## 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create your env file:

```bash
cp .env.example .env
```

Edit `backend/.env`:

```env
LLM_PROVIDER=gemini
GOOGLE_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

To use OpenAI instead, set:

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

Run the API **from the repository root** (imports use the `backend.*`
package path, so uvicorn must be invoked from one level above `backend/`):

```bash
# from the repo root, with the backend venv active
cd ..   # back to repo root if you're inside backend/
uvicorn backend.main:app --reload --port 8000
```

Verify:

```bash
curl http://localhost:8000/api/health
# {"status":"ok"}
```

API docs: http://localhost:8000/docs

## 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # defaults to http://localhost:8000, edit if needed
npm run dev
```

Open http://localhost:5173.

## 3. Using the app

1. Fill in the founder intake form (question, cash, burn, revenue, users,
   traffic, bugs, legal docs, launch date).
2. Click **Convene the Board**.
3. Watch the pipeline animate: Founder → Supervisor → CEO/Finance/Marketing/Legal
   → Consensus → Final Recommendation.
4. Review the four agent cards and the final verdict panel.
5. Use **Copy Report**, **Export Markdown**, or **Export PDF** to save the
   board report. Toggle dark/light theme from the header.

## Troubleshooting

- **400 error mentioning `GOOGLE_API_KEY` / `OPENAI_API_KEY`**: you haven't
  set an API key in `backend/.env` for the provider selected in
  `LLM_PROVIDER`.
- **CORS errors in the browser console**: confirm `FRONTEND_ORIGIN` in
  `backend/.env` matches the URL Vite is running on (default
  `http://localhost:5173`).
- **Frontend can't reach the API**: confirm `VITE_API_BASE_URL` in
  `frontend/.env` points at your running backend.
- **`ModuleNotFoundError: backend`**: run uvicorn from the repository root
  with `uvicorn backend.main:app ...`, not from inside `backend/`.
