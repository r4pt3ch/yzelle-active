/** @type {import('tailwindcss').Config} */
// Brand colours are CSS variables (see src/styles/index.css),
// so light and dark themes switch without changing any component.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        ink: 'rgb(var(--c-text) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        'on-accent': 'rgb(var(--c-on-accent) / <alpha-value>)',
        gold: 'rgb(var(--c-highlight) / <alpha-value>)',
        'gold-text': 'rgb(var(--c-highlight-text) / <alpha-value>)',
        line: 'rgb(var(--c-border) / <alpha-value>)',
        brand: {
          offwhite: '#F7F4EC',
          stone: '#D9D4C8',
          olive: '#4E5548',
          charcoal: '#2B2B2B',
          black: '#111111',
          gold: '#C5A46D',
          'gold-deep': '#8A6A33',
        },
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        field: '12px',
      },
      letterSpacing: {
        brand: '0.18em',
      },
    },
  },
  plugins: [],
};
