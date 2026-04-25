/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FFCD00',
          dark: '#E6B800',
        },
        bg: {
          dark: '#0F172A',
          card: 'rgba(30, 41, 59, 0.7)',
        },
        text: {
          main: '#F8FAFC',
          muted: '#94A3B8',
        },
        accent: '#38BDF8',
        glass: 'rgba(255, 255, 255, 0.05)',
        border: 'rgba(255, 255, 255, 0.1)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
