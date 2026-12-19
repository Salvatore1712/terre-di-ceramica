import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    //le richieste a /api e /immagini vengono girate al server Express
    proxy: {
      "/api": "http://localhost:3001",
      "/immagini": "http://localhost:3001",
    }
  }
})
