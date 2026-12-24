import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { afterlight } from './scripts/afterlight.ts'

// Relative base: the build works on any GitHub Pages path.
export default defineConfig({
  base: './',
  plugins: [react(), afterlight()],
  build: {
    rolldownOptions: {
      input: ['index.html', 'afterlight/index.html', 'work/daymark/index.html', 'work/tideline/index.html', 'work/fieldnotes/index.html', 'work/steadline/index.html'],
    },
  },
})
