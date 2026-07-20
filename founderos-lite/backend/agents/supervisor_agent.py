from backend.agents.base import format_metrics_block, run_agent_llm
from backend.prompts.agent_prompts import SUPERVISOR_PROMPT_TEMPLATE, SUPERVISOR_SYSTEM_PROMPT
from backend.schemas.models import AgentOutput, FounderInput, SupervisorOutput


def _fmt(agent_out: AgentOutput) -> str:
    return (
        f"recommendation={agent_out.recommendation.value}, "
        f"confidence={agent_out.confidence_score}, "
        f"opinion=\"{agent_out.opinion}\", "
        f"reasoning=\"{agent_out.reasoning}\""
    )


def run_supervisor_agent(
    data: FounderInput,
    metrics: dict,
    ceo: AgentOutput,
    finance: AgentOutput,
    marketing: AgentOutput,
    legal: AgentOutput,
) -> SupervisorOutput:
    user_prompt = SUPERVISOR_PROMPT_TEMPLATE.format(
        question=data.question,
        cash=data.cash,
        monthly_burn=data.monthly_burn,
        revenue=data.revenue,
        beta_users=data.beta_users,
        website_visitors=data.website_visitors,
        privacy_policy=data.privacy_policy,
        terms_available=data.terms_available,
        critical_bugs=data.critical_bugs,
        launch_date=data.launch_date,
        metrics_block=format_metrics_block(metrics),
        ceo=_fmt(ceo),
        finance=_fmt(finance),
        marketing=_fmt(marketing),
        legal=_fmt(legal),
    )
    raw = run_agent_llm(SUPERVISOR_SYSTEM_PROMPT, user_prompt)

    # Deterministic scores computed in code (not left to the LLM) for reproducibility.
    consensus_score = round(
        (ceo.confidence_score + finance.confidence_score + marketing.confidence_score + legal.confidence_score) / 4
    )
    launch_readiness_score = _compute_launch_readiness_score(metrics)

    return SupervisorOutput(
        overall_decision=raw["overall_decision"],
        reasons=raw["reasons"],
        risk_level=raw["risk_level"],
        recommended_next_steps=raw["recommended_next_steps"],
        summary=raw["summary"],
        consensus_score=consensus_score,
        launch_readiness_score=launch_readiness_score,
        top_risks=raw.get("top_risks", []),
        top_opportunities=raw.get("top_opportunities", []),
    )


def _compute_launch_readiness_score(metrics: dict) -> int:
    """Blend market score, runway health, and compliance into a single 0-100 score."""
    market_score = metrics["market"]["market_score"]

    runway_status = metrics["runway"]["status"]
    runway_points = {
        "cash_flow_positive": 100,
        "strong": 90,
        "healthy": 75,
        "tight": 45,
        "critical": 15,
    }.get(runway_status, 50)

    compliance_points = 100 if metrics["privacy"]["compliant"] else 40

    blocker_count = len(metrics["readiness"]["blockers"])
    blocker_penalty = min(blocker_count * 12, 40)

    score = round(market_score * 0.4 + runway_points * 0.35 + compliance_points * 0.25) - blocker_penalty
    return max(0, min(100, score))
