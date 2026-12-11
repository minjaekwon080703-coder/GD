# Harold Pruitt's lines from the approved script (darkroom/docs/Script - Harold Pruitt.md) into src/data/pruitt-lines.ts.
# Usage: python3 tools/pruitt-lines.py "<Script - Harold Pruitt.md>" src/data/pruitt-lines.ts
import re, json, sys
src = open(sys.argv[1]).read()
def section(title, level='###'):
    m = re.search(r'^' + re.escape(level) + ' ' + re.escape(title) + r'\s*$', src, re.M)
    if not m: raise SystemExit('missing section: ' + title)
    rest = src[m.end():]
    e = re.search(r'^#{1,%d} ' % len(level), rest, re.M)
    return rest[:e.start()] if e else rest
def rows(text):
    out = []
    for line in text.splitlines():
        if line.startswith('|') and not re.match(r'^\|[-| ]+\|$', line):
            out.append([c.strip() for c in line.strip().strip('|').split('|')])
    return out[1:]
def tables(text):
    """Every table in a block, rows without headers, one list per table."""
    out, cur = [], None
    for line in text.splitlines() + ['']:
        if line.startswith('|'):
            if cur is None: cur = []
            cur.append(line)
        elif cur is not None:
            out.append(rows('\n'.join(cur))); cur = None
    return out
def clean(s): return re.sub(r'\*', '', s).strip()
def alts(s): return [clean(x) for x in s.split(' · ')]
def split_bold(text, bold):
    a, b = text.split('**' + bold + '**', 1)
    return a, b

ARR = {}
keymap = {'Street fight (one he chose)': 'fight', 'Ambush': 'ambush', 'Pub': 'pub', 'Chapel': 'chapel', 'Diner': 'diner', "Doctor's back room": 'doctor', 'Pawn shop': 'pawn',
  'The court reporter (his finishing stop)': 'darkroom', "The night judge's house (5:00)": 'judge', "Moreau's studio": 'studio', 'The hotel bar (Vivian)': 'hotel',
  'The Courier (Whitcomb)': 'courier', "The Deacon's church": 'jazz', 'The waterfront (the witness walk)': 'waterfront'}
for sec in ['Arrival at a stop', 'Main places']:
    body = section(sec)
    for m in re.finditer(r'^\*\*(.+?)\*\*\s*\n\n((?:\|.*\n?)+)', body, re.M):
        k = keymap[m.group(1)]
        t = {r[0]: [clean(r[1]), clean(r[2])] for r in rows(m.group(2))}
        ARR[k] = [t['Clean'], t['Retained'], t['Befriended']]
abrams = [[clean(r[1]), clean(r[2])] for r in rows(section('Abrams behind the glass (by loop)'))]
notes = [[clean(r[0]), clean(r[1]), clean(r[2])] for r in rows(section("The friend's note (the progress hints)"))]
room = [clean(r[1]) for r in rows(section("The room screen's line"))]
moves = {clean(r[0]): alts(r[1]) for r in rows(section('When the columns move'))}
walk_a, walk_b = split_bold(section('The witness walk'), 'Crane, in front of a witness:')
walk = {clean(r[0]): {'agree': clean(r[1]), 'pier': clean(r[2]), 'after': clean(r[3])} for r in rows(walk_a)}
crane_walk = {clean(r[0]): clean(r[1]) for r in rows(walk_b)}
sayit = {clean(r[0]): clean(r[1]) for r in rows(section('Breaking privilege (the case board action)'))}
CAST = {}
for name, key in [('Felix Moreau', 'moreau'), ('Vivian Lark', 'vivian'), ('Lyle Whitcomb', 'whitcomb'), ('The Deacon', 'deacon'), ('The Choirboy', 'choirboy'), ('Iron Mike Coyle', 'coyle'), ('Silas Crane (later loops)', 'crane')]:
    CAST[key] = {clean(r[0]): alts(r[1]) for r in rows(section(name))}
