/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "var(--c-void)",
        panel: "var(--c-panel)",
        "panel-raised": "var(--c-panel-raised)",
        hairline: "var(--c-hairline)",
        ink: "var(--c-ink)",
        muted: "var(--c-muted)",
        gold: "#C9A24B",
        "gold-dim": "#8A7238",
        go: "#3FB27F",
        wait: "#D9A441",
        nogo: "#E0555B",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 20px 40px -20px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
}
