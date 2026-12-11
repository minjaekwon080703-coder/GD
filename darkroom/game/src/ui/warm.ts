// Fights and scenes paint dozens of small pictures (puppet pieces, card art, the thug's backdrop rig). On the game
// link each is its own request, so the first fight of a night used to pop in piece by piece. warm() fetches and
// decodes them in the background while the player is still on the map, a few at a time, so the fight shows at once.
const seen = new Set<string>();
const queue: string[] = [];
let running = 0;
const RX = /(?:blobs|game|cards)\/[\w./-]+?\.(?:webp|png|jpg)/g;

/** Queue every picture path found in these strings (HTML, or anything JSON can show). */
export function warm(...from: unknown[]): void {
  for (const s of from) {
    const text = typeof s === 'string' ? s : JSON.stringify(s);
    for (const m of text.matchAll(RX)) if (!seen.has(m[0])) { seen.add(m[0]); queue.push(m[0]); }
  }
  pump();
}
function pump(): void {
  while (running < 4 && queue.length) {
    const img = new Image(); img.decoding = 'async'; img.src = queue.shift()!; running++;
    const next = (): void => { running--; setTimeout(pump, 0); };
    img.decode().then(next, next);
  }
}
