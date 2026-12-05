// The street, the cart and its lanterns: shared by the title and the shift.
export const CART_X = 4;
export const CART_Y = 40;

let glowImg = null;
function glow() {
  if (glowImg) return glowImg;
  const R = 44;
  const c = document.createElement('canvas');
  c.width = c.height = R * 2;
  const x = c.getContext('2d');
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let py = 0; py < R * 2; py++) for (let px = 0; px < R * 2; px++) {
    const d = Math.hypot(px - R, py - R) / R;
    if (d >= 1) continue;
    const k = (1 - d) ** 1.6;
    // two dithered rings of warm light, pixel-crisp
    const th = bayer[(py % 4) * 4 + (px % 4)] / 16;
    if (k > th) {
      x.fillStyle = k > 0.55 ? 'rgba(255,207,107,0.22)' : 'rgba(255,158,61,0.14)';
      x.fillRect(px, py, 1, 1);
    }
  }
  glowImg = c;
  return c;
}

export function lanternSpots(bright) {
  return bright ? [32, 85, 138] : [32, 138];
}

export function drawStreet(g, S) {
  g.rect(0, 0, g.W, 14, '#0d1129');
  g.sprite(S.bg_street, 0, 14);
}

export function drawCart(g, S, t, { bright = false, owner = true } = {}) {
  const x = CART_X, y = CART_Y;
  // light spills on the pavement first
  const gl = glow();
  for (const lx of lanternSpots(bright)) {
    const flicker = 0.85 + 0.15 * Math.sin(t * 3 + lx);
    g.ctx.globalAlpha = flicker;
    g.sprite(gl, x + lx - gl.width / 2 + 4, y + 30 - gl.height / 2);
    if (bright) g.sprite(gl, x + lx - gl.width / 2 + 4, y + 40 - gl.height / 2);
    g.ctx.globalAlpha = 1;
  }
  g.sprite(S.cart, x, y);
  if (owner) {
    g.sprite(S.owner, x + 77, y + 37 + (Math.floor(t * 1.5) % 2));
    g.spritePart(S.cart, 0, 63, S.cart.width, S.cart.height - 63, x, y + 63); // counter in front of you
  }
  g.text('밤포차', x + 85, y + 74, { font: 'bold', color: '#7e2c16', align: 'center' });
  for (const lx of lanternSpots(bright)) {
    const sway = Math.round(Math.sin(t * 1.2 + lx) * 0.6);
    g.sprite(S.lantern, x + lx + sway, y + 24);
  }
}
