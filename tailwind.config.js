/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: '#03060D',
        navy: '#07111F',
        starlight: '#F5F7FA',
        muted: '#A7B3C2',
        ice: '#8DD8F8',
        silver: '#BFC7D1',
        atmosphere: '#4DA8FF',
        solar: '#FFB547',
      },
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
