from __future__ import annotations

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Recommendation(str, Enum):
    GO = "go"
    WAIT = "wait"
    NO_GO = "no_go"


class FounderInput(BaseModel):
    """Data submitted by the founder via the input form."""

    question: str = Field(..., min_length=3, description="The founder's business question")
    cash: float = Field(..., ge=0, description="Total cash on hand (USD)")
    monthly_burn: float = Field(..., ge=0, description="Monthly burn rate (USD)")
    revenue: float = Field(default=0, ge=0, description="Monthly recurring revenue (USD)")
    beta_users: int = Field(..., ge=0, description="Number of active beta users")
    website_visitors: int = Field(..., ge=0, description="Monthly website visitors")
    privacy_policy: bool = Field(..., description="Whether a privacy policy is published")
    terms_available: bool = Field(..., description="Whether Terms of Service are published")
    critical_bugs: int = Field(..., ge=0, description="Number of known critical/blocking bugs")
    launch_date: str = Field(..., description="Planned launch date, e.g. 2025-08-01")


class AgentOutput(BaseModel):
    """Standard structured output every specialist agent must produce."""

    agent: str
    opinion: str
    reasoning: str
    confidence_score: int = Field(..., ge=0, le=100)
    recommendation: Recommendation
    key_metrics: dict = Field(default_factory=dict)


class SupervisorOutput(BaseModel):
    """Final consensus report returned by the Supervisor Agent."""

    overall_decision: Recommendation
    reasons: list[str]
    risk_level: RiskLevel
    recommended_next_steps: list[str]
    summary: str
    consensus_score: int = Field(..., ge=0, le=100, description="Avg. agent confidence, deterministic")
    launch_readiness_score: int = Field(..., ge=0, le=100, description="Derived from tool metrics, deterministic")
    top_risks: list[str] = Field(default_factory=list)
    top_opportunities: list[str] = Field(default_factory=list)


class AgentRunResult(BaseModel):
    ceo: AgentOutput
    finance: AgentOutput
    marketing: AgentOutput
    legal: AgentOutput
    supervisor: SupervisorOutput


class AnalyzeRequest(BaseModel):
    input: FounderInput
    session_id: Optional[str] = Field(default=None, description="Session id for conversation memory")


class AnalyzeResponse(BaseModel):
    session_id: str
    result: AgentRunResult
