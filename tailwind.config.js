/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#2F5BEA",
          50: "#EFF4FE",
          100: "#DBE6FD",
          200: "#BFD3FB",
          300: "#93B7F8",
          400: "#6195F3",
          500: "#2F5BEA",
          600: "#2548BC",
          700: "#1C368E",
          800: "#13245E",
          900: "#0A1331",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F5F6F8",
          canvas: "#F8F9FB",
          track: "#EBEDF0",
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#5F6368",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#1A1A1A",
        },
        border: {
          DEFAULT: "#E3E5E8",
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
