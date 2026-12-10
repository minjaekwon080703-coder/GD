# Night Stall demo: the defaults Claude picked

The plan (`night-stall-plan.md`) left some things OPEN, and building it needed a few more rules.
Everything below is **DRAFT**: Claude's call, made so the demo could be built. All the numbers and
Korean lines are in `src/core/data.js`, so most of these are one-line changes.

## Things the plan left open
| Open item | Picked | Where to change it |
|---|---|---|
| Korean title | **밤포차** | `index.html`, `src/render/title.js`, the sign in `src/render/street.js` |
| Hangul pixel font | **Galmuri** (갈무리) 11 / 11 Bold / 9, SIL Open Font License, bundled in `assets/fonts/` | `src/render/screen.js` |
| Art size | 480×270 screen, scaled up by whole numbers; people 16×32, icons 16×16 | `src/render/screen.js`, `tools/make-sprites.mjs` |
| Palette | Night navy + lantern orange (listed at the top of `tools/make-sprites.mjs`) | same |
| Controls | Mouse or touch only. Space pauses; Space/Enter moves the nurse's lines on | `src/main.js` |
| Sound | None yet | — |
| City name | Not shown anywhere yet | — |
| Nurse's name | **윤희**; she says it on night 2. Until then she's "간호사" | `NURSE` in `data.js` |
| Her lines | Written in Korean, nights 1–3 (the clues are from the plan) | `NURSE.lines` in `data.js` |
| Prices, starting money | Start with ₩50,000. Dishes ₩2,500–4,500. Tip ₩1,000 if it fits the crowd, ₩300 if not | `data.js` |
| Dawn shop prices | 오이 ₩110k · 간장 양념 + 깨 (one item) ₩110k · second burner ₩150k · bigger pot ₩100k · brighter lantern ₩130k | `SHOP` in `data.js` |

Each dawn you pick **one** shop item: an ingredient or a cart upgrade. You can swap or cancel the pick (with a full refund) until you move on to the next night. 간장 양념 and 깨 are sold together as one pick, since 떡꼬치 needs both. Over the demo you get two picks out of five, so you leave three behind.

## Rules the build needed
- **The line:** passers-by join only while the line holds fewer than 5. Nobody ever leaves it; a long line just means people walk on (shown at dawn as "줄이 길어 그냥 지나간 사람"). This is what makes speed and upgrades matter.
- **What they order:** something on your menu that you have stock for. A dish that fits their crowd is 3× as likely.
- **Shopping:** bought in packs of 5 at prep. Leftovers keep to the next night. If you run out mid-shift, clicking the empty tile buys one serving from the corner shop at double price.
- **Cooking:** pick one of each step and press "불에 ▶". A bowl takes 4 game minutes on a burner. When it's done, click the burner and it goes to the first person in line who ordered it. If nobody ordered it, it becomes a staff snack.
- **The broth pot:** dishes with 멸치 육수 or 라면 국물 take a ladle. The pot holds 6 (12 with the bigger pot) and takes 6 minutes to refill.
- **Upgrades:** the second burner cooks two bowls at once; the bigger pot holds twice the broth; the brighter lantern brings 30% more passers-by.
- **Closing:** at 4am no one new comes, and the shift ends once the last person in line has eaten.
- **The nurse:** she arrives at 2am and never counts toward the line limit. Night 1: 어묵탕 (or another soup if that's off the menu), a couple of quiet words. Night 2: same order, then she sits on a stool for about 40 minutes and talks about her grandma. Night 3: when she reaches the front, the memory order starts.
- **The memory order:** the clock stops. She teaches you 반죽 with the first clue, then gives the next clue after each pick. You can start the bowl over before serving, but serving counts as your one try. It uses no stock. She pays either way, plus the warm tip if it's right.
- **The end:** night 3's dawn shows how her order went, then a short epilogue that differs for right and wrong.
- **Night 1 help:** the recipe card is open by default. ★ on an order bubble means that dish fits the crowd right now. Clicking a bubble shows its recipe.

## Not done (still OPEN)
Sound, rain / first snow, the rival cart, the polaroid wall, the other regulars, saving progress, a desktop build.
