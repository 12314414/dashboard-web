/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        page: "#F8FAFC",
        ink: "#0F172A",
        sub: "#64748B",
        muted: "#94A3B8",
        brand: {
          DEFAULT: "#4F46E5",
          hover: "#4338CA",
        },
        ok: "#10B981",
        warn: "#F59E0B",
      },
      borderRadius: {
        card: "1.25rem",
        chip: "0.5rem",
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(0,0,0,0.05)",
        lift: "0 10px 30px -6px rgba(79,70,229,0.18)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "PingFang SC", "Microsoft YaHei", "sans-serif"],
      },
    },
  },
  plugins: [],
};
