/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: 'rgb(var(--color-surface) / <alpha-value>)',
          dim: 'rgb(var(--color-surface-dim) / <alpha-value>)',
          bright: 'rgb(var(--color-surface-high) / <alpha-value>)',
          lowest: 'rgb(var(--color-surface-lowest) / <alpha-value>)',
          low: 'rgb(var(--color-surface-low) / <alpha-value>)',
          container: 'rgb(var(--color-surface-container) / <alpha-value>)',
          high: 'rgb(var(--color-surface-high) / <alpha-value>)',
          highest: 'rgb(var(--color-surface-highest) / <alpha-value>)',
        },
        'on-surface': {
          DEFAULT: 'rgb(var(--color-on-surface) / <alpha-value>)',
          variant: 'rgb(var(--color-on-surface-variant) / <alpha-value>)',
        },
        outline: {
          DEFAULT: 'rgb(var(--color-outline) / <alpha-value>)',
          variant: 'rgb(var(--color-outline-variant) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--color-primary) / <alpha-value>)',
          on: 'rgb(var(--color-primary-on) / <alpha-value>)',
          container: 'rgb(var(--color-primary-container) / <alpha-value>)',
          'on-container': 'rgb(var(--color-primary-on-container) / <alpha-value>)',
          fixed: 'rgb(var(--color-primary-container) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--color-secondary) / <alpha-value>)',
          on: 'rgb(var(--color-secondary-on) / <alpha-value>)',
          container: 'rgb(var(--color-secondary-container) / <alpha-value>)',
          'on-container': 'rgb(var(--color-secondary-on) / <alpha-value>)',
        },
        tertiary: {
          DEFAULT: 'rgb(var(--color-tertiary) / <alpha-value>)',
          on: 'rgb(var(--color-surface-lowest) / <alpha-value>)',
          container: 'rgb(var(--color-tertiary) / 0.2)',
        },
        error: {
          DEFAULT: 'rgb(var(--color-error) / <alpha-value>)',
          on: 'rgb(var(--color-surface-lowest) / <alpha-value>)',
          container: 'rgb(var(--color-error) / 0.2)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        'sm': '0.25rem',
        'DEFAULT': '0.5rem',
        'md': '0.75rem',
        'lg': '1rem',
        'xl': '1.5rem',
      },
      boxShadow: {
        'glass': 'var(--card-shadow)',
        'glass-hover': '0 12px 40px 0 rgb(var(--color-primary) / 0.15)',
        'glow-primary': '0 0 20px rgb(var(--color-primary) / 0.35)',
        'glow-secondary': '0 0 20px rgb(var(--color-secondary) / 0.35)',
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgb(var(--color-surface-container) / 0.8) 0%, rgb(var(--color-surface-container) / 0.4) 100%)',
        'primary-gradient': 'linear-gradient(135deg, rgb(var(--color-primary)) 0%, rgb(var(--color-secondary)) 100%)',
        'secondary-gradient': 'linear-gradient(135deg, rgb(var(--color-secondary)) 0%, rgb(var(--color-tertiary)) 100%)',
        'accent-gradient': 'linear-gradient(135deg, rgb(var(--color-primary)) 0%, rgb(var(--color-secondary)) 100%)',
      },
    },
  },
  plugins: [],
}
