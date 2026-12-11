import { readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// Which cards have their own art window (art/cards/card-<card id>.webp). Read when the game starts or builds.
const cardArt = readdirSync(new URL('../art/cards', import.meta.url)).filter((f) => /^card-.+\.webp$/.test(f)).map((f) => f.slice(5, -5));

// Small pictures written into the built code as data: URLs, so the published game
// needs fewer files (the game link holds at most 512). Code must name each path in full.
const INLINE = ['game/kit/clock-hour.png', 'game/kit/clock-minute.png', 'game/nora/candle-lit.webp', 'game/nora/candle-out.webp', 'game/john/shot-empty.webp', 'game/john/shot-full.webp'];
function inlineSmall(): Plugin {
  const uri = (f: string) => `data:image/${f.endsWith('.png') ? 'png' : 'webp'};base64,` + readFileSync(new URL('../art/' + f, import.meta.url)).toString('base64');
  const swap = (code: string) => INLINE.reduce((c, f) => c.split('/' + f).join(uri(f)).split(f).join(uri(f)), code);
  return {
    name: 'inline-small', apply: 'build',
    generateBundle(_o, bundle) {
      for (const b of Object.values(bundle)) {
        if (b.type === 'chunk') b.code = swap(b.code);
        else if (typeof b.source === 'string' && /\.(css|html)$/.test(b.fileName)) b.source = swap(b.source);
      }
    },
  };
}

// The finished art lives one folder up, in darkroom/art/. Serving that folder as the
// "public" folder means the game reads the real images and fonts in place
// (art/blobs/x.webp is served as blobs/x.webp), with no copies to keep in sync.
export default defineConfig({
  base: './',
  define: { __CARD_ART__: JSON.stringify(cardArt) },
  publicDir: '../art',
  plugins: [inlineSmall()],
  build: { outDir: 'dist', emptyOutDir: true },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', setupFiles: ['tests/setup.ts'] },
});
