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
        // Legendas: um tom abaixo de #64748B para passar de 4,5:1 também sobre cinza claro
        slate: { 500: '#5A687D' },
        danger: '#E11D48',
        warn: '#D97706',
        // emerald-700: texto branco sobre o botão passa de 4,5:1
        ok: '#047857',
        tech: '#2563EB',
      },
    },
  },
  plugins: [],
}
