import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// Which cards have their own art window (art/cards/card-<card id>.webp). Read when the game starts or builds.
const cardArt = readdirSync(new URL('../art/cards', import.meta.url)).filter((f) => /^card-.+\.webp$/.test(f)).map((f) => f.slice(5, -5));

// Small pictures written into the built code as data: URLs, so the published game
// needs fewer files (the game link holds at most 512). Code must name each path in full.
const INLINE = ['game/kessler/mirror.webp', 'game/props/matchbox.webp', 'game/props/cuffs.webp', 'game/props/boards.webp', 'game/nora/room/safe.webp', 'game/kit/old-badge.webp', 'game/kit/funeral-card.webp', 'game/kit/smokes.webp', 'game/props/bottle.webp', 'game/ray/call-hand.webp', 'game/nora/call-hand.webp', 'game/john/call-hand.webp', 'game/pruitt/call-hand.webp', 'game/map/print-pawn.webp', 'game/map/print-gym.webp', 'game/map/print-doctor.webp', 'game/map/print-darkroom.webp', 'game/map/print-booth.webp', 'game/props/box/metal-side.webp', 'game/props/box/metal-top.webp', 'game/props/box/wood-side.webp', 'game/props/box/wood-top.webp', 'game/kit/clock-hour.png', 'game/kit/clock-minute.png', 'game/nora/candle-lit.webp', 'game/nora/candle-out.webp', 'game/john/shot-empty.webp', 'game/john/shot-full.webp',
  // Harold Pruitt's card papers, aspirin tin and tablet, and the small puppet pieces; and four small older pictures, to make room
  'game/pruitt/carbon.webp', 'game/pruitt/original.webp', 'game/pruitt/certified.webp', 'game/pruitt/exhibit.webp', 'game/pruitt/tablet.webp', 'game/pruitt/tin.webp',
  'game/cards/paper-photo.webp', 'game/ray/round.webp', 'game/kit/spike.webp', 'game/title/clipping-photo.webp',
  // Dec 17: eight tiny Kessler/Moreau pieces, to make room on the game link for the eight street-enemy puppet atlases
  'game/kessler/pointF.webp', 'game/kessler/foreB.webp', 'game/cards/paper-casefile.webp', 'game/kessler/jabF.webp', 'game/kessler/fistB.webp', 'game/moreau/upperF.webp', 'game/kessler/fistF.webp', 'game/kessler/upperB.webp',
  // Dec 17: one more, to keep the game link under its 512-file cap
  'game/kit/envelope.webp',
  // Dec 18: three keepsake pictures
  'game/keeps/hymnal.webp', 'game/keeps/silver-dollar.webp', 'game/keeps/cargo-hook.webp',
  // Dec 17: the black cat (body, eyes, paw)
  'game/props/cat-body.webp', 'game/props/cat-eyes.webp', 'game/props/cat-paw.webp', 'game/paper/cash-tag-black.webp',
  'game/props/cat-beckon.webp', 'game/props/cat-beckon-eyes.webp', 'game/props/cat-front.webp', 'game/props/cat-front-eyes.webp', 'game/props/cat-side.webp', 'game/props/cat-side-eyes.webp', 'game/props/cat-back.webp', 'game/props/cat-yawn.webp', 'game/props/cat-profile.webp', 'game/props/cat-phone.webp', 'game/props/cat-phone-eyes.webp',
  // the cutouts in John's, Nora's and Pruitt's rooms (all but the frosted glass)
  'game/john/room/bench.webp', 'game/john/room/tally.webp', 'game/john/room/bucket.webp', 'game/john/room/brick.webp', 'game/john/room/envelope.webp', 'game/john/room/drain.webp', 'game/john/room/bars.webp',
  'game/nora/room/adder.webp', 'game/nora/room/chapel.webp', 'game/nora/room/ledgers.webp', 'game/nora/room/ledger-red.webp', 'game/nora/room/ledger-green.webp', 'game/nora/room/ledger-buff.webp',
  'game/pruitt/room/signin.webp', 'game/pruitt/room/box.webp',
  // the new stop wall photos (Dec 11) and the stop/table surface atlas
  'blobs/2004ed9f0a87a9ba3d15e538d14353c2.webp', 'blobs/4206bf71ba616d0269065d2ae7f9e111.webp', 'blobs/6a02341405a51ea6df12e51fddb27473.webp', 'blobs/7acc6fec0dc9561243bbe40a3ac74093.webp', 'blobs/d47fb867a105d5a1c53785c715389da6.webp', 'blobs/dfec401826337e5ddd3c581c38c5a3a7.webp', 'blobs/ef0853b0a94a3ac7455f5ccfcf91b4c7.webp', 'blobs/fda13c114a62b86217ff0f3bd7077141.webp',
  // each hero room's own wall, floor, door, window view, chair and desk (Wikimedia Commons PD/CC0, Dec 11)
  'game/ray/room/wall.webp', 'game/ray/room/floor.webp', 'game/ray/room/door.webp', 'game/ray/room/window.webp', 'game/john/room/wall.webp', 'game/john/room/floor.webp', 'game/john/room/door.webp', 'game/john/room/window.webp', 'game/nora/room/wall.webp', 'game/nora/room/floor.webp', 'game/nora/room/door.webp', 'game/nora/room/window.webp', 'game/pruitt/room/wall.webp', 'game/pruitt/room/floor.webp', 'game/pruitt/room/door.webp', 'game/pruitt/room/window.webp', 'game/ray/room/chair.webp', 'game/nora/room/chair.webp', 'game/pruitt/room/chair.webp', 'game/john/room/stool.webp', 'game/nora/room/desk.webp', 'game/pruitt/room/desk.webp', 'game/pruitt/room/envelope.webp',
  // the Flashback cut scene's own prints (Dec 11)
  'game/flashback/table.webp', 'game/flashback/courier.webp', 'game/flashback/studio.webp', 'game/flashback/court.webp', 'game/flashback/backroom.webp', 'game/flashback/police.webp', 'game/flashback/visit.webp', 'game/flashback/morgue.webp', 'game/flashback/bench.webp',
  // the first-person interrogation hands (Dec 13)
  'game/fp/fp-a-l.webp', 'game/fp/fp-a-r.webp',
  // Moreau's glasses (3 KB), to make room for his table puppet's sheet (Dec 13)
  'game/moreau/glasses.webp',
  // the other heroes' item and keepsake photos (Dec 17)
  'game/items/aspirin.webp', 'game/items/aspirin-bottle.webp', 'game/items/borrowed-hat.webp', 'game/items/candle-stub.webp', 'game/items/handcuffs.webp', 'game/items/holy-water.webp', 'game/items/hush-money.webp', 'game/items/iodine.webp', 'game/items/lost-found.webp', 'game/items/patrol-lift.webp', 'game/items/pint-of-rye.webp', 'game/items/sealed-envelope.webp', 'game/items/smelling-salts.webp', 'game/items/speed-loader.webp', 'game/items/subpoena.webp', 'game/items/taxi-fare.webp', 'game/items/teletype.webp',
  'game/keeps/call-box-key.webp', 'game/keeps/calling-card.webp', 'game/keeps/church-key.webp', 'game/keeps/coyle-brass.webp', 'game/keeps/dime.webp', 'game/keeps/ferry-timetable.webp', 'game/keeps/handkerchief.webp', 'game/keeps/law-ring.webp', 'game/keeps/loupe.webp', 'game/keeps/pencil.webp', 'game/keeps/pitch-pipe.webp', 'game/keeps/press-card.webp', 'game/keeps/red-pen.webp', 'game/keeps/rosary.webp', 'game/keeps/spectacles.webp', 'game/keeps/st-michael.webp', 'game/keeps/steno-pencil.webp', 'game/keeps/stopped-watch.webp', 'game/keeps/taped-knuckles.webp', 'game/keeps/tide-chart.webp', 'game/keeps/visitors-pass.webp', 'game/keeps/wanted-poster.webp', 'game/keeps/whistle.webp',
  // the real paper for the cash tag, the button tabs and END TURN's stamp (Dec 17)
  'game/paper/tab.webp', 'game/paper/cash-tag.webp', 'game/paper/stamp-rules.webp', 'game/paper/index-card.webp', 'game/paper/tab-red.webp'];