k_a, k_b = split_bold(section('Walt Kessler (the friend)'), "The friend's name (loop 7, or the first night Pruitt has the case-lining proof and the friend column leads):")
CAST['kessler'] = {clean(r[0]): alts(r[1]) for r in rows(k_a)}
friends_name = [[clean(r[0]), clean(r[1])] for r in rows(k_b)]
men = {clean(r[0]): alts(r[1]) for r in rows(section("The Deacon's men"))}
nob = {clean(r[0]): {'opener': clean(r[1]), 'dejaVu': clean(r[2])} for r in rows(section('The random nobodies'))}
riddles = [[clean(r[0]), clean(r[1]), clean(r[2])] for r in rows(section('Room riddles'))]
keeps = [[clean(c) for c in r] for r in rows(section('Keepsakes'))]
items = {clean(r[0]): clean(r[1]) for r in rows(section('Items'))}
edith = {clean(r[0]): clean(r[1]) for r in rows(section('The court reporter (finishes)'))}
OPEN = {}
for title, key in [('Scene 1: Coyle\'s pier, 10:00 pm', 'pier'), ('Scene 2: the first street fight', 'street'), ("Scene 3: the friend's envelope", 'envelope'),
  ('Scene 4: the first interrogation', 'line'), ('Scene 5: the first fact on the record', 'fact'), ('Scene 6: 5:00, the night judge', 'judge'), ('Scene 7: the first dawn (the glass)', 'dawn')]:
    body = section(title)
    if key == 'line':
        a, b = split_bold(body, 'If the line breaks (a hit lands or the suspect lies):')
        OPEN['line'] = [[clean(r[0]), clean(r[1])] for t in tables(a) for r in t]
        OPEN['lineBreaks'] = [[clean(r[0]), clean(r[1])] for t in tables(b) for r in t]
        continue
    ts = tables(body)
    if key == 'pier':
        OPEN['pier'] = [[clean(r[0]), clean(r[1])] for r in ts[0]]
        OPEN['pierTells'] = [[clean(r[0]), clean(r[1])] for r in ts[1]]
        OPEN['pierRule'] = [[clean(r[0]), clean(r[1])] for r in ts[2]]
        OPEN['pierEnvelope'] = [[clean(r[0]), clean(r[1])] for r in ts[3]]
        continue
    if key == 'street':
        OPEN['street'] = [[clean(r[0]), clean(r[1])] for r in ts[0]]
        OPEN['streetHalf'] = [[clean(r[0]), clean(r[1])] for r in ts[1]]
        OPEN['aspirin'] = [[clean(r[0]), clean(r[1])] for r in ts[2]]
        continue
    OPEN[key] = [[clean(r[0]), clean(r[1])] for t in ts for r in t]
J = lambda x: json.dumps(x, ensure_ascii=False, indent=1)
out = ["// Harold Pruitt's lines, from the approved script (darkroom/docs/Script - Harold Pruitt.md). Generated by tools/pruitt-lines.py; edit the script, then regenerate.",
"// Arrival lines are indexed by Fees tier (0 Clean, 1 Retained, 2 Befriended), each a pair [loops 1-2, loop 3 on]. Loop tables are indexed by loop - 1.", '']
for name, val, typ in [('PRUITT_ARRIVE', ARR, 'Record<string, [string, string][]>'), ('ABRAMS_GLASS', abrams, 'string[][]'), ('FRIEND_NOTES', notes, 'string[][]'),
  ('ATTORNEY_ROOM', room, 'string[]'), ('FEES_MOVES', moves, 'Record<string, string[]>'), ('WITNESS_WALK', walk, 'Record<string, { agree: string; pier: string; after: string }>'),
  ('CRANE_WITNESS', crane_walk, 'Record<string, string>'), ('SAY_IT', sayit, 'Record<string, string>'), ('PRUITT_CAST', CAST, 'Record<string, Record<string, string[]>>'),
  ('FRIENDS_NAME', friends_name, 'string[][]'), ('DEACONS_MEN_TO_PRUITT', men, 'Record<string, string[]>'), ('PRUITT_NOBODIES', nob, 'Record<string, { opener: string; dejaVu: string }>'),
  ('PRUITT_RIDDLE_ROWS', riddles, 'string[][]'), ('PRUITT_KEEPSAKE_ROWS', keeps, 'string[][]'), ('PRUITT_ITEM_LINES', items, 'Record<string, string>'), ('EDITH', edith, 'Record<string, string>'),
  ('PRUITT_OPENING', OPEN, 'Record<string, string[][]>')]:
    out.append(f'export const {name}: {typ} = {J(val)};\n')
open(sys.argv[2], 'w').write('\n'.join(out))
