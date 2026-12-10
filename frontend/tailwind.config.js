// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        arcade: {
          deep: '#020D18',        // Sfondo profondo
          navy: '#17324D',        // Pannelli navy (card, header, nav)
          'navy-light': '#1F4266',// Hover su pannelli / bordi secondari
          border: '#254B73',      // Bordi sottili navy
          primary: '#3C7FC7',     // Blu primario
          'primary-hover': '#4D8FD6',
          accent: '#18A6A1',      // Accento teal
          'accent-hover': '#1FBDB7',
          text: '#EAF5FF',        // Testo principale
          muted: '#A9C0D8',       // Testo secondario
        },
      },
    },
  },
  plugins: [],
};