// Fonts imported from src/ui/fonts that go into the CSS as data URLs instead of files (Pruitt's two).
const INLINE_FONTS = ['special-elite.woff2', 'covered-by-your-grace.woff2'];
function inlineSmall(list: string[]): Plugin {
  const uri = (f: string) => `data:image/${f.endsWith('.png') ? 'png' : 'webp'};base64,` + readFileSync(new URL('../art/' + f, import.meta.url)).toString('base64');
  // CSS urls come out as ../game/x.webp (dist/assets is one folder down): take the ../ or ./ with the path, or the data URL breaks
  const swap = (code: string) => list.reduce((c, f) => ['../' + f, './' + f, '/' + f, f].reduce((d, p) => d.split(p).join(uri(f)), c), code);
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

// `vite build --mode kessler` is the Kessler-only game: the other four heroes' folders and music pack are left out of
// dist-kessler. (Their small inlined pictures stay in the code: the 3D room loads every hero room at start.)
const OTHERS = ['game/ray/', 'game/nora/', 'game/john/', 'game/pruitt/'];
const OTHERS_FILES = ['audio/music/pack-heroes.mp3'];
function dropOthers(): Plugin {
  return {
    name: 'drop-others', apply: 'build',
    closeBundle() {
      const out = new URL('./dist-kessler/', import.meta.url);
      for (const d of OTHERS) rmSync(new URL(d, out), { recursive: true, force: true });
      for (const f of OTHERS_FILES) rmSync(new URL(f, out), { force: true });
      const page = new URL('index.html', out);
      writeFileSync(page, readFileSync(page, 'utf8').replace(/<title>Darkroom<\/title>(\s*<meta name="claude:search"[^>]*>)?/, '<title>Darkroom: Kessler</title>\n    <meta name="claude:search" content="Darkroom: Kessler is a noir deckbuilding game set in 1948. You play Inspector Walter Kessler through the nights before an innocent man is executed at dawn, walking a 3D paper-cutout office, picking stops on a night map and fighting with photograph cards. This version plays Kessler&#39;s case only." />'));
    },
  };
}

// The finished art lives one folder up, in darkroom/art/. Serving that folder as the
// "public" folder means the game reads the real images and fonts in place
// (art/blobs/x.webp is served as blobs/x.webp), with no copies to keep in sync.
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __CARD_ART__: JSON.stringify(cardArt), __KESSLER_ONLY__: JSON.stringify(mode === 'kessler') },
  publicDir: '../art',
  plugins: mode === 'kessler' ? [inlineSmall(INLINE), dropOthers()] : [inlineSmall(INLINE)],
  build: { outDir: mode === 'kessler' ? 'dist-kessler' : 'dist', emptyOutDir: true, assetsInlineLimit: (file: string) => (INLINE_FONTS.some((f) => file.endsWith(f)) ? true : undefined) },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', setupFiles: ['tests/setup.ts'] },
}));
