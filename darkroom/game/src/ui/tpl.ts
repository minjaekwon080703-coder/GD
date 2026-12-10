// A small renderer for the screen boards' templates: {{values}}, <sc-if value="{{x}}"> and
// <sc-for list="{{xs}}" as="x">. The boards were built with these three things and nothing else.
// onClick="{{fn}}" becomes a click the app routes back to the function (see boardClick).

export type Vals = Record<string, unknown>;
type Node =
  | { k: 'text'; parts: (string | { path: string[] })[] }
  | { k: 'if'; path: string[]; body: Node[] }
  | { k: 'for'; path: string[]; as: string; body: Node[] };

const cache = new Map<string, Node[]>();
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function text(src: string): Node {
  const parts: (string | { path: string[] })[] = [];
  let last = 0;
  for (const m of src.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)) {
    if (m.index > last) parts.push(src.slice(last, m.index));
    parts.push({ path: m[1]!.split('.') });
    last = m.index + m[0].length;
  }
  if (last < src.length) parts.push(src.slice(last));
  return { k: 'text', parts };
}

function parse(src: string): Node[] {
  const root: Node[] = [];
  const stack: Node[][] = [root];
  let last = 0;
  const tag = /<sc-if value="\{\{\s*([\w.]+)\s*\}\}"[^>]*>|<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"[^>]*>|<\/sc-if>|<\/sc-for>/g;
  for (const m of src.matchAll(tag)) {
    const top = stack[stack.length - 1]!;
    if (m.index > last) top.push(text(src.slice(last, m.index)));
    last = m.index + m[0].length;
    if (m[0].startsWith('</')) { if (stack.length > 1) stack.pop(); continue; }
    const node: Node = m[1] ? { k: 'if', path: m[1].split('.'), body: [] } : { k: 'for', path: m[2]!.split('.'), as: m[3]!, body: [] };
    top.push(node);
    stack.push(node.body);
  }
  if (last < src.length) stack[stack.length - 1]!.push(text(src.slice(last)));
  return root;
}

function look(scopes: Vals[], path: string[]): unknown {
  for (let i = scopes.length - 1; i >= 0; i--) {
    if (!(path[0]! in scopes[i]!)) continue;
    let v: unknown = scopes[i];
    for (const p of path) v = v == null ? undefined : (v as Vals)[p];
    return v;
  }
  return undefined;
}

/** The functions the last render handed out, by number. */
let handlers: (() => void)[] = [];

function emit(nodes: Node[], scopes: Vals[], out: string[]): void {
  for (const n of nodes) {
    if (n.k === 'if') { if (look(scopes, n.path)) emit(n.body, scopes, out); continue; }
    if (n.k === 'for') {
      const list = look(scopes, n.path);
      if (Array.isArray(list)) for (const item of list) emit(n.body, [...scopes, { [n.as]: item }], out);
      continue;
    }
    for (let i = 0; i < n.parts.length; i++) {
      const p = n.parts[i]!;
      if (typeof p === 'string') { out.push(p); continue; }
      const v = look(scopes, p.path);
      if (typeof v === 'function') {
        // the text just before is onClick=" : turn the pair into a data attribute the app can route
        const before = out[out.length - 1] ?? '';
        if (before.endsWith('onClick="')) { out[out.length - 1] = before.slice(0, -9); out.push(`data-act="board" data-h="${handlers.length}`); handlers.push(v as () => void); }
        continue;
      }
      if (v && typeof v === 'object' && 'html' in (v as Vals)) out.push(String((v as { html: string }).html)); // already markup
      else out.push(v == null || v === false ? '' : esc(String(v)));
    }
  }
}

/** Fill a board's template. Each render starts the click list again; a screen laid over another
 *  (the deck over the map) passes fresh = false so the one underneath keeps its clicks. */
export function fill(id: string, template: string, vals: Vals, fresh = true): string {
  let nodes = cache.get(id);
  if (!nodes) cache.set(id, nodes = parse(template));
  if (fresh) handlers = [];
  const out: string[] = [];
  emit(nodes, [vals], out);
  return `<div class="scr scr-${id}">${out.join('')}</div>`;
}
/** Markup that should go in as it is, not as text. */
export const raw = (html: string): { html: string } => ({ html });
export function boardClick(h: number): void { handlers[h]?.(); }

/** Change what is on screen into the new markup, touching only what differs, so a card that is
 *  already dealt does not deal itself again every time something else on the screen changes. */
export function morph(host: HTMLElement, html: string): void {
  const next = document.createElement('div');
  next.innerHTML = html;
  kids(host, next);
}
function kids(a: Element, b: Element): void {
  const old = [...a.childNodes], now = [...b.childNodes];
  for (let i = 0; i < now.length; i++) {
    const o = old[i], n = now[i]!;
    if (!o) { a.appendChild(n); continue; }
    if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) { a.replaceChild(n, o); continue; }
    if (o.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; continue; }
    if (o.nodeType !== 1) continue;
    const oe = o as Element, ne = n as Element;
    for (const at of [...oe.attributes]) if (!ne.hasAttribute(at.name)) oe.removeAttribute(at.name);
    for (const at of [...ne.attributes]) if (oe.getAttribute(at.name) !== at.value) oe.setAttribute(at.name, at.value);
    kids(oe, ne);
  }
  for (let i = old.length - 1; i >= now.length; i--) a.removeChild(old[i]!);
}
