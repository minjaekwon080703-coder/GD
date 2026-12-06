// Loads noir-deck/data.js and noir-deck/rules.js (written for the browser) into Node,
// so the tests and the balance sim can use the exact same files the game uses.
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../noir-deck/', import.meta.url));

export function loadNoir() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of ['data.js', 'rules.js']) vm.runInContext(readFileSync(dir + f, 'utf8'), ctx, { filename: f });
  // Fresh plain copy of the data each time, so tests can change numbers safely.
  const data = JSON.parse(JSON.stringify(ctx.window.NOIR_DATA));
  return { data, R: ctx.window.NoirRules };
}
