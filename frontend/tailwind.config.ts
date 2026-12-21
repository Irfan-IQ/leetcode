import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#0a0c10",
        panel: "#11141a",
        panel2: "#0f1218",
        line: "#1f2430",
        muted: "#8b95a7",
        easy: "#22c55e",
        medium: "#f59e0b",
        hard: "#ef4444",
        accent: "#10b981", // emerald
        gold: "#f5c842",
        silver: "#c8ced6",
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
