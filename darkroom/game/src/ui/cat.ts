// The black cat on screen (Dec 17, data/cat.ts): a black paper cutout from a licensed photo (Adobe Stock 592264072)
// whose eyes are their own layer, tinted by Guilt through --cat-eye (yellow, then orange, then red). It casts no shadow.
import { catEye } from '../data/cat';

/** The cat, sitting. extra: a class for where it sits (catsay, f-cat, n-cat...). */
export const catHtml = (extra = ''): string =>
  `<span class="dcat${extra ? ` ${extra}` : ''}" aria-hidden="true"><img src="game/props/cat-body.webp" alt=""><i class="dcat-eyes"><b></b></i></span>`;
/** Its paw, put down on a card in a fight. */
export const pawHtml = (): string => '<img class="dcat-paw" src="game/props/cat-paw.webp" alt="" aria-hidden="true">';
/** Set the eye colour for the whole page from the run's Guilt (raw points). */
export function setCatEye(guilt: number): void {
  document.documentElement.style.setProperty('--cat-eye', catEye(guilt));
}
