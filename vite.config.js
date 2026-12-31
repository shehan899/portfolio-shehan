import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { createContactHandler } from './server/contact.js'

export default defineConfig(({ mode }) => {
  function mount(server) {
    const env = loadEnv(mode, process.cwd(), ['CONTACT_', 'RESEND_'])
    env.CONTACT_ORIGINS ||= 'http://localhost:5173,http://localhost:4187,http://localhost:4173'
    server.middlewares.use(createContactHandler(env))
  }
  return {
    plugins: [
      react(),
      { name: 'portfolio-contact', configureServer: mount, configurePreviewServer: mount },
    ],
    base: './',
  }
})
