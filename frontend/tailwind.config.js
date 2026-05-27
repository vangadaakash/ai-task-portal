/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      colors: {
        dark: {
          bg: '#0F172A', // Slate 900
          card: 'rgba(30, 41, 59, 0.4)', // Slate 800 with transparency
          border: 'rgba(255, 255, 255, 0.08)',
        },
        brand: {
          indigo: '#6366F1',
          violet: '#8B5CF6',
          success: '#10B981',
          danger: '#EF4444',
          warning: '#F59E0B',
          sapphire: '#3B82F6',
        }
      },
      backdropBlur: {
        glass: '16px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
