import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This project is published at https://<username>.github.io/mty-tech/
export default defineConfig({
  base: '/mty-tech/',
  plugins: [react()],
})
