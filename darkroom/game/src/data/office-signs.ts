// Small hidden things in the office that change with the loops (gimmicks picked December 10, 2026: B, D, I).
// Nothing names them on screen; the room reads them off the night map's data attributes.
// All lines here are DRAFT.
import type { Run } from '../engine/night';

/** B. Shadows on the blinds: who is out there tonight, as a shape behind the slats. '' = nobody yet. */
export type Hunter = '' | 'shaw' | 'crew';
export function hunter(run: Run): Hunter {
  if ((run.shawFights ?? 0) > 0) return 'shaw';                                   // he comes for you every night now
  if (run.warnings || Object.keys(run.failed ?? {}).some((k) => k.startsWith('enc:')) || run.loop >= 3) return 'crew';
  return '';
}

/** D. The photo on the table: the forged hill-street print. It comes apart a little more each loop and only
 * settles once the truth is out (the accusation is made): then it is the honest print, one man under the lamp. */
export type PhotoState = 'whole' | 'lifting' | 'gone' | 'dark' | 'honest';
export function photoState(run: Run): PhotoState {
  if (run.accused === 'him') return 'honest';
  return run.loop <= 1 ? 'whole' : run.loop === 2 ? 'lifting' : run.loop <= 4 ? 'gone' : 'dark';
}
export const PHOTO_LINE: Record<PhotoState, string> = {
  whole: 'Two men under a lamp on the hill street. You framed it. You never say why.',
  lifting: 'One of the two men has a pale edge round him tonight. Like the paste is giving.',
  gone: 'One man under the lamp. There were two. There were always two.',
  dark: 'The lamp in the print has gone out. The man under it hasn\'t moved.',
  honest: 'One man under a lamp. That\'s all it ever was.',
};

/** I. The office radio: the same ten o'clock news every loop, with a few words that follow what you changed. */
export function radioNews(run: Run): string {
  const lead = 'KGO news at ten. Sol Abrams, the Courier photographer, dies at San Quentin at six for the hill-street killing.';
  let tail = ' The Governor has no comment.';
  if (run.accused === 'him') tail = ' The Governor\'s office says it is looking at new information. It does not say from whom.';
  else if (run.stage2) tail = ' Inspector Michael Shaw, who closed the case, could not be reached tonight.';
  else if (run.craneDied) tail = ' A body was taken out of the water off Pier 9. Police have not given a name.';
  else if (run.warnings) tail = ' Police say a second man may have been seen on the waterfront. They do not say which.';
  else if (run.loop >= 2) tail = ' The Governor has no comment. He has had no comment for some time.';
  return lead + tail;
}
