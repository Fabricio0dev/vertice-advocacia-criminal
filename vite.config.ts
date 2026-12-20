import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// BASE_PATH: subpasta onde o site é servido.
// GitHub Pages de projeto → '/vertice-advocacia-criminal/' (definido no workflow).
// Domínio próprio, Netlify ou Cloudflare → '/' (padrão).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  build: { target: 'es2020', chunkSizeWarningLimit: 1200 },
});
