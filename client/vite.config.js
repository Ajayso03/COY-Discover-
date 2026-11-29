import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/feed': 'http://localhost:5000',
      '/swipe': 'http://localhost:5000',
      '/matches': 'http://localhost:5000',
      '/me': 'http://localhost:5000',
      '/health': 'http://localhost:5000',
    },
  },
});
