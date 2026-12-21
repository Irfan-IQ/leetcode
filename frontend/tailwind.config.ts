import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#080B0A",
        "bg-secondary": "#0D1210",
        panel: "#121A16",
        panel2: "#0D1210",
        elevated: "#18221C",
        line: "rgba(182, 243, 107, 0.10)",
        "line-strong": "rgba(182, 243, 107, 0.22)",
        hairline: "rgba(241, 245, 241, 0.06)",
        ink: "#F1F5F1",
        muted: "#929D95",
        subtle: "#606B63",
        accent: "#B6F36B",
        "accent-hi": "#C9F88C",
        emerald2: "#55D68B",
        easy: "#55D68B",
        medium: "#F5BD62",
        hard: "#FF626E",
        danger: "#FF626E",
        warning: "#F5BD62",
        gold: "#F5BD62",
        silver: "#C8D1CC",
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(241, 245, 241, 0.04) inset, 0 12px 32px -18px rgba(0, 0, 0, 0.85)",
        "card-hover": "0 1px 0 0 rgba(182, 243, 107, 0.10) inset, 0 20px 44px -20px rgba(0, 0, 0, 0.9)",
        pop: "0 28px 70px -24px rgba(0, 0, 0, 0.95), 0 0 0 1px rgba(182, 243, 107, 0.12)",
        lime: "0 8px 30px -10px rgba(182, 243, 107, 0.35)",
      },
      backgroundImage: {
        "panel-grad":
          "linear-gradient(180deg, rgba(241, 245, 241, 0.03), rgba(241, 245, 241, 0) 42%)",
        "accent-grad": "linear-gradient(135deg, #B6F36B 0%, #55D68B 100%)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px",
      },
    },
  },
  plugins: [],
};
export default config;
