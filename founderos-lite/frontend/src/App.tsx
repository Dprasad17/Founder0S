import { useState } from "react";
import Header from "./components/Header";
import FounderForm from "./components/FounderForm";
import AgentCard from "./components/AgentCard";
import DecisionTimeline, { type PipelineStage } from "./components/DecisionTimeline";
import VerdictPanel from "./components/VerdictPanel";
import HistoryPanel, { type HistoryEntry } from "./components/HistoryPanel";
import { useTheme } from "./hooks/useTheme";
import { analyzeFounderQuestion } from "./api/client";
import type { AgentRunResult, FounderInput } from "./types";

type AgentKey = "ceo" | "finance" | "marketing" | "legal";
type AgentStatusMap = Record<AgentKey, "idle" | "running" | "done">;

const IDLE_STATUS: AgentStatusMap = {
  ceo: "idle",
  finance: "idle",
  marketing: "idle",
  legal: "idle",
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function App() {
  const { theme, toggleTheme } = useTheme();

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [stage, setStage] = useState<PipelineStage>("idle");
  const [agentStatus, setAgentStatus] = useState<AgentStatusMap>(IDLE_STATUS);
  const [lastInput, setLastInput] = useState<FounderInput | null>(null);
  const [result, setResult] = useState<AgentRunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const isRunning = stage !== "idle" && stage !== "done";

  const handleSubmit = async (input: FounderInput) => {
    setError(null);
    setResult(null);
    setLastInput(input);
    setAgentStatus(IDLE_STATUS);

    setStage("founder");
    await sleep(350);
    setStage("delegate");
    await sleep(450);

    setStage("specialists");
    setAgentStatus({ ceo: "running", finance: "running", marketing: "running", legal: "running" });

    try {
      const responsePromise = analyzeFounderQuestion(input, sessionId);
      // minimum visual dwell time so the "thinking" state reads clearly
      const [response] = await Promise.all([responsePromise, sleep(900)]);

      setSessionId(response.session_id);

      // Reveal each agent's card in sequence for a staged "executing independently" feel.
      const order: AgentKey[] = ["ceo", "finance", "marketing", "legal"];
      for (const key of order) {
        await sleep(280);
        setAgentStatus((prev) => ({ ...prev, [key]: "done" }));
      }

      setStage("consensus");
      await sleep(500);

      setResult(response.result);
      setStage("done");

      setHistory((h) => [
        {
          id: response.session_id + "-" + h.length,
          question: input.question,
          decision: response.result.supervisor.overall_decision,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...h,
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStage("idle");
      setAgentStatus(IDLE_STATUS);
    }
  };

  return (
    <div className="min-h-screen">
      <Header theme={theme} onToggleTheme={toggleTheme} sessionId={sessionId} />

      <main className="mx-auto max-w-[1400px] px-6 py-8 flex flex-col gap-6">
        <div className="grid lg:grid-cols-[380px_1fr] gap-6 items-start">
          {/* Left: Founder Input */}
          <div className="bg-panel border border-hairline rounded-lg p-6 shadow-panel lg:sticky lg:top-6">
            <FounderForm onSubmit={handleSubmit} isRunning={isRunning} />
            {error && (
              <p className="mt-4 text-xs text-nogo border border-nogo/40 bg-nogo/10 rounded-md px-3 py-2">
                {error}
              </p>
            )}
          </div>

          {/* Right: Pipeline + Agent Cards */}
          <div className="flex flex-col gap-6">
            {stage !== "idle" && <DecisionTimeline stage={stage} />}

            {stage === "idle" && (
              <div className="bg-panel border border-hairline border-dashed rounded-lg p-10 text-center">
                <p className="font-display text-sm text-muted">
                  Submit a question to convene the executive team.
                </p>
              </div>
            )}

            {stage !== "idle" && (
              <div className="grid sm:grid-cols-2 gap-4">
                <AgentCard name="CEO" status={agentStatus.ceo} output={result?.ceo} delayMs={0} />
                <AgentCard name="Finance" status={agentStatus.finance} output={result?.finance} delayMs={60} />
                <AgentCard name="Marketing" status={agentStatus.marketing} output={result?.marketing} delayMs={120} />
                <AgentCard name="Legal" status={agentStatus.legal} output={result?.legal} delayMs={180} />
              </div>
            )}

            {stage === "done" && result && lastInput && (
              <VerdictPanel input={lastInput} result={result} />
            )}

            <HistoryPanel entries={history} />
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-[1400px] px-6 py-8 text-center">
        <p className="text-[11px] text-muted font-mono">
          FounderOS Lite · LangGraph multi-agent orchestration demo · session memory only, no database
        </p>
      </footer>
    </div>
  );
}
