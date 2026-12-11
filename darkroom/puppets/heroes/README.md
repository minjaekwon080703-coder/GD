# Heroes' own parts (Dec 11)

Ray, Nora, John and Pruitt used to borrow Kessler's arms, fists and legs (and his joint positions). Each now has
their own pieces and, except Ray, their own joint frame (Nora lean and drawn 10% smaller, John lean, Pruitt between
lean and Kessler's build).

- `pieces/<hero>/`: every puppet piece (pieces.json + webp at 2x), cut with the Kessler puppet kit
  (puppets/kessler/scripts) plus the per-hero specs that were in the cut-down-reuse thread's tools
  (/mnt/project-files/darkroom/shared-parts/tools/heroes_rig.py, with FRAMES for the joints).
- `make_sets.py`: run from darkroom/ on the sets as puppets/<hero>/make_set.mjs leaves them. Packs each hero into one
  atlas (art/game/<hero>/atlas.webp, listed in game/src/ui/hero-pz.ts), rewrites game/src/ui/<hero>-set.ts, moves the
  brads to the hero's joints and writes game/src/ui/hero-frames.css (joint pivots; Pruitt's coat narrows while he moves).
- game/src/ui/hero-pic.ts draws atlas pieces elsewhere: first-person fists and sleeves, room hands, map pin, select photo.

Stock sources (free licences): Ray fists 361521555, point 323025868; Nora body 313121087, head 392891198, fist 132676826,
point 346581973; John arms 468714326, taped fists 436571701, point 292288154, legs 52577506; Pruitt arms and gloved fist
368035865, point glove 716545075, legs 299377568.
