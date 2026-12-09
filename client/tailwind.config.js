/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary brand scale (replaces Tailwind's default indigo so every existing indigo-* utility picks it up)
        indigo: {
          50: '#f3f2ff',
          100: '#e9e7ff',
          200: '#d5d1ff',
          300: '#b8b0ff',
          400: '#968aff',
          500: '#7a68fb',
          600: '#5f48f0',
          700: '#4e39d6',
          800: '#412fad',
          900: '#372b88',
          950: '#201a54',
        },
        // Deep navy surfaces used for the sidebar, hero and dark cards
        ink: {
          50: '#f3f5fb',
          100: '#e3e7f3',
          200: '#c6cde4',
          300: '#9aa5c9',
          400: '#6b78a3',
          500: '#4a577f',
          600: '#343f63',
          700: '#252e4d',
          800: '#182039',
          900: '#0e1426',
          950: '#080c1a',
        },
        brand: {
          indigo: '#5f48f0',
          'indigo-light': '#7a68fb',
          'indigo-dark': '#4e39d6',
          'indigo-50': '#f3f2ff',
          'indigo-100': '#e9e7ff',
          emerald: '#10b981',
          'emerald-50': '#ecfdf5',
          amber: '#f59e0b',
          'amber-50': '#fffbeb',
          rose: '#f43f5e',
          'rose-50': '#fff1f2',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(16, 24, 40, 0.05)',
        '2xs': '0 1px 1px 0 rgba(16, 24, 40, 0.04)',
        soft: '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.06)',
        lift: '0 12px 28px -8px rgba(16, 24, 40, 0.14), 0 4px 8px -4px rgba(16, 24, 40, 0.06)',
        glow: '0 0 0 1px rgba(122, 104, 251, 0.25), 0 20px 50px -12px rgba(95, 72, 240, 0.45)',
        'card-subtle': '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.06)',
        'card-hover': '0 12px 28px -8px rgba(16, 24, 40, 0.14), 0 4px 8px -4px rgba(16, 24, 40, 0.06)',
      },
      animation: {
        'pulse-subtle': 'pulseSubtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 7s ease-in-out infinite',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        wave: 'wave 1.2s ease-in-out infinite',
      },
      keyframes: {
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
    },
  },
  plugins: [],
};
