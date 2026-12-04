/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: '#090D16',
        danger: '#EF4444',
        warn: '#F59E0B',
        ok: '#10B981',
        tech: '#3B82F6',
      },
    },
  },
  plugins: [],
}
