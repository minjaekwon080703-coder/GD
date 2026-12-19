// Every card picture (art/cards/card-<card id>.webp) written into the code as a data: URL, so the 92 pictures
// travel as one file on the game link (it holds at most 512). card.ts loads this on its own, at start.
const PICS = import.meta.glob('../../../art/cards/card-*.webp', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
/** Card id -> its picture as a data: URL. */
export const CARD_PIC: Record<string, string> = Object.fromEntries(
  Object.entries(PICS).map(([path, url]) => [path.slice(path.lastIndexOf('/card-') + 6, -5), url]),
);
