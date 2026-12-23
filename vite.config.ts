import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base: the build works on any GitHub Pages path.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { rolldownOptions: { input: ['index.html', 'work/daymark/index.html', 'work/tideline/index.html', 'work/fieldnotes/index.html'] } },
})
