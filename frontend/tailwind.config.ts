import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#11100f",
        paper: "#f8f0df",
        ember: "#f97316",
        moss: "#64745f",
        ocean: "#0f766e",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "Verdana", "sans-serif"],
      },
      boxShadow: {
        brutal: "8px 8px 0 #11100f",
      },
    },
  },
  plugins: [],
};

export default config;
