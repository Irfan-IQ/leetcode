import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#07090d",
        panel: "#0f1319",
        panel2: "#0c0f14",
        line: "#1d222c",
        hairline: "#161a22",
        muted: "#8a94a6",
        subtle: "#5a6475",
        easy: "#22c55e",
        medium: "#f59e0b",
        hard: "#ef4444",
        accent: "#10b981",
        "accent-hi": "#34d399",
        gold: "#f5c842",
        silver: "#c8ced6",
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
        pop: "0 20px 50px -20px rgba(16,185,129,0.25)",
      },
      backgroundImage: {
        "radial-fade":
          "radial-gradient(1200px 600px at 50% -200px, rgba(16,185,129,0.12), transparent 60%)",
        "panel-grad":
          "linear-gradient(180deg, rgba(255,255,255,0.025), rgba(255,255,255,0) 40%)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
