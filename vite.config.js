import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    open: false,
    watch: {
      ignored: ['**/_source/**', '**/dist/**', '**/node_modules/**']
    }
  }
})
