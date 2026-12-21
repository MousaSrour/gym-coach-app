import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The code is public anyway. With source maps an error report points at the real line.
  build: { sourcemap: true },
  resolve: { alias: { '@': `${import.meta.dirname}/src` } },
});
