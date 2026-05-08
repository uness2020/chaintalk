/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0f1117',
          secondary: '#161920',
          tertiary: '#1e2128',
          elevated: '#252830',
          overlay: '#2d3039',
        },
        brand: {
          blue: '#3b82f6',
          blue2: '#2563eb',
          green: '#22c55e',
          amber: '#f59e0b',
          red: '#ef4444',
          purple: '#8b5cf6',
        },
        text: {
          primary: '#f0f2f7',
          secondary: '#c8cdd8',
          muted: '#8892a4',
          faint: '#5c6475',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderColor: {
        DEFAULT: '#2d3039',
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '20px',
      },
    },
  },
  plugins: [],
}
