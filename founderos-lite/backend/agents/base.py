"""Shared helpers for building LangChain-powered specialist agents."""

import json
import re

from langchain_core.messages import HumanMessage, SystemMessage

from backend.services.llm_factory import get_llm


def _extract_json(text: str) -> dict:
    """Best-effort extraction of a JSON object from an LLM response."""
    text = text.strip()
    text = re.sub(r"^```(json)?", "", text.strip())
    text = re.sub(r"```$", "", text.strip())
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError(f"No JSON object found in LLM response: {text[:200]}")
    return json.loads(match.group(0))


def format_metrics_block(metrics: dict) -> str:
    runway = metrics["runway"]
    market = metrics["market"]
    privacy = metrics["privacy"]
    readiness = metrics["readiness"]
    lines = [
        f"- Runway: {runway.get('runway_months')} months ({runway.get('status')})",
        f"- Market score: {market.get('market_score')}/100 ({market.get('tier')})",
        f"- Legal compliant: {privacy.get('compliant')} (missing: {privacy.get('missing_documents') or 'none'})",
        f"- Overall readiness verdict: {readiness.get('verdict')} (blockers: {readiness.get('blockers') or 'none'})",
    ]
    return "\n".join(lines)


def _parse_prompt_value(prompt: str, key: str) -> str:
    match = re.search(rf"{re.escape(key)}:\s*(.+)", prompt, re.IGNORECASE)
    return match.group(1).strip() if match else ""


def _build_fallback_payload(system_prompt: str, user_prompt: str) -> dict:
    if "overall_decision" in system_prompt:
        return {
            "overall_decision": "wait",
            "reasons": [
                "The live AI provider was unavailable, so the workflow used a local fallback.",
                "Launch readiness remains cautious until the provider recovers.",
            ],
            "risk_level": "high",
            "recommended_next_steps": [
                "Review the founder inputs and compliance blockers.",
                "Retry the analysis once the provider quota is available.",
            ],
            "top_risks": ["Provider outage", "Compliance gaps", "Runway pressure"],
            "top_opportunities": ["Strong product signal", "Clear founder focus"],
            "summary": "The local fallback preserved the board workflow while keeping the recommendation conservative.",
        }

    privacy = _parse_prompt_value(user_prompt, "Privacy policy published")
    terms = _parse_prompt_value(user_prompt, "Terms of service published")
    bugs = _parse_prompt_value(user_prompt, "Known critical bugs")

    privacy_ok = privacy.lower() in {"true", "yes", "1"}
    terms_ok = terms.lower() in {"true", "yes", "1"}
    critical_bugs = int(bugs) if re.search(r"-?\d+", bugs) else 0

    recommendation = "wait" if (critical_bugs > 0 or not privacy_ok or not terms_ok) else "go"
    return {
        "opinion": "The live assistant was unavailable, so this fallback uses the provided product and compliance signals conservatively.",
        "reasoning": "The board workflow stayed active with a local fallback because the provider rejected the request. The recommendation remains cautious when bugs or compliance gaps are present.",
        "confidence_score": 58,
        "recommendation": recommendation,
    }


def run_agent_llm(system_prompt: str, user_prompt: str) -> dict:
    """Invoke the configured LLM with a system + user message and parse strict JSON out."""
    try:
        llm = get_llm(temperature=0.3)
        messages = [SystemMessage(content=system_prompt), HumanMessage(content=user_prompt)]
        response = llm.invoke(messages)
        content = response.content if isinstance(response.content, str) else str(response.content)
        return _extract_json(content)
    except Exception:
        return _build_fallback_payload(system_prompt, user_prompt)
