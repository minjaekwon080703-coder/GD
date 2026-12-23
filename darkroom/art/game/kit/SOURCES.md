# Kit sources

- `clip.webp`: Adobe Stock #1726978946, "single paper clip isolated on white background" (a binder clip), free tier, licensed December 10, 2026. Cut out, greyscale, posterized. The clue mark when Shapes with colours is ON.
- `magnifier.webp`: Adobe Stock #441741855, "Vintage magnifier isolated on white background", free tier, licensed December 10, 2026. Cut out with the glass cleared, greyscale, posterized. Lies on the hover notes; lens centre (403.4, 115.6), glass radius 101.4 in its own 520 x 258 pixels.

## First-person hands (game/kessler/handOpen.webp, handPoint.webp), Dec 10
- Adobe Stock 520135135 (free tier): open gripping hand. Cut out, grey, halftone, pale rim.
- Adobe Stock 129534859 (free tier): pointing hand in a suit sleeve. Same treatment.

## Stop props (game/props/*.webp), Dec 10
Adobe Stock, free tier, licensed with the person's yes. Cut out with `game/tools/art/cutout.py` (background flooded away, grey with a warm paper tone, faint print dot, pale paper rim).
- bottle 249591533, mug 369330872, cup 532192366, candle 76945172, gloves 168886977, medicine 170008684, phone 292444167, box 68143196, ashtray 144254062, bag 381181146 (one of four views), cross 70402568, pot 66006599, can 277933724, guitar 99801618.
- Licensed but not used: 222664695 (pecan pie, not on a plain background).
- cat 592264072 (the stray cat on the map), licensed Dec 10 with the person's yes. Dec 17: split by game/tools/cat/make_cat.py into props/cat-body.webp (eyes darkened), props/cat-eyes.webp (the eyes alone, tinted by Guilt in the game) and props/cat-paw.webp (its left foreleg); paper/cash-tag-black.webp is the tutorial tag darkened for the cat's lines.
- cat poses (Dec 17, free Stock, licensed by this thread): 480102055 (one sheet of four: side, back, front, yawn), 480102059 (profile), 179825997 (beckon, paw raised), 220772218 (by a rotary phone, body greyed). Cut by game/tools/cat/make_poses.py (source folder as argument) into props/cat-<pose>.webp plus props/cat-<pose>-eyes.webp where its eyes show. All inlined (vite INLINE).
- Office furniture cutouts (game/props), Dec 10, licensed with the person's yes: chair 251889273, safe 290384225, wardrobe (corner cabinet) 509677263, filing 169258918.
- `game/map/print-phone.webp`: Adobe Stock 94411107 (phone booth at night), cropped, grey, print dot. The phone booth stop's print.

- silhouette.webp: Sol Abrams as a black silhouette for the endings (never his face). Made from the existing figure cutout blobs/1cf8ede9ba2efbf7d589b9932e0161ac.webp (the faceless man in hat and coat, same source as that board), filled black.

## Ray Doyle (licensed Dec 10, 2026, Adobe Stock free tier; the person OK'd more licences for design)
- `game/ray/cylinder.webp`: Adobe Stock 304106328 (revolver open, monochrome), cylinder cut out end-on. Ray's Nerve.
- `game/ray/round.webp`: Adobe Stock 164516405 (.357 rounds in an open cylinder), one case head cut out, greyscale. A live round.
- Licensed but not used: Adobe Stock 459116929 (fired casings, side view only).

- Ray Doyle puppet (Dec 10): 1173601708 (boy in grey suit: head, jacket), 1020500156 (grey suit: legs, sleeves). Free tier.
- Ray bedroom (Dec 11), art/game/ray/room: cot 262669340, footlocker 211659665, radio 282055855, typewriter 252116692, dresser 272158480, class photo 445719818, desk 537092138. Free tier.

## Character rooms (loose-ends thread, Dec 11, 2026; Adobe Stock free tier)
- John Doe's drunk tank, art/game/john/room: bars 363924454, slat bench 438515156, bucket 403655213, brick 668155639, envelope 535166474 (also Pruitt's friend's envelope), drain grate 141554100 (cropped, turned), plaster for the tally wall 1574769609 (scratches drawn on).
- Nora Malone's counting room, art/game/nora/room: adding machine 384211143 (cut out with rembg), ledger stack 1950023073, ledger covers 214748322, chapel window view 572745113. The desk is Ray's (537092138).
- Harold Pruitt's attorney room, art/game/pruitt/room: sign-in book 134668298 (rows drawn on), frosted glass 313897853, transcript box 258923781. The desk is Ray's.
- Dewey Malone's head (loose-ends thread, Dec 11): Adobe Stock 246244147, cut with rembg and printed like the table nobodies into a copy of nob4's atlas (game/src/ui/art.ts DEWEY). Script: dewey_head.py, kept in /mnt/project-files/darkroom/loose-ends-2/tools/.

