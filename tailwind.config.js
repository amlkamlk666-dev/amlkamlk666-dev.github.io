/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cosmos: {
          black: '#0a0a0f',
          dark: '#0d1117',
          card: 'rgba(255,255,255,0.04)',
          border: 'rgba(255,255,255,0.08)',
        },
        stellar: {
          blue: '#6366f1',
          purple: '#a855f7',
          gold: '#f59e0b',
          pink: '#ec4899',
        },
      },
      fontFamily: {
        serif: ['Times New Roman', 'Noto Serif SC', 'serif'],
        sans: ['Times New Roman', 'Noto Sans SC', 'sans-serif'],
      },
 keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s ease forwards',
      },
    },
  },
  plugins: [],
}
