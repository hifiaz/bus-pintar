import { defineConfig } from 'vite';

// base './' supaya hasil build bisa dibuka dari aset lokal (Capacitor / WebView)
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1500,
  },
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
});
