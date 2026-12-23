import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// The build's CSS minifier writes `border-image: none` out as an empty value, which browsers drop (Dec 22: the phone slip
// and the cat's burned scrap fell back to the plain tag in the published game only). `border-image-source: none` survives.
test('no style sheet uses border-image: none without !important', () => {
  const dir = new URL('../src/ui/', import.meta.url);
  const bad = readdirSync(dir).filter((f) => f.endsWith('.css') && /border-image:\s*none\s*[;}]/.test(readFileSync(new URL(f, dir), 'utf8')));
  expect(bad).toEqual([]);
});

// A style sheet's `url(game/...)` is looked up beside the built sheet (assets/game/...), where nothing is; `/game/...` is
// rewritten by the build (Dec 23: Ray's and Nora's DRAW ONE object was missing in the published game only).
test('every picture path in a style sheet starts with a slash', () => {
  const dir = new URL('../src/ui/', import.meta.url);
  const bad = readdirSync(dir).filter((f) => f.endsWith('.css') && /url\(['"]?game\//.test(readFileSync(new URL(f, dir), 'utf8')));
  expect(bad).toEqual([]);
});
