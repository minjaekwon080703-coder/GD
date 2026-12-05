// Clock helpers shared by the rules and the drawing code.
import { CROWDS, SHIFT_MINUTES } from './data.js';

export function crowdAt(minute) {
  const m = Math.min(Math.max(minute, 0), SHIFT_MINUTES - 0.001);
  return CROWDS.find((c) => m >= c.from && m < c.to);
}

// "밤 10:00", "새벽 1:30"
export function clockLabel(minute) {
  const total = 22 * 60 + Math.floor(minute);
  const h24 = Math.floor(total / 60) % 24;
  const mm = String(total % 60).padStart(2, '0');
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const part = h24 >= 22 || h24 === 0 ? '밤' : '새벽';
  return `${part} ${h12}:${mm}`;
}
