import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// Which cards have their own art window (art/cards/card-<card id>.webp). Read when the game starts or builds.
const cardArt = readdirSync(new URL('../art/cards', import.meta.url)).filter((f) => /^card-.+\.webp$/.test(f)).map((f) => f.slice(5, -5));

// Small pictures written into the built code as data: URLs, so the published game
// needs fewer files (the game link holds at most 512). Code must name each path in full: a path built
// from a template (`print-${name}`) is not swapped, so such pictures stay files (Dec 19 merge fix).
const INLINE = ['game/kessler/mirror.webp', 'game/props/matchbox.webp', 'game/props/cuffs.webp', 'game/props/boards.webp', 'game/nora/room/safe.webp', 'game/kit/old-badge.webp', 'game/kit/funeral-card.webp', 'game/kit/smokes.webp', 'game/props/bottle.webp', 'game/ray/call-hand.webp', 'game/nora/call-hand.webp', 'game/john/call-hand.webp', 'game/pruitt/call-hand.webp', 'game/map/print-pawn.webp', 'game/map/print-event.webp', 'game/map/print-gym.webp', 'game/map/print-beat.webp', 'game/map/print-doctor.webp', 'game/map/print-darkroom.webp', 'game/map/print-booth.webp', 'game/props/box/metal-side.webp', 'game/props/box/metal-top.webp', 'game/props/box/wood-side.webp', 'game/props/box/wood-top.webp', 'game/kit/clock-hour.png', 'game/kit/clock-minute.png', 'game/nora/candle-lit.webp', 'game/nora/candle-out.webp', 'game/john/shot-empty.webp', 'game/john/shot-full.webp',
  // Harold Pruitt's card papers, aspirin tin and tablet, and the small puppet pieces; and four small older pictures, to make room
  'game/pruitt/carbon.webp', 'game/pruitt/original.webp', 'game/pruitt/certified.webp', 'game/pruitt/exhibit.webp', 'game/pruitt/tablet.webp', 'game/pruitt/tin.webp',
  'game/cards/paper-photo.webp', 'game/ray/round.webp', 'game/kit/spike.webp', 'game/title/clipping-photo.webp',
  // Dec 17: eight tiny Kessler/Moreau pieces, to make room on the game link for the eight street-enemy puppet atlases
  'game/kessler/pointF.webp', 'game/kessler/foreB.webp', 'game/cards/paper-casefile.webp', 'game/kessler/jabF.webp', 'game/kessler/fistB.webp', 'game/moreau/upperF.webp', 'game/kessler/fistF.webp', 'game/kessler/upperB.webp',
  // Dec 17: one more, to keep the game link under its 512-file cap
  'game/kit/envelope.webp',
  // Dec 22: the exhibits (Slay-the-Spire-style relics), one small cut-out each
  'game/exhibits/police-cap.webp', 'game/exhibits/ring-bell.webp', 'game/exhibits/jump-rope.webp', 'game/exhibits/gym-whistle.webp', 'game/exhibits/two-headed-coin.webp', 'game/exhibits/inkwell.webp', 'game/exhibits/abacus.webp', 'game/exhibits/life-ring.webp', 'game/exhibits/ships-bell.webp', 'game/exhibits/poor-box.webp', 'game/exhibits/ice-bucket.webp', 'game/exhibits/cocktail-shaker.webp', 'game/exhibits/pledge.webp', 'game/exhibits/wine-cork.webp', 'game/exhibits/moonshine.webp', 'game/exhibits/law-book.webp', 'game/exhibits/rubber-stamp.webp', 'game/exhibits/water-pitcher.webp', 'game/exhibits/wall-clock.webp', 'game/exhibits/briefcase.webp',
  'game/exhibits/matchbox.webp', 'game/exhibits/bent-nail.webp', 'game/exhibits/dice.webp', 'game/exhibits/phone-cord.webp', 'game/exhibits/red-handkerchief.webp', 'game/exhibits/broken-glasses.webp', 'game/exhibits/cigar-tin.webp', 'game/exhibits/umbrella.webp', 'game/exhibits/bus-ticket.webp', 'game/exhibits/cold-coffee.webp', 'game/exhibits/key-ring.webp', 'game/exhibits/candle-end.webp', 'game/exhibits/dog-tag.webp', 'game/exhibits/empty-bottle.webp', 'game/exhibits/ashtray.webp', 'game/exhibits/magnifying-glass.webp', 'game/exhibits/black-glove.webp', 'game/exhibits/wallet-photo.webp', 'game/exhibits/pawn-ticket.webp', 'game/exhibits/wedding-ring.webp', 'game/exhibits/handcuffs.webp', 'game/exhibits/spent-bullet.webp', 'game/exhibits/pipe-wrench.webp', 'game/exhibits/marked-ace.webp', 'game/exhibits/sewing-kit.webp', 'game/exhibits/alarm-clock.webp', 'game/exhibits/rolled-newspaper.webp', 'game/exhibits/eight-ball.webp', 'game/exhibits/love-letter.webp', 'game/exhibits/compass.webp', 'game/exhibits/hotel-key.webp', 'game/exhibits/film-spool.webp', 'game/exhibits/leather-belt.webp', 'game/exhibits/chess-knight.webp', 'game/exhibits/firecracker.webp', 'game/exhibits/blackthorn.webp', 'game/exhibits/dead-bulb.webp', 'game/exhibits/dead-mans-shoes.webp', 'game/exhibits/wanted-poster.webp', 'game/exhibits/pill-bottle.webp', 'game/exhibits/straight-razor.webp',
  'game/exhibits/gauze.webp', 'game/exhibits/boxing-gloves.webp', 'game/exhibits/brick.webp', 'game/exhibits/toy-car.webp', 'game/exhibits/radio.webp', 'game/exhibits/typewriter.webp', 'game/exhibits/adding-machine.webp', 'game/exhibits/beer-mug.webp', 'game/exhibits/coffee-pot.webp', 'game/exhibits/shot-glass.webp', 'game/exhibits/mint-tin.webp', 'game/exhibits/toe-tag.webp', 'game/exhibits/buffalo-nickel.webp', 'game/exhibits/roll-of-bills.webp', 'game/exhibits/raffle-ticket.webp', 'game/exhibits/black-ledger.webp', 'game/exhibits/bucket.webp', 'game/exhibits/lockbox.webp', 'game/exhibits/class-photo.webp', 'game/exhibits/case-envelope.webp', 'game/exhibits/safelight.webp', 'game/exhibits/developing-tray.webp', 'game/exhibits/film-can.webp', 'game/exhibits/paper-spike.webp', 'game/exhibits/binder-clip.webp', 'game/exhibits/revolver-cylinder.webp', 'game/exhibits/chapel-cross.webp', 'game/exhibits/guitar.webp', 'game/exhibits/little-safe.webp', 'game/exhibits/fedora.webp', 'game/exhibits/smokes.webp', 'game/exhibits/ether.webp', 'game/exhibits/guest-book.webp', 'game/exhibits/sealed-letter.webp', 'game/exhibits/doctors-bag.webp', 'game/exhibits/binoculars.webp', 'game/exhibits/dagger.webp', 'game/exhibits/hourglass.webp', 'game/exhibits/horseshoe.webp', 'game/exhibits/gramophone.webp', 'game/exhibits/domino.webp', 'game/exhibits/teddy-bear.webp', 'game/exhibits/pearl-necklace.webp', 'game/exhibits/mousetrap.webp', 'game/exhibits/street-lamp.webp', 'game/exhibits/perfume.webp', 'game/exhibits/hand-mirror.webp', 'game/exhibits/corkscrew.webp', 'game/exhibits/evil-eye.webp', 'game/exhibits/gas-mask.webp', 'game/exhibits/padlock.webp', 'game/exhibits/scales.webp', 'game/exhibits/briar-pipe.webp', 'game/exhibits/gavel.webp', 'game/exhibits/dynamite.webp', 'game/exhibits/desk-bell.webp', 'game/exhibits/voodoo-doll.webp', 'game/exhibits/skull.webp', 'game/exhibits/suitcase.webp',
  // Dec 18: three keepsake pictures
  'game/keeps/hymnal.webp', 'game/keeps/silver-dollar.webp', 'game/keeps/cargo-hook.webp',
  // Dec 17: the black cat (body, eyes, paw)
  'game/props/cat-body.webp', 'game/props/cat-eyes.webp', 'game/props/cat-paw.webp', 'game/paper/cash-tag-black.webp', 'game/paper/phone-slip.webp', 'game/paper/scorch.webp',
  'game/props/cat-beckon.webp', 'game/props/cat-beckon-eyes.webp', 'game/props/cat-front.webp', 'game/props/cat-front-eyes.webp', 'game/props/cat-side.webp', 'game/props/cat-side-eyes.webp', 'game/props/cat-back.webp', 'game/props/cat-yawn.webp', 'game/props/cat-profile.webp', 'game/props/cat-phone.webp', 'game/props/cat-phone-eyes.webp',
  // the cutouts in John's, Nora's and Pruitt's rooms (all but the frosted glass)
  'game/john/room/bench.webp', 'game/john/room/tally.webp', 'game/john/room/bucket.webp', 'game/john/room/brick.webp', 'game/john/room/envelope.webp', 'game/john/room/drain.webp', 'game/john/room/bars.webp',
  'game/nora/room/adder.webp', 'game/nora/room/chapel.webp', 'game/nora/room/ledgers.webp', 'game/nora/room/ledger-red.webp', 'game/nora/room/ledger-green.webp', 'game/nora/room/ledger-buff.webp',
  'game/pruitt/room/signin.webp', 'game/pruitt/room/box.webp',
  // the new stop wall photos (Dec 11) and the stop/table surface atlas
  'blobs/2004ed9f0a87a9ba3d15e538d14353c2.webp', 'blobs/4206bf71ba616d0269065d2ae7f9e111.webp', 'blobs/6a02341405a51ea6df12e51fddb27473.webp', 'blobs/7acc6fec0dc9561243bbe40a3ac74093.webp', 'blobs/d47fb867a105d5a1c53785c715389da6.webp', 'blobs/dfec401826337e5ddd3c581c38c5a3a7.webp', 'blobs/ef0853b0a94a3ac7455f5ccfcf91b4c7.webp', 'blobs/fda13c114a62b86217ff0f3bd7077141.webp',
  // each hero room's own wall, floor, door, window view, chair and desk (Wikimedia Commons PD/CC0, Dec 11)
  'game/ray/room/wall.webp', 'game/ray/room/floor.webp', 'game/ray/room/door.webp', 'game/ray/room/window.webp', 'game/john/room/wall.webp', 'game/john/room/floor.webp', 'game/john/room/door.webp', 'game/john/room/window.webp', 'game/nora/room/wall.webp', 'game/nora/room/floor.webp', 'game/nora/room/door.webp', 'game/nora/room/window.webp', 'game/pruitt/room/wall.webp', 'game/pruitt/room/floor.webp', 'game/pruitt/room/door.webp', 'game/pruitt/room/window.webp', 'game/ray/room/chair.webp', 'game/nora/room/chair.webp', 'game/pruitt/room/chair.webp', 'game/john/room/stool.webp', 'game/nora/room/desk.webp', 'game/pruitt/room/desk.webp', 'game/pruitt/room/envelope.webp',
  // the Flashback cut scene's own prints (Dec 11)
  'game/flashback/table.webp', 'game/flashback/courier.webp', 'game/flashback/studio.webp', 'game/flashback/court.webp', 'game/flashback/backroom.webp', 'game/flashback/police.webp', 'game/flashback/visit.webp', 'game/flashback/morgue.webp', 'game/flashback/bench.webp',
  // the first-person interrogation hands (Dec 13)
  'game/fp/fp-a-l.webp', 'game/fp/fp-a-r.webp',
  // Moreau's glasses (3 KB), to make room for his table puppet's sheet (Dec 13)
  'game/moreau/glasses.webp',
  // the other heroes' item and keepsake photos (Dec 17)
  'game/items/aspirin.webp', 'game/items/aspirin-bottle.webp', 'game/items/borrowed-hat.webp', 'game/items/candle-stub.webp', 'game/items/handcuffs.webp', 'game/items/holy-water.webp', 'game/items/hush-money.webp', 'game/items/iodine.webp', 'game/items/lost-found.webp', 'game/items/patrol-lift.webp', 'game/items/pint-of-rye.webp', 'game/items/sealed-envelope.webp', 'game/items/smelling-salts.webp', 'game/items/speed-loader.webp', 'game/items/subpoena.webp', 'game/items/taxi-fare.webp', 'game/items/teletype.webp',
  'game/keeps/call-box-key.webp', 'game/keeps/calling-card.webp', 'game/keeps/church-key.webp', 'game/keeps/coyle-brass.webp', 'game/keeps/dime.webp', 'game/keeps/ferry-timetable.webp', 'game/keeps/handkerchief.webp', 'game/keeps/law-ring.webp', 'game/keeps/loupe.webp', 'game/keeps/pencil.webp', 'game/keeps/pitch-pipe.webp', 'game/keeps/press-card.webp', 'game/keeps/red-pen.webp', 'game/keeps/rosary.webp', 'game/keeps/spectacles.webp', 'game/keeps/st-michael.webp', 'game/keeps/steno-pencil.webp', 'game/keeps/stopped-watch.webp', 'game/keeps/taped-knuckles.webp', 'game/keeps/tide-chart.webp', 'game/keeps/visitors-pass.webp', 'game/keeps/wanted-poster.webp', 'game/keeps/whistle.webp',
  // the real paper for the cash tag, the button tabs and END TURN's stamp (Dec 17)
  'game/symbols/sheet.webp', // Dec 22: the fight symbols
  'game/paper/tab.webp', 'game/paper/cash-tag.webp', 'game/paper/stamp-rules.webp', 'game/paper/index-card.webp', 'game/paper/tab-red.webp',
  // Dec 19 file-count cut: every picture the code names in full whose size times its mentions is under 20 KB
  // (picked by tools/inline-pick.py; 132 files, about 1.6 MB more code)
  'blobs/003be4e6f90624ffcbbe2684dd657086.webp', 'blobs/021680dd6d41efe6653f43bcf1583c20.webp', 'blobs/0956613986b08e59573ece7f28a1cec3.webp', 'blobs/0976699061810c7fb06bf912eb2a1c56.webp', 'blobs/0ab6c29a06c8714ed40e66510ecdaf8c.webp', 'blobs/0f7d864cdaec38960e15865ab5b850e0.webp',
  'blobs/12137916749be4cb15dade847ff9b481.webp', 'blobs/16b0e04d8bc5ddd4c8f4765677173e22.webp', 'blobs/196d460f0b98cf03a9c7246d731a02c6.webp', 'blobs/1a24fe097583183fc417f54e1c924a14.webp', 'blobs/1a5599a4cbea0aff063ecd7e869dd6b7.webp', 'blobs/1a64fc34f48d8a5dad3c03e1c86ec88a.webp',
  'blobs/1a7afb4d888656180f324b073c3dfe5c.webp', 'blobs/1ca3c37f2c385dee61c324c3c408952d.webp', 'blobs/1f605f61fef36b2e514963776dfb1b2e.webp', 'blobs/20ca0e295a413b1979ebf55dc1cda0c6.webp', 'blobs/222811c72be624ab69ff9dc44b7e3b9f.webp', 'blobs/2316a075674787a2af8b2cf8792b2fb7.webp',
  'blobs/24167bee601f18352c640c6cd976db46.webp', 'blobs/24e482ea2154ff345650dc69215d17ca.webp', 'blobs/25084570c4fa5f03902d8fae142e30c9.webp', 'blobs/2637c52596ee6c3da580dcdd6017d5f3.webp', 'blobs/273ef76efc3a71bbaa41e67a30bbc966.webp', 'blobs/2827160fe9c80a6b253ecb4f92744a3d.webp',
  'blobs/34da868ccebe27fe0ee5e26f8bf2123e.webp', 'blobs/369d47abc5d16592ba04f780ca7a9088.webp', 'blobs/3bf63eef7ccc8d6966e24907f02cc9ea.webp', 'blobs/3eae5ff7e22d2de7a4408165b5d08f48.webp', 'blobs/40d08042d3335fe22f6d0a3632564d7a.webp', 'blobs/4156e905bc7d20017397e95efd58334b.webp',
  'blobs/4284d5fef75b6e2d1516e338b68a0b60.webp', 'blobs/428e0c4ed85a47dee3a48bc4306a349d.webp', 'blobs/4408976ac204f2c94300ef7bf722a2cb.webp', 'blobs/44b5c5de657fa1a4d9169a9a061c9822.webp', 'blobs/48a33a066b00edf537cc3bf2cb41522a.webp', 'blobs/4a0ff7f2c00e23ad229e152dcf08b61e.webp',
  'blobs/4f68e9d1e77fc323579cd6b381a6ea05.webp', 'blobs/4f6c15cae49e36b7ad3f1a3153d82a84.webp', 'blobs/511da539c72c6a78bb76e30e1e6a7b6a.webp', 'blobs/5323924e68d70ad9678ef2ee146f865b.webp', 'blobs/556c927adf5c54bc2dfbb2611c258c2f.webp', 'blobs/5662a3a728ca8b6525f6a5b8a1dad4d4.webp',
  'blobs/56965c735a9eea0e9631bd95b0291630.webp', 'blobs/573a2c233b196d02ed2c827660661c9a.webp', 'blobs/57c52f92efbae9a05ff4b57f90c533b4.webp', 'blobs/583cf54ee682918eca422f5aa544ad4f.webp', 'blobs/5ab4dcd83699b7901db083c6c3b0ea2c.webp', 'blobs/61300b414a5c8be547b5ac7e7d95faf0.webp',
  'blobs/6423acc688aec44b9b735aba68206289.webp', 'blobs/6713276c3b197abee4368aaf1d2d6222.webp', 'blobs/6ea06f60f8efaaec011223f37dab8eff.webp', 'blobs/70f545f53db133a029d8d82043a1437d.webp', 'blobs/74a72fdb06ea04cb4ce6e1d2750df6c7.webp', 'blobs/795f577c5885a231de1da1b606770c18.webp',
  'blobs/79b23fe80769c5f193e403e2a314a3ed.webp', 'blobs/7afa5e429fe74356672e965e526e813e.webp', 'blobs/7d12fb583dd2f4bf0cf1088711b29056.webp', 'blobs/7e66e621265ece7cadb0c9e278486d2f.webp', 'blobs/80a40f195d26813a0295cb386116ad89.webp', 'blobs/824a4321e42be8383d7bb3741c9f533a.webp',
  'blobs/8380aac73804d1e47901d88c5d27f638.webp', 'blobs/855b81c8d7e3343c82183664f625a683.webp', 'blobs/859650c95053f1bc9ceabc08c1079a71.webp', 'blobs/889470e23679823fc5d28b1e178f8867.webp', 'blobs/8bf8cb545c6c2c1504ce6d64c47268e0.webp', 'blobs/8d8d7fbd26b637316dfb3be4a2e33a6a.webp',
  'blobs/957217a951eb7d822fe4b0ec081c51d1.webp', 'blobs/99b199537942f93768908ce3cad05caa.webp', 'blobs/9d7fa22bd8b70a38b15afa6bb21fe200.png', 'blobs/9f69f95cfebef8eb22b1132d1e5b07b0.webp', 'blobs/9f812ebbb9ccb8bf758b753bb955dc28.webp', 'blobs/a1d2656716cbac6c2bb3dc0d25bc3323.webp',
  'blobs/a25cd7c3711beedd7b01222342b407c3.webp', 'blobs/a2e37003c03bb4fea035124a51c86f6c.webp', 'blobs/a2ec35e84075a9aaa36db860f0ff5250.webp', 'blobs/a49b3c21ff1f993f63eee868cb95422c.webp', 'blobs/a63dcd2f7d457903453785fbb960fef2.webp', 'blobs/a717ad6a9d3fe5bcad47a90e78634dbf.webp',
  'blobs/b254d61aa7c95e255c5fbd7f0f26be66.webp', 'blobs/b3b929f7f4a29107a13300fb31e40cb0.webp', 'blobs/ba0e000433da88a3a44d731c035af604.webp', 'blobs/ba8f2be3c37860d2a8c00ccf7b0cf948.webp', 'blobs/bb8a9e5b6451c9d80d98a00c3e8a63c8.webp', 'blobs/bbc2d8ebb51fe6767e4b7216ea7a27b5.webp',
  'blobs/bc9d3db88a4bf99bd5e67d41e91424d9.webp', 'blobs/bcba093485ab92cd7fd79ce67e8238f7.webp', 'blobs/bd0113a0559249984b648d0edce5f071.webp', 'blobs/bd04117b4939c0503b9cbfafc6c40f7d.webp', 'blobs/c08f95e857af84f7af6425731920408f.webp', 'blobs/c3442e7601b665f6dbaf39e66ced7654.webp',
  'blobs/c36ec0217d25f23e6ac03ca89e76e6ee.webp', 'blobs/c6ceea65cbc97dead920a98869220c3f.webp', 'blobs/c91ec9912097f315f599e0a26d030fbc.webp', 'blobs/c98e2a94a148bf90011f043a85fb7ca8.webp', 'blobs/cad7be75d60870a037d1cc58e7d4d3d3.webp', 'blobs/ccd057a33c3e8a980994a948350d2b2a.webp',
  'blobs/cf2b8799761a205b67744988c02ab8fc.webp', 'blobs/d20e45f2b0edfaab088611a5e4b7d2ca.webp', 'blobs/d3e46b8228171b5ff2f0871f9a85d2ee.webp', 'blobs/d45d9f4b1fa5b052e2b7a275ba136e67.webp', 'blobs/d719ae357f21b9fe9bcd7439f56c7ac4.webp', 'blobs/d92c940b80278bce280facef73beba1a.webp',
  'blobs/da60584e274f1b8d68b3351bcd2ef684.webp', 'blobs/e01c83ab55cff423853e492e9383c729.webp', 'blobs/e095818589e2fd5f68011a16172509d3.webp', 'blobs/e3df5bd2bd8eefbcaaf2b83210b0b000.webp', 'blobs/e680da791d93a03316cc86568dd1678d.webp', 'blobs/e70930bd9229b67c1667af0bbbd61304.webp',
  'blobs/eb44ba6676207469cd184857bd848b6f.webp', 'blobs/eca59a6ef72dbb8164455eb09591d8f5.webp', 'blobs/ed31a59f0115bf28c2b7a805c39a4392.webp', 'blobs/eed683e732f8d0eb618598ade3c18ace.webp', 'blobs/f058086eb89dcdc33b7e981ec6999a33.webp', 'blobs/f3f3838241798013e6ecf3ffd7e1321e.webp',
  'blobs/fa9d6b9cb5d168da6c3badd9e90071ba.webp', 'blobs/fc0ff0c1a3070ca7bd5c292810f134c8.png', 'blobs/fcd883436423af70a5f8f0f3545cf056.webp', 'game/cards/photo-bulb.webp', 'game/cards/photo-rain-wall.webp',
  'game/map/cab-stub.webp', 'game/moreau/cigarF.webp', 'game/moreau/pinchN.webp', 'game/title/bay-bridge.webp', 'game/title/tongs-and-tray.webp'];
