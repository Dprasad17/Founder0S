"""Local, deterministic business tools. No external API calls."""

from langchain_core.tools import tool

from backend.schemas.models import FounderInput


@tool
def calculate_runway(cash: float, monthly_burn: float, revenue: float = 0) -> dict:
    """Calculate startup runway in months from cash, burn, and monthly revenue (net burn)."""
    net_burn = monthly_burn - revenue
    if net_burn <= 0:
        return {"runway_months": None, "status": "cash_flow_positive", "note": "Revenue covers burn; runway is effectively infinite."}
    runway_months = round(cash / net_burn, 1)
    if runway_months < 3:
        status = "critical"
    elif runway_months < 6:
        status = "tight"
    elif runway_months < 12:
        status = "healthy"
    else:
        status = "strong"
    return {"runway_months": runway_months, "status": status}


@tool
def calculate_market_score(beta_users: int, website_visitors: int) -> dict:
    """Score market/launch readiness (0-100) from beta users and website traffic."""
    user_score = min(beta_users / 200, 1) * 60
    traffic_score = min(website_visitors / 5000, 1) * 40
    score = round(user_score + traffic_score)
    if score >= 75:
        tier = "strong_demand"
    elif score >= 45:
        tier = "moderate_demand"
    else:
        tier = "weak_demand"
    return {"market_score": score, "tier": tier}


@tool
def privacy_check(privacy_policy: bool, terms_available: bool) -> dict:
    """Check whether basic legal/compliance documents are in place for launch."""
    missing = []
    if not privacy_policy:
        missing.append("privacy_policy")
    if not terms_available:
        missing.append("terms_of_service")
    return {
        "compliant": len(missing) == 0,
        "missing_documents": missing,
    }


@tool
def launch_readiness(critical_bugs: int, runway_months: float | None, market_score: int, compliant: bool) -> dict:
    """Aggregate a single launch-readiness verdict from the other tool outputs."""
    blockers = []
    if critical_bugs > 0:
        blockers.append(f"{critical_bugs} critical bug(s) unresolved")
    if runway_months is not None and runway_months < 3:
        blockers.append("runway under 3 months")
    if market_score < 30:
        blockers.append("very low market demand signal")
    if not compliant:
        blockers.append("missing legal documents")

    if len(blockers) == 0:
        verdict = "ready"
    elif len(blockers) <= 1:
        verdict = "conditionally_ready"
    else:
        verdict = "not_ready"

    return {"verdict": verdict, "blockers": blockers}


def run_all_metrics(data: FounderInput) -> dict:
    """Helper (non-agent) to precompute metrics once, shared as tool-call context."""
    runway = calculate_runway.invoke(
        {"cash": data.cash, "monthly_burn": data.monthly_burn, "revenue": data.revenue}
    )
    market = calculate_market_score.invoke(
        {"beta_users": data.beta_users, "website_visitors": data.website_visitors}
    )
    privacy = privacy_check.invoke(
        {"privacy_policy": data.privacy_policy, "terms_available": data.terms_available}
    )
    readiness = launch_readiness.invoke(
        {
            "critical_bugs": data.critical_bugs,
            "runway_months": runway.get("runway_months"),
            "market_score": market.get("market_score"),
            "compliant": privacy.get("compliant"),
        }
    )
    return {
        "runway": runway,
        "market": market,
        "privacy": privacy,
        "readiness": readiness,
    }


ALL_TOOLS = [calculate_runway, calculate_market_score, privacy_check, launch_readiness]
