# Darkroom

A time-loop noir deckbuilder (hobby project): Slay the Spire–style turn fights, a detective reliving the night of a murder in 1940s San Francisco, and a look made entirely of printed paper collage.

This folder holds a snapshot of the design docs and the paper-puppet pipeline, as of December 7, 2026. The working copies of the docs live in the claude.ai project "GD" (folder `time-loop-noir/`), and the mockups live on the Design canvas "Darkroom" (https://claude.ai/artifact/GKh7s5t2bW89tGqSUWkji8). If a doc here and the project disagree, the project is newer.

## Layout
```
docs/
  Concept v1.md           overview, cast, the case and story, endings
  Look.md                 colours, the collage and handled-paper rules, fonts, puppets, every screen
  Gameplay.md             deck, keepsakes, fights, enemies, the night map, time, Heat, cash, the loop
  Card pool.md            Kessler's 77 reward cards and the memory cards
  Contact sheets.md       the in-game collection (contact sheets of every card)
  Prototype 1 brief.md    the first playable build: one street fight + one interrogation
  puppets/                each puppet's rig and cut list (Kessler, the dock heavy, Felix Moreau, and the six street enemies)
puppets/
  kessler/                the kit that built "Kessler: noir collage" (see its README.md)
  opponents/              the dock heavy and Felix Moreau, in the handled-paper finish
```

## Puppets
Characters are patchwork paper puppets: each body part is cut from a different photo, printed in flat posterized greys with halftone dots only in the light patches, and hinged at round, overlapping joints. The boards on the canvas are HTML/CSS (`*.dc.html`) that rotate the pieces at their joints.

- **puppets/kessler/**: cut, print and board-building scripts for Walt Kessler, his rig data, the printed pieces as uploaded, and the source photos. Its README lists the run order, print settings, joints and how to add a move. It reproduces the board as it was with his starting-deck moves; the handled-paper reprint of Kessler was done later in another chat with the `darkroom-puppet` skill (its rig is in `docs/puppets/Kessler rig.md`) and isn't in this kit.
- **puppets/opponents/**: the handled-paper version of the pipeline, used for the dock heavy and Felix Moreau.
  - `cut.py rig_thug|rig_moreau [pieces]` cuts and prints the pieces into `out_<name>/`. It adds paper grain and creases, torn outer edges with a rim of fibres, and clean cuts at the joints. Options: `clahe`, `droop`, `inpaint`, `glare`, `seam`, `ink_poly`.
  - `preview.py rig_<name> POSE[:hand][:dx] ...` poses the puppet and writes a contact sheet.
  - `build_opp.py thug|moreau [out.html]` writes the board, using the piece ids in `assets_<name>.json`.
  - `look.py thug|moreau [move@seconds ...]` renders a built board in headless Chromium (needs Playwright).
  - `src/` holds the background-removed source photos: the new ones for these two characters plus the parts reused from Kessler's.
- Python 3.10+, with `pip install pillow numpy opencv-python` (and `playwright` for `look.py`).

### Source photos for the opponents (`puppets/opponents/src/`)
| File | Adobe Stock # | Used for |
|---|---|---|
| t_cap.png | 164677825 | the dock heavy's head and flat cap |
| t_braces.png | 284721306 | his chest, braces, neck and rolled sleeves |
| t_smith.png | 454703316 | his forearms and the open grabbing hand |
| t_boots.png | 314905250 | his shins and work boots |
| m_vest.png | 243141863 | Moreau's head, waistcoat and shirtsleeves |
| m_glasses.png | 289238439 | his round wire glasses and the pinching hand |
| m_phone.png | 262758837 | his forearms and the cigar hand |
| m_apron.png | 224136108 | his white apron |
| fist.png, u_fist.png, walker.png, u_crossarms.png, u_legs_lean.png | 356050861, 274548635, 253014145, 815047120, 237138073 | parts reused from Kessler (fists, thighs, shins) |

## Image licences
The photos in `puppets/*/src` and `puppets/kessler/sources` are Adobe Stock assets (free assets, licensed to this account in December 2026), plus one AI-generated photo made in Figma. The printed pieces in `out*/` are made from them. They're here so the pipeline can be rerun; they aren't licensed for reuse by anyone else. Check Adobe Stock's licence terms before any public release of the game.

## Branches
- **`darkroom`**: the design docs (`docs/`, synced with the claude.ai project "GD"), the exported art (`art/`), the puppet and ending scripts, and small tools (`tools/card-list/`, the card reference page; `tools/card-art/`, the card art kit).
- **`darkroom-game`**: the real game (`darkroom/game/`, TypeScript + Vite), built by Claude Code from `docs/Build prompt - Claude Code.md`, milestone by milestone.
- **`claude/jolly-tesla-dpgskz`**: the first, two-fight Prototype 1 (plain JS), kept for reference.
