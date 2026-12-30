import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'


// https://vite.dev/config/

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true
    },
  proxy: {
    '/api': 'http://backend:8000',
    '/media':'http://backend:8000',
  },
},
})
