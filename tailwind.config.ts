import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Thème clair : « ink » = fonds, « paper » = texte (noms conservés pour ne pas
        // toucher aux 57 fichiers qui les utilisent).
        ink: {
          DEFAULT: "#FAF9F6",
          soft: "#FFFFFF",
          raised: "#F0EEE9",
        },
        paper: "#14171C",
        // Bleu nuit des sections immersives (calculateur, pied de page).
        night: "#0B1A3F",
        charge: {
          DEFAULT: "#2358E6",
          dim: "#E8EEFF",
          bright: "#1B47C4",
        },
        amber: {
          DEFAULT: "#E8A33D",
          dim: "#8C6425",
        },
        fog: "#6B6F78",
        line: "rgba(20,23,28,0.10)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Manrope", "Arial", "sans-serif"],
        body: ["var(--font-body)", "Inter", "Helvetica", "Arial", "sans-serif"],
      },
      fontSize: {
        "display-1": ["clamp(3rem, 9vw, 9rem)", { lineHeight: "0.94", letterSpacing: "-0.03em" }],
        "display-2": ["clamp(2.25rem, 5.5vw, 4.5rem)", { lineHeight: "0.98", letterSpacing: "-0.025em" }],
        "display-3": ["clamp(1.75rem, 3.2vw, 2.75rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
      },
      maxWidth: {
        content: "1440px",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
