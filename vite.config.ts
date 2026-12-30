import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Relative base: the same build works on GitHub Pages, Vercel or any sub-folder.
export default defineConfig({ base: './', plugins: [react()], build: { assetsInlineLimit: 2048 } })
