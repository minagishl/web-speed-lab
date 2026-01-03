import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: 'dist/server',
    emptyOutDir: true,
    ssr: true,
    rollupOptions: {
      input: resolve(__dirname, 'src/server/index.ts'),
      external: ['hono', '__STATIC_CONTENT_MANIFEST'],
      output: {
        format: 'es',
        entryFileNames: 'index.js'
      }
    },
    target: 'esnext'
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src/server')
    }
  },
  ssr: {
    target: 'webworker',
    noExternal: true
  }
});
