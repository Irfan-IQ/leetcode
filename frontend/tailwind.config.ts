import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#FFFDF5",
        "bg-secondary": "#F6F4EC",
        panel: "#FFFFFF",
        panel2: "#F6F4EC",
        elevated: "#FFFFFF",
        line: "rgba(37, 35, 52, 0.10)",
        "line-strong": "rgba(37, 35, 52, 0.18)",
        hairline: "rgba(37, 35, 52, 0.07)",
        ink: "#252334",
        muted: "#777487",
        subtle: "#9A97A8",
        accent: "#7357F6",
        "accent-hi": "#846BF8",
        coral: "#FF795C",
        lime: "#B9ED55",
        sky: "#66C9F5",
        yellow: "#FFD45E",
        pink: "#F6A6CA",
        emerald2: "#22B573",
        easy: "#1DA868",
        medium: "#E59A1D",
        hard: "#F05642",
        danger: "#E84855",
        warning: "#D98A14",
        gold: "#E59A1D",
        silver: "#7D8597",
      },
      boxShadow: {
        card: "0 2px 0 0 rgba(37, 35, 52, 0.04), 0 10px 28px -18px rgba(37, 35, 52, 0.14)",
        "card-hover": "0 4px 0 0 rgba(37, 35, 52, 0.07), 0 18px 34px -18px rgba(37, 35, 52, 0.20)",
        pop: "0 24px 60px -20px rgba(37, 35, 52, 0.25), 0 0 0 1px rgba(37, 35, 52, 0.08)",
        purple: "0 4px 0 0 #5539D8, 0 12px 24px -10px rgba(115, 87, 246, 0.40)",
      },
      backgroundImage: {
        "accent-grad": "linear-gradient(135deg, #7357F6 0%, #927BFF 100%)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "16px",
        "2xl": "22px",
      },
    },
  },
  plugins: [],
};
export default config;
