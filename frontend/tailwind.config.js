/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { red: '#e5271c', dark: '#1a1a2e' }
      }
    }
  },
  plugins: []
}
