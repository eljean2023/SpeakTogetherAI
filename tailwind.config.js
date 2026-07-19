/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#d9e6ff',
          200: '#b8d0ff',
          300: '#8bb0ff',
          400: '#5c8bff',
          500: '#3866ff',
          600: '#2447f0',
          700: '#1c37c4',
          800: '#1c319b',
          900: '#1c2f79',
        },
      },
    },
  },
  plugins: [],
};