// Fonts imported from src/ui/fonts go into the CSS as data URLs instead of files (all of them since Dec 19: 7 fewer files).
function inlineSmall(list: string[]): Plugin {
  const uri = (f: string) => `data:image/${f.endsWith('.png') ? 'png' : 'webp'};base64,` + readFileSync(new URL('../art/' + f, import.meta.url)).toString('base64');
  // CSS urls come out as ../game/x.webp (dist/assets is one folder down): take the ../ or ./ with the path, or the data URL breaks
  const swap = (code: string) => list.reduce((c, f) => ['../' + f, './' + f, '/' + f, f].reduce((d, p) => d.split(p).join(uri(f)), c), code);
  return {
    name: 'inline-small', apply: 'build',
    generateBundle(_o, bundle) {
      for (const b of Object.values(bundle)) {
        if (b.type === 'chunk') b.code = swap(b.code);
        else if (typeof b.source === 'string' && /\.(css|html)$/.test(b.fileName)) b.source = swap(b.source);
      }
    },
  };
}

// `vite build --mode kessler` is the Kessler-only game: the other four heroes' folders and music pack are left out of
// dist-kessler. (Their small inlined pictures stay in the code: the 3D room loads every hero room at start.)
const OTHERS = ['game/ray/', 'game/nora/', 'game/john/', 'game/pruitt/'];
const OTHERS_FILES = ['audio/music/pack-heroes.mp3', ...['locker', 'kitchen-light', 'collection-plate', 'last-ferry', 'bar-tab', 'bench', 'affidavit', 'juror-nine'].map((id) => `game/events/${id}.webp`)];
function dropOthers(): Plugin {
  return {
    name: 'drop-others', apply: 'build',
    closeBundle() {
      const out = new URL('./dist-kessler/', import.meta.url);
      for (const d of OTHERS) rmSync(new URL(d, out), { recursive: true, force: true });
      for (const f of OTHERS_FILES) rmSync(new URL(f, out), { force: true });
      const page = new URL('index.html', out);
      writeFileSync(page, readFileSync(page, 'utf8').replace(/<title>Darkroom<\/title>(\s*<meta name="claude:search"[^>]*>)?/, '<title>Darkroom: Kessler</title>\n    <meta name="claude:search" content="Darkroom: Kessler is a noir deckbuilding game set in 1948. You play Inspector Walter Kessler through the nights before an innocent man is executed at dawn, walking a 3D paper-cutout office, picking stops on a night map and fighting with photograph cards. This version plays Kessler&#39;s case only." />'));
    },
  };
}

// The finished art lives one folder up, in darkroom/art/. Serving that folder as the
// "public" folder means the game reads the real images and fonts in place
// (art/blobs/x.webp is served as blobs/x.webp), with no copies to keep in sync.
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __CARD_ART__: JSON.stringify(cardArt), __KESSLER_ONLY__: JSON.stringify(mode === 'kessler') },
  publicDir: '../art',
  plugins: mode === 'kessler' ? [inlineSmall(INLINE), dropOthers()] : [inlineSmall(INLINE)],
  build: { outDir: mode === 'kessler' ? 'dist-kessler' : 'dist', emptyOutDir: true, assetsInlineLimit: (file: string) => (file.endsWith('.woff2') ? true : undefined) },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', setupFiles: ['tests/setup.ts'] },
}));
