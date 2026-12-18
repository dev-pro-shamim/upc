import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-poppins)", "Poppins", "system-ui", "sans-serif"],
      },
      colors: {
        navy: {
          900: "#0A2540",
          800: "#10355A",
          700: "#1A4B7C",
        },
      },
    },
  },
  plugins: [],
};

export default config;
