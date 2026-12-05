// The low-resolution canvas, integer scaling, sprites, and crisp pixel-font text.
export const W = 480;
export const H = 270;

export const FONTS = {
  body: { family: 'Galmuri11', size: 12 },
  bold: { family: 'Galmuri11Bold', size: 12 },
  small: { family: 'Galmuri9', size: 10 },
  title: { family: 'Galmuri11Bold', size: 36 },
  big: { family: 'Galmuri11Bold', size: 24 },
};

export async function loadFonts() {
  const faces = [
    new FontFace('Galmuri11', 'url(assets/fonts/Galmuri11.woff2)'),
    new FontFace('Galmuri11Bold', 'url(assets/fonts/Galmuri11-Bold.woff2)'),
    new FontFace('Galmuri9', 'url(assets/fonts/Galmuri9.woff2)'),
  ];
  for (const f of faces) {
    await f.load();
    document.fonts.add(f);
  }
}

export async function loadSprites() {
  const manifest = await (await fetch('assets/sprites/manifest.json')).json();
  const out = {};
  await Promise.all(Object.keys(manifest).map((name) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { out[name] = img; resolve(); };
    img.onerror = () => reject(new Error(`sprite ${name} failed to load`));
    img.src = `assets/sprites/${name}.png`;
  })));
  return out;
}

export function createScreen(canvas) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  function fit() {
    const k = Math.max(1, Math.floor(Math.min(window.innerWidth / W, window.innerHeight / H)));
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H) < 1
      ? Math.min(window.innerWidth / W, window.innerHeight / H) : k;
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
  }
  window.addEventListener('resize', fit);
  fit();

  const textCache = new Map();
  const measureCtx = document.createElement('canvas').getContext('2d');

  function fontCss(font) {
    const f = FONTS[font] || FONTS.body;
    return `${f.size}px ${f.family}`;
  }

  function measure(str, font = 'body') {
    measureCtx.font = fontCss(font);
    return Math.ceil(measureCtx.measureText(str).width);
  }

  // Render text once at 1×, snap every pixel to fully on or off, then cache it.
  function textImage(str, font, color) {
    const key = `${font}|${color}|${str}`;
    let img = textCache.get(key);
    if (img) return img;
    const f = FONTS[font] || FONTS.body;
    const w = Math.max(1, measure(str, font) + 2);
    const h = f.size + 4;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.font = fontCss(font);
    x.textBaseline = 'top';
    x.fillStyle = color;
    x.fillText(str, 0, 1);
    const data = x.getImageData(0, 0, w, h);
    for (let i = 3; i < data.data.length; i += 4) data.data[i] = data.data[i] >= 100 ? 255 : 0;
    x.putImageData(data, 0, 0);
    img = c;
    if (textCache.size > 2000) textCache.clear();
    textCache.set(key, img);
    return img;
  }

  const g = {
    ctx, W, H, measure,
    clear(color = '#000') { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); },
    rect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    frame(x, y, w, h, color) {
      x = Math.round(x); y = Math.round(y);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
      ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    },
    // a panel with a 1px border and corners knocked off
    panel(x, y, w, h, fill, border) {
      g.rect(x + 1, y, w - 2, h, border);
      g.rect(x, y + 1, w, h - 2, border);
      g.rect(x + 1, y + 1, w - 2, h - 2, fill);
    },
    sprite(img, x, y, scale = 1) {
      if (!img) return;
      ctx.drawImage(img, Math.round(x), Math.round(y), img.width * scale, img.height * scale);
    },
    spritePart(img, sx, sy, sw, sh, x, y) {
      ctx.drawImage(img, sx, sy, sw, sh, Math.round(x), Math.round(y), sw, sh);
    },
    // align: left | center | right
    text(str, x, y, { font = 'body', color = '#f4f1ea', align = 'left', shadow = null } = {}) {
      str = String(str);
      const w = measure(str, font);
      let tx = Math.round(x);
      if (align === 'center') tx = Math.round(x - w / 2);
      if (align === 'right') tx = Math.round(x - w);
      if (shadow) ctx.drawImage(textImage(str, font, shadow), tx + 1, Math.round(y) + 1);
      ctx.drawImage(textImage(str, font, color), tx, Math.round(y));
      return w;
    },
    // break on spaces, or between characters for long words
    wrap(str, maxW, font = 'body') {
      const lines = [];
      for (const para of String(str).split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const tryLine = line ? `${line} ${word}` : word;
          if (measure(tryLine, font) <= maxW) { line = tryLine; continue; }
          if (line) lines.push(line);
          line = '';
          let chunk = '';
          for (const ch of word) {
            if (measure(chunk + ch, font) > maxW && chunk) { lines.push(chunk); chunk = ''; }
            chunk += ch;
          }
          line = chunk;
        }
        lines.push(line);
      }
      return lines;
    },
    textBlock(str, x, y, maxW, { font = 'body', color, lineH, align } = {}) {
      const lh = lineH ?? FONTS[font].size + 2;
      const lines = g.wrap(str, maxW, font);
      lines.forEach((l, i) => g.text(l, align === 'center' ? x + maxW / 2 : x, y + i * lh, { font, color, align }));
      return lines.length * lh;
    },
  };
  return g;
}

// Map a pointer event to logical canvas pixels.
export function toLogical(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
  };
}
