/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070E1D',
          900: '#0B162C',
          800: '#132240',
          700: '#1C3158',
        },
        electric: {
          500: '#2563EB',
          600: '#1D4ED8',
          400: '#3B82F6',
        },
        cyanbrand: {
          500: '#06B6D4',
          400: '#22D3EE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
        elevated: '0 8px 24px -4px rgba(11, 22, 44, 0.08)',
      },
    },
  },
  plugins: [],
};
