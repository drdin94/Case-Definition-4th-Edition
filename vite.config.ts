import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import offline from './pwa/plugin.mjs';

// Relative base so the built site works on any GitHub Pages path (user or project site).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), offline()],
});
