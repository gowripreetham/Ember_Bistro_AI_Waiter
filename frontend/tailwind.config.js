/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx}', './components/**/*.{js,jsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cream: '#FAF6F0',
        ember: '#C4432B',
        'ember-dark': '#9E3422',
        brown: '#2C1810',
        'brown-muted': '#5C4033',
        card: '#FFFFFF'
      },
      fontFamily: {
        sans: ['System']
      },
      boxShadow: {
        card: '0 2px 12px rgba(44, 24, 16, 0.08)',
        lift: '0 8px 24px rgba(44, 24, 16, 0.12)'
      }
    }
  },
  plugins: []
}
