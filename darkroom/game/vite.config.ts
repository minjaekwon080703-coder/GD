import { defineConfig } from 'vitest/config';

// The finished art lives one folder up, in darkroom/art/. Serving that folder as the
// "public" folder means the game reads the real images and fonts in place
// (art/blobs/x.webp is served as blobs/x.webp), with no copies to keep in sync.
export default defineConfig({
  base: './',
  publicDir: '../art',
  build: { outDir: 'dist', emptyOutDir: true },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
