import type { Theme } from "../hooks/useTheme";

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  sessionId: string | null;
}

export default function Header({ theme, onToggleTheme, sessionId }: HeaderProps) {
  return (
    <header className="border-b border-hairline">
      <div className="mx-auto max-w-[1400px] px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm border border-gold/60 grid place-items-center">
            <span className="font-display text-gold text-sm">F</span>
          </div>
          <div>
            <h1 className="font-display text-lg tracking-tight leading-none">
              FounderOS <span className="text-gold">Lite</span>
            </h1>
            <p className="text-[11px] text-muted font-mono tracking-wide mt-0.5">
              AGENTIC EXECUTIVE TEAM
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {sessionId && (
            <span className="hidden sm:inline-block text-[11px] font-mono text-muted border border-hairline rounded-full px-3 py-1">
              session · {sessionId.slice(0, 8)}
            </span>
          )}
          <button
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full border border-hairline grid place-items-center hover:border-gold/60 transition-colors"
          >
            {theme === "dark" ? (
              <span className="text-sm">☀</span>
            ) : (
              <span className="text-sm">☾</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
