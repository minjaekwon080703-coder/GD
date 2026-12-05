// Immediate-mode buttons: each frame, scenes declare clickable regions while drawing.
// A click is resolved at the end of the frame against the topmost (last-declared) region.
export const PAL = {
  ink: '#1a1423',
  panel: '#2a2238', panel2: '#352b47', edge: '#5a4a72',
  paper: '#efe3c8', paperEdge: '#b9a37e',
  text: '#f4f1ea', dim: '#9a90b0', faint: '#6a6080',
  warm: '#ffcf6b', orange: '#e8612c', orange2: '#ff8f52', red: '#e0584a', green: '#8fd06a', mint: '#8fcfc0',
  wood: '#3a2a22', wood2: '#4a3628', woodEdge: '#6b4a34',
};

export function createUI() {
  let regions = [];
  let click = null;
  const pointer = { x: -1, y: -1 };

  const ui = {
    pointer,
    begin() { regions = []; },
    onPointerMove(p) { pointer.x = p.x; pointer.y = p.y; },
    onPointerDown(p) { click = p; pointer.x = p.x; pointer.y = p.y; },
    hover(x, y, w, h) { return pointer.x >= x && pointer.x < x + w && pointer.y >= y && pointer.y < y + h; },
    region(x, y, w, h, onClick) { regions.push({ x, y, w, h, onClick }); },
    // eat clicks under a modal
    blocker(x, y, w, h) { regions.push({ x, y, w, h, onClick: () => {} }); },
    end() {
      if (!click) return;
      const c = click;
      click = null;
      for (let i = regions.length - 1; i >= 0; i--) {
        const r = regions[i];
        if (c.x >= r.x && c.x < r.x + r.w && c.y >= r.y && c.y < r.y + r.h) { r.onClick?.(); return; }
      }
    },

    button(g, { x, y, w, h = 16, label, onClick, disabled = false, primary = false, font = 'body', selected = false }) {
      const hot = !disabled && ui.hover(x, y, w, h);
      const fill = disabled ? '#2a2535' : selected ? '#6a3a2a' : primary ? (hot ? PAL.orange2 : PAL.orange) : hot ? PAL.panel2 : PAL.panel;
      const border = disabled ? '#3a3448' : selected || primary ? PAL.warm : hot ? PAL.warm : PAL.edge;
      g.panel(x, y, w, h, fill, border);
      const color = disabled ? PAL.faint : primary ? PAL.ink : PAL.text;
      const fh = font === 'small' ? 10 : 12;
      g.text(label, x + w / 2, y + Math.floor((h - fh) / 2) - 1, { font, color, align: 'center' });
      if (!disabled && onClick) ui.region(x, y, w, h, onClick);
      return hot;
    },
  };
  return ui;
}
