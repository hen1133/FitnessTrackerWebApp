import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "https://ahmedibrahim1.pythonanywhere.com",
        changeOrigin: true,
        secure: false,
      },
    },
  },
})