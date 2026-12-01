// © Parker Saussy 2026. Built with React, Vite & MapLibre GL JS.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // maplibre-gl spins up its own web worker at runtime; Vite's dependency
  // pre-bundling rewrites that worker's URL and breaks it, so the package is
  // excluded from the optimizer (see maplibre/maplibre-gl-js#3517).
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
})
