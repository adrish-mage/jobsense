/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172522",
        muted: "#6d7975",
        accent: "#147a68",
        "accent-dark": "#0d5e51",
        canvas: "#f8f9f7",
        line: "#e6eae7",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "ui-sans-serif", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 12px rgba(23, 37, 34, 0.035)",
        elevated: "0 12px 32px rgba(23, 37, 34, 0.08)",
      },
    },
  },
  plugins: [],
};
