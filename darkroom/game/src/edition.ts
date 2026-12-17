// Which game this build is. `npm run build` makes the full game (all five heroes);
// `npm run build:kessler` makes the Kessler-only game (no hero select, no other heroes on the title line
// or the endings board, and their art left out of the published files). Both come from this same code.
declare const __KESSLER_ONLY__: boolean;
export const KESSLER_ONLY: boolean = __KESSLER_ONLY__;
