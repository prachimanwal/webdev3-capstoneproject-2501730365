/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        stage: {
          dark: '#0F172A',
          card: '#1E293B',
          crimson: '#E11D48',
          amber: '#F59E0B',
        },
      },
    },
  },
  plugins: [],
};
