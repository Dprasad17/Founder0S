from backend.agents.base import format_metrics_block, run_agent_llm
from backend.prompts.agent_prompts import MARKETING_SYSTEM_PROMPT, USER_PROMPT_TEMPLATE
from backend.schemas.models import AgentOutput, FounderInput


def run_marketing_agent(data: FounderInput, metrics: dict, history: str) -> AgentOutput:
    user_prompt = USER_PROMPT_TEMPLATE.format(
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
        history=history or "(none)",
    )
    raw = run_agent_llm(MARKETING_SYSTEM_PROMPT, user_prompt)
    return AgentOutput(
        agent="Marketing",
        opinion=raw["opinion"],
        reasoning=raw["reasoning"],
        confidence_score=int(raw["confidence_score"]),
        recommendation=raw["recommendation"],
        key_metrics=metrics["market"],
    )
