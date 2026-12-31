import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import releases from './api/releases.js'

function mountReleaseApi(server: { middlewares: import('vite').Connect.Server }) {
  server.middlewares.use('/api/releases', releases)
}

export default defineConfig({
  build: {
    rolldownOptions: { input: ['index.html', 'downloads.html'] },
  },
  plugins: [react(), tailwindcss(), {
    name: 'jm-releases',
    configureServer: mountReleaseApi,
    configurePreviewServer: mountReleaseApi,
  }],
})
