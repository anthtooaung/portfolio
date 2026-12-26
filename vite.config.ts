import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { copyFileSync, mkdirSync } from 'node:fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'published-content',
    apply: 'build',
    writeBundle({ dir }) {
      const data = path.resolve(dir ?? 'dist', 'data')
      mkdirSync(data, { recursive: true })
      copyFileSync('shared/data/site.json', path.join(data, 'site.json'))
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
