import type { Recommendation } from "../types";
import { recColor, recLabel } from "../utils/style";

export interface HistoryEntry {
  id: string;
  question: string;
  decision: Recommendation;
  timestamp: string;
}

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onSelect?: (id: string) => void;
}

export default function HistoryPanel({ entries }: HistoryPanelProps) {
  if (entries.length === 0) {
    return (
      <div className="bg-panel border border-hairline rounded-lg p-4">
        <h3 className="font-display text-sm mb-1">Session History</h3>
        <p className="text-xs text-muted">
          No questions asked yet this session. History is not saved between visits.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-panel border border-hairline rounded-lg p-4">
      <h3 className="font-display text-sm mb-3">Session History</h3>
      <ul className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
        {entries.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between gap-3 border border-hairline rounded-md px-3 py-2 bg-panel-raised"
          >
            <div className="min-w-0">
              <p className="text-xs text-ink truncate">{e.question}</p>
              <p className="text-[10px] text-muted font-mono mt-0.5">{e.timestamp}</p>
            </div>
            <span
              className={`shrink-0 text-[10px] font-mono font-semibold border rounded-full px-2 py-0.5 ${recColor[e.decision]}`}
            >
              {recLabel[e.decision]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
