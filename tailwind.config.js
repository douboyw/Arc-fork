/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        arc: {
          bg: '#1C1C1E',
          sidebar: '#2C2C2E',
          hover: '#3A3A3C',
          active: '#48484A',
          text: '#FFFFFF',
          'text-secondary': '#98989D',
          accent: '#007AFF',
          'accent-hover': '#0051D5',
          boost: '#FF6B00',
          space: {
            personal: '#007AFF',
            work: '#FF3B30',
            research: '#34C759',
            shopping: '#FF9500',
          }
        }
      },
      animation: {
        'slide-in': 'slideIn 0.2s ease-out',
        'fade-in': 'fadeIn 0.15s ease-out',
        'bounce-in': 'bounceIn 0.3s ease-out',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '50%': { transform: 'scale(1.02)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
