import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // works on github.io/topsaule/ and on an own domain without a rebuild
  plugins: [react(), tailwindcss()],
  assetsInclude: ['**/*.glb'],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
});
