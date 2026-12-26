import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nexus: {
          bg: "#0E0F11",
          surface: "#15171A",
          elevated: "#1C1F24",
          border: "#262A31",
          borderStrong: "#363C46",
          text: "#F2EFE9",
          muted: "#A3A098",
          dim: "#6E6C66",
          accent: "#FF5A1F",
          accentHover: "#FF703B",
          accentMuted: "rgba(255, 90, 31, 0.14)",
          success: "#22C55E",
          warning: "#F59E0B",
          danger: "#EF4444",
        },
      },
      fontFamily: {
        sans: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
