import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--studio-background) / <alpha-value>)",
        foreground: "hsl(var(--studio-foreground) / <alpha-value>)",
        card: {
          DEFAULT: "hsl(var(--studio-card) / <alpha-value>)",
          foreground: "hsl(var(--studio-card-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--studio-popover) / <alpha-value>)",
          foreground: "hsl(var(--studio-popover-foreground) / <alpha-value>)",
        },
        primary: {
          DEFAULT: "hsl(var(--studio-primary) / <alpha-value>)",
          foreground: "hsl(var(--studio-primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--studio-secondary) / <alpha-value>)",
          foreground: "hsl(var(--studio-secondary-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--studio-muted) / <alpha-value>)",
          foreground: "hsl(var(--studio-muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--studio-accent) / <alpha-value>)",
          foreground: "hsl(var(--studio-accent-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--studio-destructive) / <alpha-value>)",
          foreground: "hsl(var(--studio-destructive-foreground) / <alpha-value>)",
        },
        border: "hsl(var(--studio-border) / <alpha-value>)",
        input: "hsl(var(--studio-input) / <alpha-value>)",
        ring: "hsl(var(--studio-ring) / <alpha-value>)",
        brand: {
          primary: "#1255A0",
          navy: "#102D5C",
          orange: "#F69A0B",
          light: "#B7D9F5",
          soft: "#EAF3FC",
          pale: "#F5F9FF",
          cream: "#FFF5DF",
          yellow: "#FFC83D",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          soft: "#F5F7FA",
        },
        ink: {
          DEFAULT: "#172B4D",
          secondary: "#64748B",
          muted: "#94A3B8",
        },
        line: "#E5EAF1",
        success: "#16A36A",
        warning: "#F59E0B",
        danger: "#DC3545",
      },
      fontFamily: {
        body: ["var(--font-inter)", '"Inter"', "system-ui", "sans-serif"],
        headline: ["var(--font-plus-jakarta-sans)", '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        code: ["monospace"],
        heading: ["var(--font-plus-jakarta-sans)", '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", '"Space Grotesk"', "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", '"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
        xl: "16px",
      },
      boxShadow: {
        soft: "0 2px 10px -2px rgba(16, 45, 92, 0.06), 0 4px 24px -4px rgba(16, 45, 92, 0.05)",
        lift: "0 12px 32px -8px rgba(16, 45, 92, 0.14)",
        search: "0 16px 48px -12px rgba(16, 45, 92, 0.18)",
      },
      maxWidth: {
        container: "1280px",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out",
        shimmer: "shimmer 1.6s infinite linear",
      },
    },
  },
  plugins: [],
};

export default config;
