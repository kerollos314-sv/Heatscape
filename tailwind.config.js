/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#081018",
        surface: {
          1: "#0D1721",
          2: "#12212D",
          3: "#172A38",
          4: "#1C3344",
        },
        border: {
          subtle: "#233847",
          glow: "#31D7C440",
          bright: "#3A556B",
        },
        fg: {
          primary: "#F4F8FA",
          secondary: "#A9BBC6",
          muted: "#718692",
        },
        teal: {
          accent: "#31D7C4",
          hover: "#26bead",
          glow: "rgba(49, 215, 196, 0.15)",
        },
        electric: {
          blue: "#4AA8FF",
          glow: "rgba(74, 168, 255, 0.15)",
        },
        risk: {
          low: "#4ED7A1",
          medium: "#F3B74F",
          high: "#FF6B5B",
          extreme: "#FF3D4F",
          heat: "#FF8A45",
        },
        heatscale: {
          1: "#284C63",
          2: "#347B82",
          3: "#46B7A4",
          4: "#E0C35C",
          5: "#F39A4B",
          6: "#EB5C45",
          7: "#C92F4B",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        level1: "0 2px 8px rgba(0,0,0,0.25)",
        level2: "0 8px 24px rgba(0,0,0,0.35)",
        level3: "0 20px 50px rgba(0,0,0,0.5)",
        tealGlow: "0 0 20px rgba(49, 215, 196, 0.2)",
        heatGlow: "0 0 20px rgba(255, 138, 69, 0.25)",
      },
      animation: {
        pulseSlow: "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shimmer: "shimmer 2s infinite linear",
        float: "float 4s ease-in-out infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};
