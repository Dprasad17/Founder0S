import { useState, type FormEvent } from "react";
import type { FounderInput } from "../types";

interface FounderFormProps {
  onSubmit: (input: FounderInput) => void;
  isRunning: boolean;
}

const DEFAULT_STATE: FounderInput = {
  question: "Should I launch my SaaS next week?",
  cash: 50000,
  monthly_burn: 8000,
  revenue: 1500,
  beta_users: 120,
  website_visitors: 2500,
  privacy_policy: true,
  terms_available: false,
  critical_bugs: 1,
  launch_date: "",
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-mono uppercase tracking-wide text-muted mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full bg-panel-raised border border-hairline rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-gold/70 focus:ring-1 focus:ring-gold/30 transition-colors";

export default function FounderForm({ onSubmit, isRunning }: FounderFormProps) {
  const [form, setForm] = useState<FounderInput>(DEFAULT_STATE);

  const update = <K extends keyof FounderInput>(key: K, value: FounderInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.question.trim() || !form.launch_date) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-base mb-1">Founder Intake</h2>
        <p className="text-xs text-muted">
          The board reviews exactly what you give it. Fill this out honestly.
        </p>
      </div>

      <Field label="Your question">
        <textarea
          className={`${inputClass} resize-none h-20`}
          value={form.question}
          onChange={(e) => update("question", e.target.value)}
          placeholder="Should I launch my SaaS next week?"
          required
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Cash on hand ($)">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.cash}
            onChange={(e) => update("cash", Number(e.target.value))}
            required
          />
        </Field>
        <Field label="Monthly burn ($)">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.monthly_burn}
            onChange={(e) => update("monthly_burn", Number(e.target.value))}
            required
          />
        </Field>
        <Field label="Monthly revenue ($)">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.revenue}
            onChange={(e) => update("revenue", Number(e.target.value))}
          />
        </Field>
        <Field label="Beta users">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.beta_users}
            onChange={(e) => update("beta_users", Number(e.target.value))}
            required
          />
        </Field>
        <Field label="Website visitors / mo">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.website_visitors}
            onChange={(e) => update("website_visitors", Number(e.target.value))}
            required
          />
        </Field>
        <Field label="Critical bugs">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.critical_bugs}
            onChange={(e) => update("critical_bugs", Number(e.target.value))}
            required
          />
        </Field>
      </div>

      <Field label="Planned launch date">
        <input
          type="date"
          className={inputClass}
          value={form.launch_date}
          onChange={(e) => update("launch_date", e.target.value)}
          required
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex items-center gap-2 bg-panel-raised border border-hairline rounded-md px-3 py-2.5 cursor-pointer">
          <input
            type="checkbox"
            className="accent-gold w-4 h-4"
            checked={form.privacy_policy}
            onChange={(e) => update("privacy_policy", e.target.checked)}
          />
          <span className="text-sm">Privacy policy published</span>
        </label>
        <label className="flex items-center gap-2 bg-panel-raised border border-hairline rounded-md px-3 py-2.5 cursor-pointer">
          <input
            type="checkbox"
            className="accent-gold w-4 h-4"
            checked={form.terms_available}
            onChange={(e) => update("terms_available", e.target.checked)}
          />
          <span className="text-sm">Terms of service published</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={isRunning}
        className="mt-1 w-full bg-gold hover:bg-gold-dim disabled:opacity-50 disabled:cursor-not-allowed text-void font-display font-semibold text-sm rounded-md py-3 transition-colors"
      >
        {isRunning ? "Board is deliberating…" : "Convene the Board"}
      </button>
    </form>
  );
}
