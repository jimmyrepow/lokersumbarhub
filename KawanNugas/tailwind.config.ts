/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#142746",
          cream: "#FFF5DF",
          yellow: "#FFC83D",
          orange: "#F27A35",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 14px 32px rgba(20,39,70,0.10)",
        lift: "0 26px 60px rgba(20,39,70,0.14)",
      },
    },
  },
  plugins: [],
};
