/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}', '../shared/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0FAF3',
          100: '#DCF5E4',
          200: '#BBEBC9',
          300: '#8BDCA6',
          400: '#52C77E',
          500: '#16A34A',
          600: '#0E8A3E',
          700: '#0A6E32',
          800: '#095A2B',
          900: '#074923',
          950: '#032617',
          DEFAULT: '#16A34A',
          accent: '#22C55E',
          dark: '#0A5F2A',
          deep: '#026932',
          lime: '#44C624',
          ink: '#14231A',
          night: '#04170D',
          paper: '#FBFCFB',
          mist: '#F3F8F4',
        },
        ink: {
          DEFAULT: '#0A1F13',
          soft: '#3D5247',
          muted: '#667A6D',
        },
        line: '#E3EBE5',
        gold: '#E5B84B',
        ember: '#F6A723',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Ethiopic', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Inter', 'Noto Sans Ethiopic', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(4, 23, 13, 0.04), 0 16px 40px -20px rgba(4, 23, 13, 0.16)',
        lift: '0 2px 4px rgba(4, 23, 13, 0.04), 0 28px 60px -24px rgba(4, 23, 13, 0.28)',
        glow: '0 0 0 1px rgba(22, 163, 74, 0.10), 0 24px 70px -24px rgba(22, 163, 74, 0.45)',
        phone: '0 50px 90px -24px rgba(4, 23, 13, 0.4), 0 18px 36px -14px rgba(4, 23, 13, 0.24)',
        insetline: 'inset 0 1px 0 rgba(255, 255, 255, 0.7)',
      },
      backgroundImage: {
        'brand-sheen': 'linear-gradient(135deg, #026932 0%, #0E8A3E 48%, #22C55E 100%)',
        'night-sheen': 'linear-gradient(145deg, #04170D 0%, #062414 48%, #032617 100%)',
        'paper-sheen': 'linear-gradient(180deg, #FFFFFF 0%, #F5FAF6 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'float-soft': {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-7px) rotate(-0.6deg)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.82)', opacity: '0.55' },
          '70%, 100%': { transform: 'scale(1.5)', opacity: '0' },
        },
        scan: {
          '0%': { transform: 'translateY(-8%)', opacity: '0' },
          '12%': { opacity: '1' },
          '85%': { opacity: '1' },
          '100%': { transform: 'translateY(560%)', opacity: '0' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'page-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'bar-grow': {
          '0%': { transform: 'scaleY(0.15)' },
          '100%': { transform: 'scaleY(1)' },
        },
        'check-pop': {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '65%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
        float: 'float 7s ease-in-out infinite',
        'float-soft': 'float-soft 9s ease-in-out infinite',
        marquee: 'marquee 38s linear infinite',
        'marquee-fast': 'marquee 24s linear infinite',
        shimmer: 'shimmer 1.8s infinite',
        'pulse-ring': 'pulse-ring 2.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        scan: 'scan 2.4s ease-in-out infinite',
        'gradient-x': 'gradient-x 9s ease infinite',
        'page-in': 'page-in 0.5s ease-out both',
        'bar-grow': 'bar-grow 1s cubic-bezier(0.16, 1, 0.3, 1) both',
        'check-pop': 'check-pop 0.55s cubic-bezier(0.16, 1, 0.3, 1) both',
        'spin-slow': 'spin-slow 18s linear infinite',
      },
    },
  },
  plugins: [],
};
