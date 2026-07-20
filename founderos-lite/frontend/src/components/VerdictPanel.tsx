import { useState } from "react";
import type { AgentRunResult, FounderInput } from "../types";
import { recColor, recLabel, riskColor } from "../utils/style";
import { buildMarkdownReport, copyToClipboard, downloadMarkdown, printReportAsPdf } from "../utils/report";

interface VerdictPanelProps {
  input: FounderInput;
  result: AgentRunResult;
}

function ScoreGauge({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] font-mono text-muted mb-1.5">
        <span>{label}</span>
        <span className="text-ink">{value}/100</span>
      </div>
      <div className="h-2 bg-panel-raised rounded-full overflow-hidden">
        <div
          className="h-full bg-gold rounded-full transition-all duration-700"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function VerdictPanel({ input, result }: VerdictPanelProps) {
  const { supervisor } = result;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const md = buildMarkdownReport(input, result);
    const ok = await copyToClipboard(md);
    setCopied(ok);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportMd = () => {
    downloadMarkdown("founderos-report.md", buildMarkdownReport(input, result));
  };

  const handleExportPdf = () => {
    printReportAsPdf(buildMarkdownReport(input, result));
  };

  return (
    <div className="animate-rise bg-panel border border-hairline rounded-lg p-6 shadow-panel">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Stamp */}
        <div className="flex flex-col items-center justify-center md:w-56 shrink-0">
          <div
            className={`animate-stamp border-4 rounded-lg px-6 py-4 text-center ${recColor[supervisor.overall_decision]}`}
          >
            <span className="font-display text-3xl font-bold tracking-wider">
              {recLabel[supervisor.overall_decision]}
            </span>
          </div>
          <p className={`mt-3 text-xs font-mono uppercase ${riskColor[supervisor.risk_level]}`}>
            {supervisor.risk_level} risk
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col gap-5">
          <div>
            <h2 className="font-display text-base mb-1.5">Board Summary</h2>
            <p className="text-sm text-ink/90 leading-relaxed">{supervisor.summary}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <ScoreGauge label="CONSENSUS SCORE" value={supervisor.consensus_score} />
            <ScoreGauge label="LAUNCH READINESS" value={supervisor.launch_readiness_score} />
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <h3 className="text-[11px] font-mono uppercase tracking-wide text-nogo mb-2">
                Top Risks
              </h3>
              <ul className="space-y-1.5">
                {supervisor.top_risks.length === 0 && (
                  <li className="text-xs text-muted">None flagged.</li>
                )}
                {supervisor.top_risks.map((r, i) => (
                  <li key={i} className="text-xs text-ink/90 flex gap-2">
                    <span className="text-nogo">▸</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[11px] font-mono uppercase tracking-wide text-go mb-2">
                Top Opportunities
              </h3>
              <ul className="space-y-1.5">
                {supervisor.top_opportunities.length === 0 && (
                  <li className="text-xs text-muted">None flagged.</li>
                )}
                {supervisor.top_opportunities.map((o, i) => (
                  <li key={i} className="text-xs text-ink/90 flex gap-2">
                    <span className="text-go">▸</span>
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-mono uppercase tracking-wide text-muted mb-2">
              Recommended Next Steps
            </h3>
            <ol className="space-y-1.5">
              {supervisor.recommended_next_steps.map((s, i) => (
                <li key={i} className="text-xs text-ink/90 flex gap-2">
                  <span className="font-mono text-gold">{String(i + 1).padStart(2, "0")}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-hairline">
            <button
              onClick={handleCopy}
              className="text-xs font-mono border border-hairline hover:border-gold/60 rounded-md px-3 py-2 transition-colors"
            >
              {copied ? "Copied ✓" : "Copy Report"}
            </button>
            <button
              onClick={handleExportMd}
              className="text-xs font-mono border border-hairline hover:border-gold/60 rounded-md px-3 py-2 transition-colors"
            >
              Export Markdown
            </button>
            <button
              onClick={handleExportPdf}
              className="text-xs font-mono border border-hairline hover:border-gold/60 rounded-md px-3 py-2 transition-colors"
            >
              Export PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
