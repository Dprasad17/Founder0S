from typing import Optional, TypedDict

from backend.schemas.models import AgentOutput, FounderInput, SupervisorOutput


class FounderOSState(TypedDict, total=False):
    founder_input: FounderInput
    history: str
    metrics: dict

    ceo: AgentOutput
    finance: AgentOutput
    marketing: AgentOutput
    legal: AgentOutput

    supervisor: SupervisorOutput
