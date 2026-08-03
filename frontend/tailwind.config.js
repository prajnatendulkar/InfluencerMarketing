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
          DEFAULT: '#0b1326',
          dim: '#0b1326',
          bright: '#31394d',
          lowest: '#060e20',
          low: '#131b2e',
          container: '#171f33',
          high: '#222a3d',
          highest: '#2d3449',
        },
        'on-surface': {
          DEFAULT: '#dae2fd',
          variant: '#c7c4d7',
        },
        outline: {
          DEFAULT: '#908fa0',
          variant: '#464554',
        },
        primary: {
          DEFAULT: '#c0c1ff',
          on: '#1000a9',
          container: '#8083ff',
          'on-container': '#0d0096',
          fixed: '#e1e0ff',
        },
        secondary: {
          DEFAULT: '#4cd7f6',
          on: '#003640',
          container: '#03b5d3',
          'on-container': '#00424e',
        },
        tertiary: {
          DEFAULT: '#4edea3',
          on: '#003824',
          container: '#00885d',
        },
        error: {
          DEFAULT: '#ffb4ab',
          on: '#690005',
          container: '#93000a',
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
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-hover': '0 12px 40px 0 rgba(192, 193, 255, 0.15)',
        'glow-primary': '0 0 20px rgba(192, 193, 255, 0.35)',
        'glow-secondary': '0 0 20px rgba(76, 215, 246, 0.35)',
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
        'primary-gradient': 'linear-gradient(135deg, #c0c1ff 0%, #8083ff 100%)',
        'secondary-gradient': 'linear-gradient(135deg, #4cd7f6 0%, #03b5d3 100%)',
        'accent-gradient': 'linear-gradient(135deg, #8083ff 0%, #4cd7f6 100%)',
      },
    },
  },
  plugins: [],
}
