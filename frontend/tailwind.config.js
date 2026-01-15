/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#1a1f3a',
          light: '#2d3556',
        },
        accent: {
          DEFAULT: '#ff6b6b',
          secondary: '#4ecdc4',
        },
      },
    },
  },
  plugins: [],
}