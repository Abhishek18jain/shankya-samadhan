import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (
            id.includes('/react/') ||
            id.includes('\\react\\') ||
            id.includes('/react-dom/') ||
            id.includes('\\react-dom\\') ||
            id.includes('/scheduler/') ||
            id.includes('\\scheduler\\')
          ) {
            return 'react-vendor';
          }
          if (
            id.includes('/react-router') ||
            id.includes('\\react-router')
          ) {
            return 'router-vendor';
          }
          if (
            id.includes('/lucide-react/') ||
            id.includes('\\lucide-react\\')
          ) {
            return 'icons-vendor';
          }
          return undefined;
        },
      },
    },
  },
});
