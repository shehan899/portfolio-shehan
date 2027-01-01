import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import {resolve} from 'node:path'
import {portfolioSnapshotPlugin} from './scripts/portfolioSnapshotPlugin.js'
import { createContactHandler } from './server/contact.js'

export default defineConfig(({ mode, command }) => {
  const pub=loadEnv(mode,process.cwd(),'VITE_SUPABASE_')
  function mount(server) {
    const env = loadEnv(mode, process.cwd(), ['CONTACT_', 'RESEND_'])
    env.CONTACT_ORIGINS ||= 'http://localhost:5173,http://localhost:4187,http://localhost:4173'
    server.middlewares.use(createContactHandler(env))
  }
  return {
    plugins: [
      react(),
      portfolioSnapshotPlugin({build:command==='build',url:(pub.VITE_SUPABASE_URL||'').replace(/\/$/,''),key:pub.VITE_SUPABASE_PUBLISHABLE_KEY||''}),
      { name: 'portfolio-contact', configureServer: mount, configurePreviewServer: mount },
    ],
    base: './',
    build: {rolldownOptions: {input: {portfolio: resolve(import.meta.dirname,'index.html'), admin: resolve(import.meta.dirname,'admin/index.html'), quick: resolve(import.meta.dirname,'quick/index.html'), seasons: resolve(import.meta.dirname,'seasons/index.html')}}},
  }
})
