import { defineConfig } from 'vite';

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'react',
  },
  server: {
    port: 4200,
    strictPort: false,
    proxy: {
      '/employee': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/sprint': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/tasks': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4300,
  },
});
