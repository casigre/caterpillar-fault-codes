import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/caterpillar-fault-codes/', // Reemplaza con el nombre de tu repositorio en GitHub
})
