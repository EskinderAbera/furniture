import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Relative base + HashRouter = works on any GitHub Pages path
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
