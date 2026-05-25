import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: { DEFAULT: "#0f172a", alt: "#1e293b", border: "#334155" },
        accent: { DEFAULT: "#14b8a6", hover: "#2dd4bf", muted: "#5eead4" },
      },
    },
  },
  plugins: [],
};
export default config;
