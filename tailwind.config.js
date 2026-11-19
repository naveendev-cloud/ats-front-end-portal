/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#E02B20",
          50: "#FEF2F2",
          100: "#FEECEB",
          200: "#FECDCA",
          300: "#FDA29B",
          400: "#F04438",
          500: "#E02B20",
          600: "#C5221F",
          700: "#B42318",
          800: "#912018",
          900: "#7A271A",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F8F9FA",
          50: "#FAFAFA",
          100: "#F4F4F6",
          200: "#E5E7EB",
          300: "#D1D5DB",
          400: "#9CA3AF",
          500: "#6B7280",
          600: "#4B5563",
          700: "#374151",
          800: "#1F2937",
          900: "#111827",
        },
        border: {
          DEFAULT: "#E5E7EB",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
