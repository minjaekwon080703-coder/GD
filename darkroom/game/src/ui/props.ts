/** Things a hero has in his hand or throws (the exhibits' and items' own cut-outs): picture, width on the puppet (800 x 960),
 *  turn, and how far its middle sits from the middle of his fist. */
export const PROPS = {
  badge: ['game/kit/old-badge.webp', 104, 0, 4, 40], cuffs: ['game/props/cuffs.webp', 150, 20, 6, 62],
  ledger: ['game/exhibits/black-ledger.webp', 150, 90, 12, 40], letter: ['game/items/sealed-envelope.webp', 130, 90, 4, 50], handbag: ['game/props/bag.webp', 190, 180, 0, 100],
  rosary: ['game/keeps/rosary.webp', 130, 180, 4, 62], bills: ['game/exhibits/roll-of-bills.webp', 90, 0, 4, 36],
  rye: ['game/props/bottle.webp', 74, 180, 6, 66], stool: ['game/john/room/stool.webp', 210, 0, 0, 90], shoes: ['game/exhibits/dead-mans-shoes.webp', 130, 0, 0, 50], mug: ['game/exhibits/beer-mug.webp', 110, 0, 0, 50],
  folder: ['game/exhibits/case-envelope.webp', 150, 90, 8, 56], subpoena: ['game/items/subpoena.webp', 140, 90, 4, 56], newspaper: ['game/exhibits/rolled-newspaper.webp', 200, 90, 4, 100],
} satisfies Record<string, [src: string, w: number, turn: number, x: number, y: number]>;
export type Prop = keyof typeof PROPS;
export const propPic = (p: Prop): string => PROPS[p][0];
