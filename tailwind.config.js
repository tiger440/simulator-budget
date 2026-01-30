/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        hess: {
          gold: '#FFD700',
          dark: '#1a1a2e',
          purple: '#6366f1',
        }
      }
    },
  },
  plugins: [],
}
