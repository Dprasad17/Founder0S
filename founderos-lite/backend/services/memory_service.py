"""In-process session memory. No database — matches MVP scope."""

import uuid

from langchain_community.chat_message_histories import ChatMessageHistory

_SESSIONS: dict[str, ChatMessageHistory] = {}


def get_or_create_session(session_id: str | None) -> tuple[str, ChatMessageHistory]:
    if session_id and session_id in _SESSIONS:
        return session_id, _SESSIONS[session_id]

    new_id = session_id or str(uuid.uuid4())
    history = ChatMessageHistory()
    _SESSIONS[new_id] = history
    return new_id, history


def record_turn(session_id: str, question: str, summary: str) -> None:
    _, history = get_or_create_session(session_id)
    history.add_user_message(question)
    history.add_ai_message(summary)


def get_history_text(session_id: str, max_turns: int = 5) -> str:
    if session_id not in _SESSIONS:
        return ""
    messages = _SESSIONS[session_id].messages[-(max_turns * 2):]
    lines = []
    for m in messages:
        role = "Founder" if m.type == "human" else "FounderOS"
        lines.append(f"{role}: {m.content}")
    return "\n".join(lines)
