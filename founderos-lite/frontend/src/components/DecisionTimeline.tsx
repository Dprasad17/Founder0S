export type PipelineStage =
  | "idle"
  | "founder"
  | "delegate"
  | "specialists"
  | "consensus"
  | "done";

interface DecisionTimelineProps {
  stage: PipelineStage;
}

const STEPS: { key: PipelineStage; label: string }[] = [
  { key: "founder", label: "Founder" },
  { key: "delegate", label: "Supervisor" },
  { key: "specialists", label: "CEO · Finance · Marketing · Legal" },
  { key: "consensus", label: "Consensus" },
  { key: "done", label: "Final Recommendation" },
];

const ORDER: PipelineStage[] = ["founder", "delegate", "specialists", "consensus", "done"];

export default function DecisionTimeline({ stage }: DecisionTimelineProps) {
  const currentIndex = ORDER.indexOf(stage);

  return (
    <div className="bg-panel border border-hairline rounded-lg px-5 py-4">
      <div className="flex items-center">
        {STEPS.map((step, i) => {
          const isDone = currentIndex > i;
          const isActive = currentIndex === i;
          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5 min-w-[64px]">
                <div
                  className={`w-3 h-3 rounded-full border transition-colors ${
                    isDone
                      ? "bg-gold border-gold"
                      : isActive
                        ? "border-gold animate-pulse-dot"
                        : "border-hairline"
                  }`}
                />
                <span
                  className={`text-[10px] font-mono text-center leading-tight ${
                    isDone || isActive ? "text-ink" : "text-muted"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`h-px flex-1 mx-2 mb-4 transition-colors ${
                    currentIndex > i ? "bg-gold" : "bg-hairline"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
