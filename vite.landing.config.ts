import { existsSync, readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Build do site do domínio: gera dist-landing/index.html e dist-landing/ferramentas/.
const comoIndex: Plugin = {
  name: 'landing-como-index',
  enforce: 'post',
  generateBundle(_, bundle) {
    bundle['landing.html'].fileName = 'index.html'
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), comoIndex],
  build: {
    outDir: 'dist-landing',
    rollupOptions: {
      input: ['landing.html', 'ferramentas/index.html', ...readdirSync('ferramentas').map((p) => `ferramentas/${p}/index.html`).filter((p) => existsSync(p))],
      output: { manualChunks: { motion: ['framer-motion'] } },
    },
  },
})
