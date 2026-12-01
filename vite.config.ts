import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const detectedBase =
  repositoryName && !repositoryName.endsWith('.github.io') ? `/${repositoryName}/` : '/'
const base = process.env.BASE_PATH ?? detectedBase

// https://vite.dev/config/
export default defineConfig({
  base: base.endsWith('/') ? base : `${base}/`,
  plugins: [react(), tailwindcss()],
})
