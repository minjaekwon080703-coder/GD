// Milestone M0 only: a page that proves the fonts and the art folder are wired in.
// It is replaced by the real screens from M2 on.
import { nextInt, seedRng } from '../engine/rng';

const FONTS: readonly (readonly [family: string, use: string, sample: string])[] = [
  ['28 Days Later', 'headlines, card names', 'KNOCKED OUT 315'],
  ['Boston Traffic', 'labels, buttons', 'END TURN  DOCKS  HILLS'],
  ['Top Secret', 'stamps, numbers', '10:00 PM  -11 MIN'],
  ['Courier Prime', 'reading text', 'Prevent 6 minutes this turn.'],
];

// Any print from darkroom/art/blobs/ will do; this one is on the title board.
const SAMPLE_ART = 'blobs/70f46feec91da74f8148441d30f9a7a8.webp';

export function showSetupCheck(stage: HTMLElement): void {
  const rows = FONTS.map(
    ([family, use, sample]) => `
      <div class="row">
        <div class="what">${family}<br>${use}</div>
        <div class="sample" style="font-family:'${family}','Courier New',monospace">${sample}</div>
        <div class="ok" data-font="${family}">checking</div>
      </div>`,
  ).join('');

  let rng = seedRng('darkroom');
  const rolls: number[] = [];
  for (let i = 0; i < 6; i++) {
    const [v, next] = nextInt(rng, 1, 6);
    rolls.push(v);
    rng = next;
  }

  stage.innerHTML = `
    <div class="setup">
      <h1>DARKROOM</h1>
      <div class="sub">MILESTONE 0  SETUP CHECK</div>
      <div class="cols">
        <div class="fonts">${rows}</div>
        <div class="art">
          <img id="art-sample" src="${SAMPLE_ART}" alt="A print from the art folder">
          <div class="note" id="art-note">Loading a print from darkroom/art/blobs/ ...</div>
        </div>
      </div>
      <div class="foot">Seeded dice, seed "darkroom": ${rolls.join(' ')} (the same six numbers every time you reload).</div>
    </div>`;

  const img = stage.querySelector<HTMLImageElement>('#art-sample');
  const note = stage.querySelector<HTMLElement>('#art-note');
  if (img && note) {
    img.addEventListener('load', () => { note.textContent = 'The art folder is wired in: this print is read straight from darkroom/art/blobs/.'; });
    img.addEventListener('error', () => { note.textContent = 'The art folder was not found. Check that darkroom/art/ sits next to darkroom/game/.'; });
  }

  // Ask for each font, then report which ones really arrived.
  for (const [family] of FONTS) {
    const el = stage.querySelector<HTMLElement>(`[data-font="${family}"]`);
    if (!el) continue;
    const report = (loaded: boolean) => {
      el.textContent = loaded ? 'LOADED' : 'FALLBACK';
      el.classList.toggle('miss', !loaded);
    };
    document.fonts.load(`20px "${family}"`).then((faces) => report(faces.length > 0), () => report(false));
  }
}
