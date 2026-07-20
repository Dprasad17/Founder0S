import type { Recommendation, RiskLevel } from "../types";

export const recColor: Record<Recommendation, string> = {
  go: "text-go border-go/40 bg-go/10",
  wait: "text-wait border-wait/40 bg-wait/10",
  no_go: "text-nogo border-nogo/40 bg-nogo/10",
};

export const recLabel: Record<Recommendation, string> = {
  go: "GO",
  wait: "WAIT",
  no_go: "NO-GO",
};

export const riskColor: Record<RiskLevel, string> = {
  low: "text-go",
  medium: "text-wait",
  high: "text-nogo",
};
