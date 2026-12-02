import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: { alias: { 'papercraft/': fileURLToPath(new URL('./src/vendor/papercraft/', import.meta.url)) } },
  base: './',
  publicDir: false,
  build: { chunkSizeWarningLimit: 1500, target: 'es2022' },
  test: { include: ['tests/unit/**/*.test.js'] },
});
