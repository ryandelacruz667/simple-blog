import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Relative base works on GitHub project pages (user.github.io/repo-name/)
  // without hard-coding the repo name. Override with VITE_BASE_PATH if needed.
  return {
    base: env.VITE_BASE_PATH || './',
    plugins: [react(), tailwindcss()],
  }
})
