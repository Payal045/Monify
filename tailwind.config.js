// tailwind.config.js
module.exports = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    // ...
  ],
  theme: {
    extend: {
      borderRadius: { '2xl': '1rem' },
      boxShadow: { 'card': '0 10px 30px rgba(16,24,40,0.08)' }
    }
  },
  plugins: [],
}
