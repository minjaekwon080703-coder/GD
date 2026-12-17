// The black cat on screen (Dec 17, data/cat.ts): black paper cutouts from licensed photos (Adobe Stock 592264072,
// 480102055, 480102059, 179825997, 220772218; tools/cat/) whose eyes are their own layer, tinted by Guilt through
// --cat-eye (yellow, then orange, then red). It casts no shadow. It breathes, blinks, and slowly changes how it sits.
import { catEye } from '../data/cat';

/** Its poses: file name and whether the photo shows its eyes (back, yawn and profile don't). */
export const CAT_POSES = {
  sit: { img: 'game/props/cat-body.webp', eyes: 'game/props/cat-eyes.webp' },
  beckon: { img: 'game/props/cat-beckon.webp', eyes: 'game/props/cat-beckon-eyes.webp' },
  front: { img: 'game/props/cat-front.webp', eyes: 'game/props/cat-front-eyes.webp' },
  side: { img: 'game/props/cat-side.webp', eyes: 'game/props/cat-side-eyes.webp' },
  back: { img: 'game/props/cat-back.webp', eyes: '' },
  yawn: { img: 'game/props/cat-yawn.webp', eyes: '' },
  profile: { img: 'game/props/cat-profile.webp', eyes: '' },
  phone: { img: 'game/props/cat-phone.webp', eyes: 'game/props/cat-phone-eyes.webp' },
} as const;
export type CatPose = keyof typeof CAT_POSES;

const layer = (p: CatPose): string => {
  const { img, eyes } = CAT_POSES[p];
  return `<span class="dcat-pose"><img src="${img}" alt=""${p === 'sit' || p === 'beckon' || p === 'phone' ? '' : ' class="dim"'}>${eyes
    ? `<i class="dcat-eyes"><b style="--eyes:url(${eyes})"></b></i>` : ''}</span>`;
};

/** The cat. extra: a class for where it sits (catsay, f-cat, n-cat...). poses: one pose, or several it drifts between
 *  every few seconds (2 or 3). */
export const catHtml = (extra = '', poses: CatPose | CatPose[] = 'sit'): string => {
  const list = (Array.isArray(poses) ? poses : [poses]).slice(0, 3);
  const cyc = list.length > 1 ? ` dcat-cyc${list.length}` : '';
  return `<span class="dcat${cyc}${extra ? ` ${extra}` : ''}" data-pose="${list[0]}" aria-hidden="true"><span class="dcat-breath">${list.map(layer).join('')}</span></span>`;
};
/** Its paw, put down on a card in a fight. */
export const pawHtml = (): string => '<img class="dcat-paw" src="game/props/cat-paw.webp" alt="" aria-hidden="true">';
/** Set the eye colour for the whole page from the run's Guilt (raw points). */
export function setCatEye(guilt: number): void {
  document.documentElement.style.setProperty('--cat-eye', catEye(guilt));
}
