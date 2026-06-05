/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        bg: {
          primary: '#0a0e1a',
          secondary: '#111827',
          card: '#1a1f35',
          hover: '#222845',
        },
        fire: {
          DEFAULT: '#ff4d2a',
          light: '#ff7a5c',
          dark: '#cc3d22',
        },
        frost: {
          DEFAULT: '#00d4ff',
          light: '#5ce5ff',
          dark: '#00a8cc',
        },
        nature: {
          DEFAULT: '#2aff6e',
          light: '#5cff8c',
          dark: '#22cc58',
        },
        shadow: {
          DEFAULT: '#a855f7',
          light: '#c084fc',
          dark: '#8636d6',
        },
        gold: '#fbbf24',
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        body: ['Noto Sans SC', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'slide-in': 'slide-in 0.5s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
        'flicker': 'flicker 0.15s infinite',
        'marquee': 'marquee 30s linear infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'flicker': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        'marquee': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
      backgroundImage: {
        'shimmer-gradient': 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
      },
    },
  },
  plugins: [],
};
