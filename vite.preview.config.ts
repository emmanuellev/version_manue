// Build « une seule page » pour tester l'app dans un lien privé (sans PWA).
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({ plugins: [react(), viteSingleFile()],
  resolve: { alias: { 'virtual:pwa-register': '/src/stubs/pwa-register.ts' } }, build: { outDir: 'dist-test' } })
