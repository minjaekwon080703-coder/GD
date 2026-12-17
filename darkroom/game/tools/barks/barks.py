"""Lift the suspects' and street enemies' lines out of docs/Writing.md (sections 3 and 4) into
src/data/barks.gen.ts, so each one speaks in their own voice in fights (playtest round 3).
Run from darkroom/game: python3 tools/barks/barks.py"""
import json, re, pathlib

SRC = pathlib.Path('../docs/Writing.md')
OUT = pathlib.Path('src/data/barks.gen.ts')
WHO = {  # section heading (start) -> enemy ids
    'Felix Moreau': ['moreau'], 'Vivian Lark': ['vivian'], 'Lyle Whitcomb': ['whitcomb'], 'The Deacon': ['deacon'],
    'Dock thug': ['dock-thug'], 'Hired muscle': ['hired-muscle'], 'Pickpocket': ['pickpocket'], 'Knife man': ['knife-man'],
    'Crooked cop': ['crooked-cop'], 'Corner boys': ['corner-boy'], "The Deacon's men": ['deacons-man'],
    'Iron Mike Coyle': ['coyle'], 'The Choirboy': ['choirboy'], 'Mickey Shaw': ['shaw'],
}
NOBODY = {'The drunk at the pub': 'nobody-1', 'The dock gang member': 'nobody-2', 'The cop on his beat': 'nobody-3',
          'The sailor on leave': 'nobody-4', 'The cab driver': 'nobody-5'}

def key(s: str) -> str:
    s = re.sub(r'\*', '', s)
    s = re.sub(r'\(.*?\)', '', s)
    s = re.sub(r'^loop \d+:\s*', '', s.strip(), flags=re.I)
    s = s.replace('’', "'").strip().lower().rstrip('.')
    return {'sitting down': 'start', 'the fight starts': 'start', 'under pressure': 'pressure'}.get(s, s)

def lines(cell: str) -> list[str]:
    return [x.strip().strip('*').strip() for x in cell.split(' · ') if x.strip()]

text = SRC.read_text().split('\n')
start = next(i for i, l in enumerate(text) if l.startswith('## 3. Interrogation lines'))
end = next(i for i, l in enumerate(text) if l.startswith('## Open'))
out: dict[str, dict[str, list[str]]] = {}
ids: list[str] = []
bold = ''
cols: list[str] = []
for l in text[start:end]:
    if l.startswith('### '):
        h = l[4:]
        ids = next((v for k, v in sorted(WHO.items(), key=lambda kv: -len(kv[0])) if h.startswith(k)), [])
        bold, cols = '', []
        continue
    m = re.match(r'^\*\*(.+?)\*\*', l)
    if m and m.group(1) in NOBODY:
        ids, bold, cols = [NOBODY[m.group(1)]], '', []
        continue
    if not ids:
        continue
    if not l.strip():
        cols = []
        continue
    if l.startswith('> ') and bold == 'lie':
        for who in ids: out.setdefault(who, {}).setdefault('lie', []).append(l[2:].strip())
        continue
    if m:
        bold, cols = key(m.group(1)), []
        if bold.startswith('his lie') or bold.startswith('her lie') or bold.startswith('his sermons'): bold = 'lie'
        continue
    if l.startswith('|'):
        cells = [c.strip() for c in l.strip('|').split('|')]
        if set(''.join(cells)) <= set('-: '):
            continue
        if not cols:
            cols = [c.lower() for c in cells]
            continue
        k0 = key(cells[0])
        for i, c in enumerate(cells[1:], 1):
            col = cols[i] if i < len(cols) else ''
            if 'memory card' in col: continue
            if bold == 'lie' and cols[0] == 'tag':  # the Deacon's Sermons: only the words he says
                if col != 'the sermon': continue
                k = 'sermon-' + k0
            elif bold == 'lie': k = k0  # a lie, word for word, under its own move name
            elif cols[0] in ('move',): k = k0
            elif bold == 'pressure': k = 'pressure-dirty' if 'dirty' in k0 else 'pressure'
            elif bold: k = bold
            else: k = k0
            if 'late' in col: k += '@late'
            if 'loop 3 on' in col: continue  # Kessler's own narration, not theirs
            for who in ids:
                if bold.startswith('kessler brushes'): continue
                out.setdefault(who, {}).setdefault(k, []).extend(lines(c))
        continue
    if l.startswith('- ') and bold and not bold.startswith('kessler brushes'):
        for who in ids:
            out.setdefault(who, {}).setdefault(bold, []).append(l[2:].strip().strip('*'))

OUT.write_text('// The suspects’ and street enemies’ own lines (docs/Writing.md, sections 3 and 4), lifted by tools/barks/barks.py.\n'
               '// Keyed by enemy id, then by move name in lower case (start, pressure, pressure-dirty and the rest by their heading).\n'
               '// "@late" keys are Shaw’s late-loop versions. Do not edit by hand: edit Writing.md and run the script.\n'
               'export const BARKS: Record<string, Record<string, string[]>> = ' + json.dumps(out, indent=1, ensure_ascii=False) + ';\n')
print({k: len(v) for k, v in out.items()})
