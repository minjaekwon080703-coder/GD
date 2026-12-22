import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// The build's CSS minifier writes `border-image: none` out as an empty value, which browsers drop (Dec 22: the phone slip
// and the cat's burned scrap fell back to the plain tag in the published game only). `border-image-source: none` survives.
test('no style sheet uses border-image: none without !important', () => {
  const dir = new URL('../src/ui/', import.meta.url);
  const bad = readdirSync(dir).filter((f) => f.endsWith('.css') && /border-image:\s*none\s*[;}]/.test(readFileSync(new URL(f, dir), 'utf8')));
  expect(bad).toEqual([]);
});
