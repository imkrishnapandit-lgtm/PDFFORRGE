import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "hsl(var(--ink) / <alpha-value>)",
        paper: "hsl(var(--paper) / <alpha-value>)",
        "paper-fixed": "hsl(var(--paper-fixed) / <alpha-value>)",
        surface: "hsl(var(--surface) / <alpha-value>)",
        surfaceMuted: "hsl(var(--surface-muted) / <alpha-value>)",
        border: "hsl(var(--border) / <alpha-value>)",
        steel: "hsl(var(--steel) / <alpha-value>)",
        signal: "hsl(var(--signal) / <alpha-value>)",
        "signal-foreground": "hsl(var(--signal-foreground) / <alpha-value>)",
        ember: "hsl(var(--ember) / <alpha-value>)",
        ok: "hsl(var(--ok) / <alpha-value>)",
        warn: "hsl(var(--warn) / <alpha-value>)",
        danger: "hsl(var(--danger) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        muted: "hsl(var(--muted) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "10px",
      },
      keyframes: {
        "stamp-in": {
          "0%": { transform: "scale(1.4) rotate(-6deg)", opacity: "0" },
          "60%": { transform: "scale(0.95) rotate(2deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: "1" },
        },
        "fold-reveal": {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        "stamp-in": "stamp-in 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
        "fold-reveal": "fold-reveal 0.4s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
