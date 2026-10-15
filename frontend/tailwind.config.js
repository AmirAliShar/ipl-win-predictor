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
        cricket: {
          dark: '#080E1E',
          navy: '#0E172A',
          card: '#16223B',
          cardLight: '#1E2D4A',
          border: '#243456',
          emerald: '#10B981',
          emeraldLight: '#34D399',
          gold: '#F59E0B',
          goldLight: '#FBBF24',
          accent: '#3B82F6',
          danger: '#EF4444'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
