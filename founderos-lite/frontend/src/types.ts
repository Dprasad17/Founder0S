export type Recommendation = "go" | "wait" | "no_go";
export type RiskLevel = "low" | "medium" | "high";

export interface FounderInput {
  question: string;
  cash: number;
  monthly_burn: number;
  revenue: number;
  beta_users: number;
  website_visitors: number;
  privacy_policy: boolean;
  terms_available: boolean;
  critical_bugs: number;
  launch_date: string;
}

export interface AgentOutput {
  agent: string;
  opinion: string;
  reasoning: string;
  confidence_score: number;
  recommendation: Recommendation;
  key_metrics: Record<string, unknown>;
}

export interface SupervisorOutput {
  overall_decision: Recommendation;
  reasons: string[];
  risk_level: RiskLevel;
  recommended_next_steps: string[];
  summary: string;
  consensus_score: number;
  launch_readiness_score: number;
  top_risks: string[];
  top_opportunities: string[];
}

export interface AgentRunResult {
  ceo: AgentOutput;
  finance: AgentOutput;
  marketing: AgentOutput;
  legal: AgentOutput;
  supervisor: SupervisorOutput;
}

export interface AnalyzeResponse {
  session_id: string;
  result: AgentRunResult;
}
