# Enemy puppets with their own parts (Dec 11)

Cut so that enemies stop sharing photo pieces with each other.

| Puppet | Own parts | Stock photos (free tier) |
|---|---|---|
| Uniform (`uniform`, crooked cop's joints) | whole body, peaked cap, fists | 361706012 body, 1857307236 cap, fists 230782990 |
| Bodyguard (`guard`, Deacon's man's joints) | whole body, fists | 175281819, fists 230782990 |
| Dewey (`dewey`, sailor nobody's joints) | sweater body, arms, fists (head from the loose-ends thread) | 557538440, fists 230782990 |
| Hired muscle | thighs and shins | 336101528 trousers (darkened) + 314905250 boots (`tools/mkmuscle.py`) |
| Dockhands 1-4 | boots (shins) and forearm | 711463494 (mirrored), 183464026 forearm |
| Table nobodies 1-5 | fists and open hands | fists 285264158, 367787020; palms 302129883 |
| Counter keepers 1-7 | fists (painted into their flat body pictures in boards.gen.ts) | 285264158, 367787020, 230782990 |

How it fits together:
- `spec/*.py` place each piece (source polygon, two anchor points, width scale); the cutting kit is the Kessler kit's
  `make_pieces.py` (`ENSPEC=spec/x.py KITOUT=out python3 make_pieces.py`), cutouts made with rembg isnet-general-use.
- `tools/assemble.py <board> <who> <pieces> <atlas url> <out.html>` packs the pieces into `art/game/enemies/*.webp`
  and swaps them into that board's markup; results live in `who/`.
- `make_own.py` writes `game/src/ui/rigs-own.ts`; `art.ts` `boardOf()` prefers these over the canvas boards in `rigs.ts`.
- Keepers: the old fist was found in each flat body picture by template match and replaced by the new one.
