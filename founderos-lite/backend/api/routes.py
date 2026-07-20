from fastapi import APIRouter, HTTPException

from backend.graph.workflow import get_graph
from backend.schemas.models import (
    AgentRunResult,
    AnalyzeRequest,
    AnalyzeResponse,
)
from backend.services.memory_service import get_history_text, get_or_create_session, record_turn

router = APIRouter()


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    session_id, _ = get_or_create_session(request.session_id)
    history_text = get_history_text(session_id)

    graph = get_graph()

    try:
        final_state = graph.invoke(
            {
                "founder_input": request.input,
                "history": history_text,
            }
        )
    except RuntimeError as exc:
        # Missing API key or provider misconfiguration
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Agent workflow failed: {exc}") from exc

    result = AgentRunResult(
        ceo=final_state["ceo"],
        finance=final_state["finance"],
        marketing=final_state["marketing"],
        legal=final_state["legal"],
        supervisor=final_state["supervisor"],
    )

    record_turn(session_id, request.input.question, final_state["supervisor"].summary)

    return AnalyzeResponse(session_id=session_id, result=result)


@router.get("/health")
def health() -> dict:
    return {"status": "ok"}
