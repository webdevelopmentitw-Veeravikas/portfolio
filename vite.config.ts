import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    allowedHosts: ['preview-error-fix-f5ec4b803b2c1270.v0.build'],
  },
})