### Ending photos (Ray, Nora, John, Pruitt)
One sheet, art/blobs/7d0a98de22738ffb74aebbc3ba0f2316.webp (6 x 4 cells, 940 x 704), made by game/tools/art/endings/endings2.py (on top of endings.py)
(sources expected in /tmp/endsrc; rembg isnet-general-use cutouts of the faces). Adobe Stock (free licence):
- Faces: 1173601708 (Ray), 310060381 (Nora), 468714326 (John), 227531059 (Pruitt), the same photos as their puppets.
- 376877232 noir office desk with typewriter (backgrounds), 306268183 old paper (cards, Courier page), 363924454 cell bars.
- Scene photos (redo, one per ending): 168632369 sink drain, 349966576 porch, 240886769 empty frame, 314870095 church door, 112735425 old letters, 307649099 cemetery, 72335662 park at night, 429766379 clock tower, 330595920 money envelope, 1901067359 ledger page.
- Also reused from the game: back/pier-fog, john/plain + room/envelope, nora/frame + v-plain, pruitt/original + room/fog, kit/clock-*, kit/envelope.

### Night map stop prints and furniture boxes (loose-ends thread, Dec 11)
- art/game/map/print-*.webp: pawn 354514010, gym 308985297, doctor 661254376, darkroom 560960487, booth 120955140.
- art/game/map/print-beat.webp (Dec 19): Shaw's beat, cropped from the streetlamp photo Adobe Stock 485109177 already licensed for Kessler's backdrop (puppets/kessler/sources/raw), grey with a print dot.
- art/game/props/box: metal-side 702106560, metal-top 446068088 (papered on the sides/top of furniture boxes in room.ts photoBox).

### Enlarger and sink trays (strings-and-pacing thread, Dec 11; person picked Wikimedia photo cutouts)
- art/game/props/enlarger.webp: "Enlarger, photographic (AM 650293-1)", Auckland War Memorial Museum, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Enlarger,_photographic_(AM_650293-1).jpg. Background removed with rembg (isnet-general-use), museum tag painted out, then tools/art/cutout.py. Credited on HELP > CREDITS.
- art/game/props/tray.webp: "Eastman Kodak Darkroom Tray" (DPLA, page 1), Eastman Kodak Company, public domain, https://commons.wikimedia.org/wiki/File:Eastman_Kodak_Darkroom_Tray_-_DPLA_-_6d4d4f5c4399519ab48bed18a53562eb_(page_1).jpg
- The sink counter's body reuses props/box/wood-side + wood-top.

