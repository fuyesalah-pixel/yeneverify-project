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
      },
      backgroundImage: {
        'brand-sheen': 'linear-gradient(135deg, #026932 0%, #0E8A3E 48%, #22C55E 100%)',
        'night-sheen': 'linear-gradient(145deg, #04170D 0%, #062414 48%, #032617 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'page-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        'page-in': 'page-in 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
