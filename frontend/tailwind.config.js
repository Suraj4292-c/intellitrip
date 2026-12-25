/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff9ff',
          100: '#def2ff',
          200: '#b6e6ff',
          300: '#75d4ff',
          400: '#2cbeff',
          500: '#00a3f5',
          600: '#0081d1',
          700: '#0067a9',
          800: '#00568c',
          900: '#054974',
          950: '#032e4d',
        },
        sunset: {
          400: '#ff8a5c',
          500: '#ff6b35',
          600: '#f24405',
        },
      },
      fontFamily: {
        display: ['"Clash Display"', '"Sora"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 8px 40px -12px rgba(0, 163, 245, 0.45)',
        card: '0 2px 20px -4px rgba(15, 23, 42, 0.08)',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, rgba(3,46,77,0.85) 0%, rgba(0,86,140,0.65) 50%, rgba(255,107,53,0.35) 100%)',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out both',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(16px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        float: { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } },
      },
    },
  },
  plugins: [],
};
