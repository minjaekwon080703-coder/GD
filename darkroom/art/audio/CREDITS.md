# Where the music and sounds come from

Every file here was downloaded from a free library on December 10, 2026, then trimmed, made mono where it
helps, levelled and saved as MP3 (the steps are in `game/tools/audio/README.md`). The game plays them
from `game/src/ui/audio.ts`, following `docs/Sound.md`.

To keep the game link under its 512-file cap (Dec 19), the sound effects below travel as one file,
`sfx/pack-sfx.mp3` (`game/tools/audio/pack_sfx.py`), and the six whole score tracks as `music/pack-score.mp3`
(`game/tools/audio/pack_score.py`). The single files the tables name are kept in `game/tools/audio/sfx-src/` and
`score-src/` to rebuild the packs.

**Before a release:** the music is **CC BY 4.0**, so the credit line below has to be shown to players
(it is on the HELP screen's CREDITS tab). The sound effects are **CC0**: no credit needed, given anyway.

## Music: Kevin MacLeod (incompetech.com), CC BY 4.0

Credit line: *"[title]" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License, http://creativecommons.org/licenses/by/4.0/*

| File | Track | Used for | Source |
|---|---|---|---|
| `music/pack-score.mp3` (from game/tools/audio/score-src/night-on-the-docks-trumpet.mp3) | Night on the Docks - Trumpet | the sparse score: title screen and night map | https://incompetech.filmmusic.io/song/4130-night-on-the-docks-trumpet/ |
| `music/pack-score.mp3` (from game/tools/audio/score-src/deadly-roulette.mp3) | Deadly Roulette | street fights | https://incompetech.filmmusic.io/song/3625-deadly-roulette/ |
| `music/pack-score.mp3` (from game/tools/audio/score-src/bass-walker.mp3) | Bass Walker | interrogations (a lone upright bass under the ticking clock) | https://incompetech.filmmusic.io/song/3423-bass-walker/ |
| `music/pack-score.mp3` (from game/tools/audio/score-src/spy-glass.mp3) | Spy Glass | the jazz club's band | https://incompetech.filmmusic.io/song/4410-spy-glass/ |
| `music/pack-score.mp3` (from game/tools/audio/score-src/fig-leaf-rag-distressed.mp3) | Fig Leaf Rag - distressed | the pub piano | https://incompetech.com/music/royalty-free/ (search "Fig Leaf Rag") |
| `music/pack-score.mp3` (from game/tools/audio/score-src/night-in-venice.mp3) | Night in Venice | the diner's radio (the game filters it to sound like a small speaker) | https://incompetech.filmmusic.io/song/5763-night-in-venice/ |

Changes: loudness evened out (to about -18 LUFS) and re-encoded at 96 kbps. Nothing cut.

Added December 11, 2026 (same artist, same license, same credit line). These travel packed four to a file, so the game link stays under its file cap; `game/tools/audio/pack.py` makes the packs (first 150 s of each, levelled to -18 LUFS, mono, 64 kbps, 4 s fade out) and prints where each sits.

| Pack | Track | Used for | Source |
|---|---|---|---|
| `music/pack-heroes.mp3` | Hard Boiled | Ray Doyle's night map | https://incompetech.com/music/royalty-free/ (search "Hard Boiled") |
| `music/pack-heroes.mp3` | Sad Trio | Nora Malone's night map | https://incompetech.com/music/royalty-free/ (search "Sad Trio") |
| `music/pack-heroes.mp3` | As I Figure | John Doe's night map | https://incompetech.com/music/royalty-free/ (search "As I Figure") |
| `music/pack-heroes.mp3` | Covert Affair | Harold Pruitt's night map | https://incompetech.com/music/royalty-free/ (search "Covert Affair") |
| `music/pack-suspects.mp3` | Vanishing | Felix Moreau's interrogation | https://incompetech.com/music/royalty-free/ (search "Vanishing") |
| `music/pack-suspects.mp3` | I Knew a Guy | Dewey Malone's interrogation | https://incompetech.com/music/royalty-free/ (search "I Knew a Guy") |
| `music/pack-suspects.mp3` | Evening Fall - Piano | Vivian Lark's interrogation | https://incompetech.com/music/royalty-free/ (search "Evening Fall - Piano") |
| `music/pack-suspects.mp3` | Intractable | Lyle Whitcomb's interrogation | https://incompetech.com/music/royalty-free/ (search "Intractable") |
| `music/pack-suspects.mp3` | Oppressive Gloom | the Deacon's interrogation | https://incompetech.com/music/royalty-free/ (search "Oppressive Gloom") |
| `music/pack-bosses.mp3` | Night Vigil | the Choirboy's fight | https://incompetech.com/music/royalty-free/ (search "Night Vigil") |
| `music/pack-bosses.mp3` | Mystery Sax | Iron Mike Coyle's fight | https://incompetech.com/music/royalty-free/ (search "Mystery Sax") |
| `music/pack-bosses.mp3` | Smoking Gun | Mickey Shaw's fight | https://incompetech.com/music/royalty-free/ (search "Smoking Gun") |
| `music/pack-bosses.mp3` | Lightless Dawn | the final fight (his old self) | https://incompetech.com/music/royalty-free/ (search "Lightless Dawn") |
| `music/pack-places.mp3` | Amazing Grace 2011 | the chapel's organ | https://incompetech.com/music/royalty-free/ (search "Amazing Grace 2011") |
| `music/pack-places.mp3` | Cool Vibes | the hotel bar | https://incompetech.com/music/royalty-free/ (search "Cool Vibes") |
| `music/pack-places.mp3` | Long Stroll | the pawn shop's radio (small-speaker filter) | https://incompetech.com/music/royalty-free/ (search "Long Stroll") |
| `music/pack-places.mp3` | Rains Will Fall | the endings (the downpour ones pour) | https://incompetech.com/music/royalty-free/ (search "Rains Will Fall") |
| `music/pack-places.mp3` | Peaceful Desolation | the Confession ending | https://incompetech.com/music/royalty-free/ (search "Peaceful Desolation") |

Added December 18, 2026 (same artist, same license, same credit line), packed into `music/pack-lanes.mp3` the same way (`pack.py SRC OUT lanes`).

| Pack | Track | Used for | Source |
|---|---|---|---|
| `music/pack-lanes.mp3` | Dark Fog | street fights in the docks lane | https://incompetech.com/music/royalty-free/ (search "Dark Fog") |
| `music/pack-lanes.mp3` | Dances and Dames | street fights downtown (replaced Hidden Agenda, Dec 19) | https://incompetech.com/music/royalty-free/ (search "Dances and Dames") |
| `music/pack-lanes.mp3` | Interloper | street fights in the hills | https://incompetech.com/music/royalty-free/ (search "Interloper") |
| `music/pack-lanes.mp3` | Investigations | street fights on market street | https://incompetech.com/music/royalty-free/ (search "Investigations") |
| `music/pack-lanes.mp3` | Unanswered Questions | the random nobody's interrogation | https://incompetech.com/music/royalty-free/ (search "Unanswered Questions") |
| `music/pack-lanes.mp3` | Volatile Reaction | the killer's tail (after the pier) | https://incompetech.com/music/royalty-free/ (search "Volatile Reaction") |

## Sound effects: Freesound.org, all CC0 (public domain)

| File | Original | By | Used for | Source |
|---|---|---|---|---|
| `sfx/rain.mp3` | steady rain in the city | roofusj | the rain bed all night (muffled indoors) | https://freesound.org/s/217236/ |
| `sfx/downpour.mp3` | heavey rain | Walter_Odington | the downpour endings (ready; the endings are not built yet) | https://freesound.org/s/26220/ |
| `sfx/stamp.mp3` | traditional stamp | I.fekry | every rubber stamp: damage numbers and words | https://freesound.org/s/470710/ |
| `sfx/tear.mp3` | tearing paper4 | keweldog | a hit tearing the paper | https://freesound.org/s/181773/ |
| `sfx/draw.mp3` | flipCard | Splashdust | cards dealt into the hand | https://freesound.org/s/84322/ |
| `sfx/slide.mp3` | PaperSlide | eyesonlegs | a card played (played backwards for an Echo) | https://freesound.org/s/464302/ |
| `sfx/pin.mp3` | ThumbTack | Nicolas4677 | the pin pushed into the cork on the map | https://freesound.org/s/446634/ |
| `sfx/string.mp3` | String tightens and whips | romeoplank | the map string pulled taut | https://freesound.org/s/337668/ |
| `sfx/lighter.mp3` | Lighter | SomeoneCool15 | the lighter's strike | https://freesound.org/s/423777/ |
| `sfx/burn.mp3` | 1.10_burning-paper | 15GKovacovaJulie | the card crisping to ash | https://freesound.org/s/461075/ |
| `sfx/tick.mp3` | ClockTickSound_01 | abyeditsound | the wall clock in fights and interrogations | https://freesound.org/s/450509/ |
| `sfx/bell.mp3` | TollBell | daytripper | the tower clock's hours, and the single 3:15 bell | https://freesound.org/s/73678/ |
| `sfx/reel.mp3` | Film Projector - Reel Runs Out | Stefan021 | the rewind (sped up as it plays) | https://freesound.org/s/411981/ |
| `sfx/phone.mp3` | Phone Old Landline Ringing | robotjay | the 10:00 call | https://freesound.org/s/275163/ |
| `sfx/type.mp3` | Typewriter.mp3 | pakasit21 | the voice's letters typing out (four single keys) | https://freesound.org/s/138049/ |
| `sfx/steps.mp3` | Footsteps on Wooden Floor | ftpalad | his steps on the office floorboards in the 3D room (four single steps) | https://freesound.org/s/119914/ |
| `sfx/door.mp3` | Door - Creak | JarredGibb | the office door creaking open and shut | https://freesound.org/s/219499/ |
| `sfx/hiss.mp3` | am band static | cognito perceptu | the phone-line hiss under the voice | https://freesound.org/s/38693/ |

The sound effects were taken from Freesound's high-quality MP3 previews (no account needed), then trimmed.

## Not found yet

- The Choirboy singing low in Russian (needs a singer; nothing free fits).
- The pub piano's one wrong note at the same minute every loop (could be added by detuning one note in the game).
- A hover sound for cards was left out on purpose: it fires constantly and gets tiring. Easy to add if wanted.
