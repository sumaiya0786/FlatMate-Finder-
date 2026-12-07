/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#effaf6',
          100: '#d6f3e7',
          200: '#afe5d0',
          500: '#1f9d78',
          600: '#157f60',
          700: '#126650',
          900: '#0d3d31',
        },
        sand: {
          50: '#fbf9f5',
          100: '#f4efe6',
          200: '#e7dfd0',
        },
      },
      fontFamily: {
        display: ['"Iowan Old Style"', '"Palatino Linotype"', 'Palatino', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
