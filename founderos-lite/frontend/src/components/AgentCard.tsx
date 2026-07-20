import type { AgentOutput } from "../types";
import { recColor, recLabel } from "../utils/style";

const AGENT_META: Record<string, { glyph: string; accent: string; role: string }> = {
  CEO: { glyph: "◆", accent: "border-l-gold", role: "Vision & Launch" },
  Finance: { glyph: "▲", accent: "border-l-go", role: "Runway & Risk" },
  Marketing: { glyph: "●", accent: "border-l-wait", role: "Demand & Traction" },
  Legal: { glyph: "■", accent: "border-l-nogo", role: "Compliance & Blockers" },
};

type CardStatus = "idle" | "running" | "done";

interface AgentCardProps {
  name: "CEO" | "Finance" | "Marketing" | "Legal";
  status: CardStatus;
  output?: AgentOutput;
  delayMs?: number;
}

export default function AgentCard({ name, status, output, delayMs = 0 }: AgentCardProps) {
  const meta = AGENT_META[name];

  return (
    <div
      className={`animate-rise bg-panel border border-hairline ${meta.accent} border-l-2 rounded-lg p-4 shadow-panel flex flex-col gap-3 min-h-[210px]`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-gold text-sm leading-none">{meta.glyph}</span>
            <h3 className="font-display text-sm">{name} Agent</h3>
          </div>
          <p className="text-[11px] text-muted mt-0.5">{meta.role}</p>
        </div>

        {status === "running" && (
          <span className="flex items-center gap-1.5 text-[11px] font-mono text-gold">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-dot" />
            thinking
          </span>
        )}
        {status === "idle" && (
          <span className="text-[11px] font-mono text-muted">queued</span>
        )}
        {status === "done" && output && (
          <span
            className={`text-[11px] font-mono font-semibold border rounded-full px-2 py-0.5 ${recColor[output.recommendation]}`}
          >
            {recLabel[output.recommendation]}
          </span>
        )}
      </div>

      {status !== "done" && (
        <div className="flex-1 flex flex-col gap-2 pt-1">
          <div className="h-2.5 bg-panel-raised rounded animate-pulse w-full" />
          <div className="h-2.5 bg-panel-raised rounded animate-pulse w-5/6" />
          <div className="h-2.5 bg-panel-raised rounded animate-pulse w-2/3" />
        </div>
      )}

      {status === "done" && output && (
        <>
          <p className="text-sm leading-snug">{output.opinion}</p>

          <div>
            <div className="flex items-center justify-between text-[11px] font-mono text-muted mb-1">
              <span>CONFIDENCE</span>
              <span>{output.confidence_score}%</span>
            </div>
            <div className="h-1.5 bg-panel-raised rounded-full overflow-hidden">
              <div
                className="h-full bg-gold rounded-full transition-all duration-700"
                style={{ width: `${output.confidence_score}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-muted leading-relaxed">{output.reasoning}</p>
        </>
      )}
    </div>
  );
}
