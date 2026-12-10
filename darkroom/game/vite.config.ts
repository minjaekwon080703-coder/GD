import { readdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// Which cards have their own art window (art/cards/card-<card id>.webp). Read when the game starts or builds.
const cardArt = readdirSync(new URL('../art/cards', import.meta.url)).filter((f) => /^card-.+\.webp$/.test(f)).map((f) => f.slice(5, -5));

// The finished art lives one folder up, in darkroom/art/. Serving that folder as the
// "public" folder means the game reads the real images and fonts in place
// (art/blobs/x.webp is served as blobs/x.webp), with no copies to keep in sync.
export default defineConfig({
  base: './',
  define: { __CARD_ART__: JSON.stringify(cardArt) },
  publicDir: '../art',
  build: { outDir: 'dist', emptyOutDir: true },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', setupFiles: ['tests/setup.ts'] },
});
