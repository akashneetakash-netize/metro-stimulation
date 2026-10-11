/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        metro: {
          bg: '#E7E6EF',
          card: 'rgba(255, 255, 255, 0.86)',
          cardSolid: '#FFFFFF',
          ink: '#14151C',
          muted: '#6C6E82',
          hair: '#E3E2EC',
          blue: '#2F6BEB',
          green: '#14A06A',
          amber: '#F2B53A',
          dark: '#2C2F3D',
          chip: '#F4F3F9',
        }
      },
      fontFamily: {
        display: ['Archivo', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      }
    },
  },
  plugins: [],
}
