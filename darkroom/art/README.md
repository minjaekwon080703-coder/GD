# Darkroom art (exported from the Design canvas "Darkroom")

The finished mockup boards and every image they use, so the game can reuse the real art.

- `boards/` the boards as they are on the canvas (`.dc.html`, the canvas's HTML format: markup inside `<x-dc>`, styles in `<helmet><style>`, a small script class at the end). Image paths point to `../blobs/`.
  - `Main` title screen · `Kessler-mix` Kessler's puppet (idle and moves) · `Puppet-dock-heavy`, `Puppet-moreau` the two opponents · `Fight-street`, `Fight-interrogation` the fight screen · `Night-map` the case-board map (bare cork behind the lanes) · `Cards-template` the card template · `Cards-silver-clock` the silver-print paper and the time-cost clock stamp · `Cards-art` every card art window with its export name · `Puppet-hired-muscle`, `Puppet-pickpocket`, `Puppet-knife-man`, `Puppet-crooked-cop`, `Puppet-corner-boys`, `Puppet-deacons-men` the street enemies · `Card-collection` the contact sheets (cards and enemies; see `../docs/Contact sheets.md`) · `Cards-shapes` the three card shapes compared · `Endings` the nine ending photos · `Kessler-photo`, `Kessler-drawn`, `Kessler-rig`, `Kessler-patchwork`, `Kessler-noir`, `Kessler-collage` the earlier Kessler tests, oldest first
  - `canvas.json` the canvas layout (where each board sits)
- `cards/` the **finished card art**, the photo window only, at 352×248, named `card-<name>.webp` (lower case, words joined by hyphens). All 89: the six starting-deck prints, all 81 reward cards, Wound and Doubt. Built with `../tools/card-art/`. The game builds the frame (paper, edge, stamps, rules, Dirty stain, upgrades) around them; a card without a file gets an empty window.
- `blobs/` the images (printed cut-outs, puppet pieces, backdrops, paper textures), named by their canvas id.
- `fonts/` only Top Secret (its license allows it). **Boston Traffic** (`ce5ef62ca2fe6f88d771be8429a4dbf5.ttf`) and **28 Days Later** (`51be6e4f21e6ecefb34df48805c5ee32.ttf`) came with no license file, so they aren't committed: put your own copies here under those names.
- Courier Prime is a free Google font.
- The look rules are in `../docs/Look.md`. Puppet scripts and rig data are in `../puppets/`; the ending collages in `../endings/out/`.