## UI polish (Dec 11, 2026), all via Wikimedia Commons, credited on HELP > CREDITS
- art/game/select/folder.webp: "Manila folder.jpg" by allispossible.org.uk, CC BY 2.0. Background cut, colour aged (game/tools/art/folder.py).
- art/game/ceil/tin.webp: "Embossed pressed tin ceiling in drawing room of Antrim House.jpg" by Pseudopanax, public domain. A strip of the border, mirrored to tile (game/tools/art/ceilings.py).
- art/game/ceil/plaster.webp: "Ceiling sheetrock damaged by water so paint was peeling.jpg" by Tomwsulcer, CC0. Used as the water stain on the tin.
- game/src/ui/cursor/nib*.png: "Pen, dip (AM 1982.39-1)", Auckland War Memorial Museum, CC BY 4.0 (Pruitt's cursor).
- game/src/ui/cursor/revolver*.png: "Revolver, cartridge (AM 1982.80-2)", Auckland War Memorial Museum, CC BY 4.0 (Ray's cursor).
- game/src/ui/cursor/pencil*.png: "Wooden pencils sharpened with knife.jpg" by PoetVeches, CC BY-SA 4.0 (Nora's cursor).
- game/src/ui/cursor/loupe*.png and nail*.png: the kit's own magnifier and spike photos (Kessler, John). Made by game/tools/art/cursors.py.
- art/game/kit/old-badge.webp: "Badge of the Montgomery County Police Department.png" by Montgomery County Police Department, public domain (https://commons.wikimedia.org/wiki/File:Badge_of_the_Montgomery_County_Police_Department.png). Cut out for the Old badge keepsake.

## Playtest round 2 (Dec 13, 2026)
- funeral-card.webp: built from the "Prayer card" card photo (Albrecht Dürer, Study of hands, 1506, public domain, see tools/card-art-heroes/sources.json n-prayer-card) on a mourning card, Special Elite type.
- smokes.webp: cut out from the "Bummed smoke" card photo (see tools/card-art-heroes/sources.json j-bummed-smoke).
- silhouette.webp: the same Abrams outline, repainted as a printed paper cutout (coat seams, hat band, back light, grain).

## Playtest round 3 (Dec 14, 2026)
- ../props/cuffs.webp (handcuffs in the fight pocket): "Handcuffs with black background" by JobsForFelonsHub, CC BY 2.0 (https://www.flickr.com/photos/144110575@N07/27654580142), fetched through Openverse; cut out and toned by tools/art/cutout.py.
- ../nora/room/safe.webp (the Deacon's safe in Nora's counting room): "Old Safe" by scotted400, CC BY 2.0 (https://www.flickr.com/photos/scotted400/), fetched through Openverse (id 3259cb55-e2f7-4a46-af72-1244775f5576); front cropped and toned.
- ../props/boards.webp (each hero's case board photos, 4 x 4 cells): cut from the heroes' own card photos (credits in darkroom/tools/card-art-heroes: r-lineup, r-desk-sergeant, r-his-last-stop, r-one-way-glass; n-funeral-notice, n-confession, n-ferry-stub, n-his-handwriting; j-most-wanted, j-wanted-man, j-where-am-i, j-what-did-i-do; p-exhibit-a, p-sworn-statement, p-the-deacon-s-men, p-the-petition).

## Real paper for the cash, the buttons and END TURN (Dec 17, 2026)
Files in art/game/paper/, used by game/src/ui/paper-kit.css (9-slice border images) and room.ts paper({ kit }).
- cash-tag.webp: the right-hand tag of "荷札 - paper tags" by karitsu, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:%E8%8D%B7%E6%9C%AD_-_paper_tags_(6882913383).jpg ; straightened, left half mirrored (the photo cut the right corner off), turned so the eyelet is on the left, toned down.
- tab.webp: the tab of "Manila folder" by allispossible.org.uk, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Manila_folder.jpg ; cut out, toned toward grey.
- stamp-rules.webp: the two inked rules of "Censored stamp" by Piotr VaGla Waglowski, public domain, https://commons.wikimedia.org/wiki/File:Censored_stamp.jpg ; the letters taken out, the red ink kept as alpha.

### More real paper (Dec 17, 2026, second pass)
- `game/paper/index-card.webp` (500x300): "3x5 Notecard" from Wikimedia Commons (https://commons.wikimedia.org/wiki/File:3x5_Notecard.jpg), public domain. Colour toned to 0.75. Used for the interrogation stance cards and the opened THE CASE note.
- `game/paper/tab-red.webp`: the manila folder tab above (allispossible.org.uk, CC BY 2.0) multiplied with dark red. Used for the HOW YOU SIT header, the DRAW ONE price chip and armed scene buttons.
- Reused: the cash tag for hover notes and first-night notes, the folder tab for the shut THE CASE tab and case board name strips, the cards' newsprint scan for CLIPPINGS ON THE DESK, and the boards' grey paper scan for the clock and loop slips.

## Washed-up boxer puppet (Dec 13, 2026)

A collage from four public-domain photos on Wikimedia Commons (redone Dec 17) (cut and printed by puppets/opponents/cut.py, rig_boxer.py):
- head: "Man with homemade pipe, Washington, D.C.8a03075v.jpg" (FSA/OWI, Library of Congress, public domain)
- chest and trunks: "Bobby Fuller, boxer, ca. 1945 - photograph by Phil Ward (4328871377).jpg" (no known restrictions)
- arms and gloves: "Max Schmeling NYWTS.jpg" (New York World-Telegram & Sun collection, Library of Congress, no known restrictions)
- legs and boots: "South African boxer Fred) Storbeck LCCN2014691152.jpg" (Bain News Service, public domain)

## Seven more street-enemy puppets (Dec 17, 2026)

Collages from public-domain photos on Wikimedia Commons (Library of Congress: Harris & Ewing, Bain News Service, FSA/OWI, National Photo Company; Nationaal Archief; Fortepan; museum object photos), cut by puppets/opponents/cut.py with rig_<name>.py built by auto.py and mk_rig.py. Files in puppets/opponents/src:
- sh_head (FSA: Edgar Coffman, Anderson County, Tennessee), sh_top and sh_legs ("PHOTOGRAPHER WITH LARGE FORMAT CAMERA LCCN2016865471"), sh_arm (J. van Tilburg, Den Haag, Nationaal Archief): Shutterbug
- x_boater (Leo Ditrichstein), x_capsuit (John Moisant cph.3b16491), x_blacksuit (John Nance Garner cph.3b31746), p_card ("Print, playing-card, advertisement (BM 1896,0501.1616)"): Card sharp
- x_profile ("Man, moustache, hat, portrait Fortepan 25858"), x_raincoat (James Perry Goodbody), x_blacksuit, x_overcoat (Hippolyte Ducos, 1932): The Tail
- x_cop ("Heads White House police ... June 25"), x_cop2 ("BRITISH COMMISSION TO U.S. INSPECTOR D.O. O'DONNELL"), p_stick ("Nightstick used by St. Louis Policeman"): Vice sergeant
- x_bowler2 ("Oscar" of Waldorf Astoria LCCN2016848257), x_bowlercoat (Eliodoro Yañez, LOC), x_cop2 sleeve, p_gloves (Hallwylska museet 85841, CC0): The Cleaner
- x_flatcap ("Oude mannen op Waterlooplein brengen dronk uit", Nationaal Archief, CC0), x_belted (soldier in belted mackinaw, WWI portrait), x_raincoat sleeve, p_lamp (kerosene lamp, CC0): The Torch
- x_bowlerhead (John Philip Bagwell), x_furcoat (Italo Balbo), x_cop2 and x_overcoat sleeves and legs, p_knux (brass knuckles, CC0): Loan shark's collector

## Random events (Dec 22, 2026)
Free Adobe Stock photos, cropped, greyed and darkened by game/tools/art/events.py into art/game/events/<id>.webp (720x540):
hearse 660896951, shells 520811430, wallet 1244569974, photographer 692474447, doctors-bag 116805293, burning-car 142532995, wedding 303788568, put-away 404044371,
flood 474864578, barber 245333568, runner 240441892, newsman 603391786, laundry 1665024760, police-car 123621014, soup 314028987, same-man 537218668.
The map pin, art/game/map/print-event.webp: 478173158.
- Dec 23: collection-plate 334584912 (also on two of Nora's cards)
- Dec 23, the other events of the other four heroes, cropped and toned (faces left out of the frame):
  - locker: "Lockers" by Paris on Ponce & Le Maison Rouge, CC BY 2.0, https://www.flickr.com/photos/parisonponce/7711193768 (Open Images file 00c4da254151ea38)
  - kitchen-light: "foggy night with a christmas tree" by Susan Sermoneta, CC BY 2.0, https://www.flickr.com/photos/en321/3150637110 (Open Images file 9d1c6186f573beab)
  - last-ferry: "Steamboat Turning on the Mississippi River" by Chad Kainz, CC BY 2.0, https://www.flickr.com/photos/smaedli/4120708067 (Open Images file e1753b64a3d6628e)
  - bar-tab: "Untitled" by Thomas Leuthard, CC BY 2.0, https://www.flickr.com/photos/thomasleuthard/14682087454 (Open Images file 7bdf186459030262)
  - bench: "Napping on the Coffin Bench" by Travis Wise, CC BY 2.0, https://www.flickr.com/photos/photographingtravis/15049219700 (Open Images file b8ff648000a7e7b6)
  - affidavit: "Savannah Courthouse" by Paul Luffel, CC BY 2.0, https://www.flickr.com/photos/pakaloeff/260682259 (Open Images file 56bb10465d68c889)
  - juror-nine: "Foggy Night" by Pratap Sankar, CC BY 2.0, https://www.flickr.com/photos/gugugagaa/5513842838 (Open Images file 8d99291d62f2ab58)

## The other four heroes' own street enemies (Dec 22, 2026)
No new photos: 23 collages from pictures already credited in this file, cut and mixed anew by puppets/opponents/own_heads.py (heads, hats, props) and own_faces_specs.py (which photo each limb comes from). Eyes are covered by the brim's shadow.
- John's: temperance man, big spender, bounty man, bottle thrower, man you see twice. Pruitt's: heckler, windmill, loudmouth, process server, old client.
- Ray's: Patrolman Russo (sh_top face, x_cop cap), bogus cop (x_boater, x_cop2 cap), Internal Affairs man (x_bowler2), sergeant (x_cop2), rookie (n_sold_l, x_cop cap), palooka (n_miner, x_flatcap).
- Nora's: deadbeat (n_tophat face, n_noir hat), old money (x_bowlerhead face, n_tophat hat), card dealer (x_profile), card banker (x_cop face, x_boater hat), card lookout (x_flatcap face, sh_top hat), rival bookkeeper (m_glasses), man in the wet coat (x_overcoat).
- The two junk cards (Loose bottle, Papers): card pictures from existing props, tools/card-art-heroes/own_junk.py.
