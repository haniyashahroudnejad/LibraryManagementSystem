/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef7f4',
          100: '#d7ece3',
          400: '#3f9d80',
          500: '#2f8a6e',
          600: '#23725a',
          700: '#1c5b48',
        },
        ink: {
          950: '#05060f',
          900: '#090a18',
          800: '#0e1024',
          700: '#141634',
        },
        neon: {
          purple: '#a855f7',
          purple2: '#7c3aed',
          pink: '#f472b6',
          pink2: '#ec4899',
          blue: '#38bdf8',
          blue2: '#3b82f6',
          turquoise: '#2dd4bf',
          gold: '#fbbf24',
          orange: '#fb923c',
        },
      },
      fontFamily: {
        sans: ['Vazirmatn', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-purple': '0 0 20px rgba(168,85,247,0.45), 0 0 60px rgba(168,85,247,0.15)',
        'glow-pink': '0 0 20px rgba(244,114,182,0.45), 0 0 60px rgba(244,114,182,0.15)',
        'glow-blue': '0 0 20px rgba(56,189,248,0.45), 0 0 60px rgba(56,189,248,0.15)',
        'glow-turquoise': '0 0 20px rgba(45,212,191,0.45), 0 0 60px rgba(45,212,191,0.15)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(1.5deg)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: 0.55, filter: 'blur(18px)' },
          '50%': { opacity: 1, filter: 'blur(26px)' },
        },
        drift: {
          '0%': { transform: 'translate(0,0)' },
          '100%': { transform: 'translate(-40px,-60px)' },
        },
        ring: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(-8deg)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        floatSlow: 'floatSlow 4s ease-in-out infinite',
        pulseGlow: 'pulseGlow 3.5s ease-in-out infinite',
        drift: 'drift 30s linear infinite alternate',
        ring: 'ring 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
