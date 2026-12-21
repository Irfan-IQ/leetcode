import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#0b0f17",
        panel: "#111827",
        panel2: "#0f172a",
        line: "#1f2937",
        muted: "#94a3b8",
        easy: "#22c55e",
        medium: "#f59e0b",
        hard: "#ef4444",
        accent: "#ffa116",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
