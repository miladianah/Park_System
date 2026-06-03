/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: '#ec4899',
          'pink-light': '#f9a8d4',
          'pink-dark': '#be185d',
          purple: '#a855f7',
          'purple-light': '#c084fc',
          'purple-dark': '#7c3aed',
        }
      }
    }
  },
  plugins: []
};
