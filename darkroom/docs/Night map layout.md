# Darkroom: night map layout

The night map's shape and stops, written so the build can turn them straight into a data file. **Decided on December 6, 2026** (Prototype 1 is one full loop). The rules behind it are in **Gameplay.md** (Night map), and the build scope is in **Prototype 1 brief.md**.

**The big change:** the map's **shape is rolled every night** (where the lanes split, where the bridge is, the chokepoints, and which rows the studio and pub sit on), from the seed. What stays the same every loop: the **number of rows**, the **lanes and their districts**, the **rules below**, and the **spacing of the places that come later** (one pin every 6 rows; once they're built, where each lane's pattern starts is rolled each night too, decided December 7, 2026). This replaces "the layout is the same for the whole game".

## Size
- **40 rows**, bottom to top. Even a route that skips every fight costs about 12.5 minutes a row (empty studio rows plus 10-minute stops), so nobody reaches row 40 before 6:00. The clock ends the night, never the map.
- **Rows are steps, not times.** At a clean pace a night reaches about row 18.

## Lanes
Lanes in order, left to right: **Docks, Downtown, (Market), Hills**. From a stop you move to the next row in your lane (**5 minutes**) or a neighboring lane (**20 minutes per lane crossed**; cab fare crosses with no walking time).

| Stretch | Lanes | When (rolled each night) |
|---|---|---|
| Normal | 3: Docks, Downtown, Hills | Every row that isn't one of the stretches below |
| **The split** | 4: **Downtown splits off the Market** (a lane between Downtown and Hills, random stops only: the busy middle of the night) | Starts on a row rolled in **4–8**, lasts **5 rows**, then the Market rejoins Downtown |
| **The swing bridge** | 2: **Docks and Hills** (Downtown merges into the Docks; if the Market is still open it rejoins the Hills) | Starts on a row rolled in **9–14**, after the split has ended; lasts **2 rows**, then Downtown opens again |
| **Chokepoints** | **1**: the whole city narrows to a single street | **3 single rows a night**, one in each band: rows **3–8**, **9–16**, **17–24**. Never on a split or bridge row. |

- **Following a split or merge counts as staying in your own lane** (5 minutes, one ambush roll). That includes walking into a chokepoint from any lane, and out of one into any lane, so a chokepoint is also a free way to change lanes.
- **Generation order:** the split, then the bridge, then the three chokepoints in the rows left free (reroll a band that has no free row). Once the later places are built, **each lane's shift for them is rolled next** (see Reserved rows for later places), **then the studio and pub are placed**. All from the night's seed, so the test panel's seed reproduces a night exactly.

## Stops
### Chokepoints (always face-up)
- **One of the three is the Flashback**, picked at random each night. Everyone walks through it: **reliving it is optional** (+1 max Nerve, once a loop, kept across loops, up to 6; costs **20 minutes and +1 hidden Guilt**). Walking past costs only the 5 minutes.
- **The other two draw a random stop, face-up,** from the random stop weights below. **Later they hold the main story beats** (the case's fixed beats), once those are built; on a night with no beat due they stay random face-up stops (confirmed December 10, 2026). Ambushes are not marked on the map.

### Moreau's places (always face-up)
- **Photo studio:** Hills lane only. **Pub:** Docks lane only.
- **Random rows each night:** the first one on a row rolled in **1–3**, then **one every 3–5 rows** (each gap rolled), up to row 40. Never on a chokepoint row. **Once the later places are built, never on one of their rows either:** the studio or pub rolls that gap again (decided December 7, 2026).
- **Outside Moreau's window, the studio is an empty pin** you walk through (5 minutes, nothing happens). The pub always works as a pub.
- **Remembered schedule:** once you've seen Moreau at a place, every pin of that place shows his window in later loops.

### Reserved rows for later places
**The spacing is kept the same every loop: each place has a pin every 6 rows in its lane** (the table shows them at a shift of 0). **In the prototype each one draws a random stop**, like any other pin, and nothing shifts. If the lane isn't there that row (bridge, chokepoint), the slot is skipped that night.

| Place | Lane | Rows (at a shift of 0) |
|---|---|---|
| Waterfront (later the scene too, marked 3:15–3:45; Iron Mike Coyle) | Docks | 3, 9, 15, 21, 27, 33, 39 |
| Hotel bar (Vivian) | Downtown | 1, 7, 13, 19, 25, 31, 37 |
| Courier building (Whitcomb) | Downtown | 3, 9, 15, 21, 27, 33, 39 |
| Jazz club (the Deacon, the Choirboy) | Downtown | 5, 11, 17, 23, 29, 35 |
| Police precinct (after 3:15) | Downtown | 14, 20, 26, 32, 38 |
| Chapel (Vivian, the Deacon) | Hills | 5, 11, 17, 23, 29, 35 |

- **Once they're built, the rows shift each night** (decided December 7, 2026): roll a **shift of 0–5** for each lane and add it to every row of that lane's places: one roll for the **Docks** (the waterfront), **one for Downtown** (all four places together, so they never share a row) and one for the **Hills** (the chapel). Rows pushed past 40 are dropped. So the first hotel bar lands somewhere in rows 1–6 and the first precinct in rows 14–19, and no place goes more than 6 rows without a pin, except where a bridge or chokepoint skips one.
- **The studio and pub:** in the prototype, if Moreau's studio or pub rolls onto one of these slots, they win. **Once the places are built, the studio or pub rolls again instead** (decided December 7, 2026), so a place never goes 12 rows without a pin.

### Random stops (face-down)
Every other pin. **Face-down until you're on a stop next to it**, or a tip or the late edition flips it.

| Stop | Weight |
|---|---|
| Street fight | **45%** |
| Pawn shop | 7% |
| All-night diner | 7% |
| Chapel | 7% |
| Doctor's back room | 6% |
| Boxing gym | 7% |
| Darkroom | 7% |
| Evidence room | 7% |
| Quiet booth | 7% |

The Flashback is no longer a random stop (it sits on a chokepoint).

### Street fight enemies by lane
Odds in % (dock thug / hired muscle / pickpocket / knife man / crooked cop / corner boys). After 1:00, dock thug −10 and hired muscle +10 in every lane. The pub's bar fight is always a dock thug.

| Lane | Before 1:00 | After 1:00 |
|---|---|---|
| Docks | 40 / 20 / 10 / 10 / 5 / 15 | 30 / 30 / 10 / 10 / 5 / 15 |
| Downtown | 15 / 10 / 25 / 15 / 25 / 10 | 5 / 20 / 25 / 15 / 25 / 10 |
| Market | 15 / 10 / 30 / 15 / 15 / 15 | 5 / 20 / 30 / 15 / 15 / 15 |
| Hills | 20 / 10 / 15 / 25 / 5 / 25 | 10 / 20 / 15 / 25 / 5 / 25 |
| Chokepoint (a random street fight there) | Use the base odds: 30 / 15 / 15 / 15 / 10 / 15 | 20 / 25 / 15 / 15 / 10 / 15 |

Ambushes don't use these: who ambushes you depends on Heat (Gameplay.md, Who ambushes you).

## Row table (reserved slots)
For the data file. **Bold** cells are reserved places (random stops in the prototype; once built, shifted each night by their lane's roll, see above); every other cell is "random". The table is the pattern at a shift of 0. The Market column only exists on the night's split rows; Downtown is missing on bridge rows; chokepoint rows replace the whole row with one stop. The studio and pub are placed by their rule on top of this.

| Row | Docks | Downtown | Market (split rows only) | Hills |
|---|---|---|---|---|
| 1 | random | **hotel bar** (random for now) | random | random |
| 2 | random | random | random | random |
| 3 | **waterfront** (random for now) | **Courier building** (random for now) | random | random |
| 4 | random | random | random | random |
| 5 | random | **jazz club** (random for now) | random | **chapel** (random for now) |
| 6 | random | random | random | random |
| 7 | random | **hotel bar** (random for now) | random | random |
| 8 | random | random | random | random |
| 9 | **waterfront** (random for now) | **Courier building** (random for now) | random | random |
| 10 | random | random | random | random |
| 11 | random | **jazz club** (random for now) | random | **chapel** (random for now) |
| 12 | random | random | random | random |
| 13 | random | **hotel bar** (random for now) | random | random |
| 14 | random | **precinct** (random for now) | random | random |
| 15 | **waterfront** (random for now) | **Courier building** (random for now) | random | random |
| 16 | random | random | random | random |
| 17 | random | **jazz club** (random for now) | random | **chapel** (random for now) |
| 18 | random | random | random | random |
| 19 | random | **hotel bar** (random for now) | random | random |
| 20 | random | **precinct** (random for now) | random | random |
| 21 | **waterfront** (random for now) | **Courier building** (random for now) | random | random |
| 22 | random | random | random | random |
| 23 | random | **jazz club** (random for now) | random | **chapel** (random for now) |
| 24 | random | random | random | random |
| 25 | random | **hotel bar** (random for now) | random | random |
| 26 | random | **precinct** (random for now) | random | random |
| 27 | **waterfront** (random for now) | **Courier building** (random for now) | random | random |
| 28 | random | random | random | random |
| 29 | random | **jazz club** (random for now) | random | **chapel** (random for now) |
| 30 | random | random | random | random |
| 31 | random | **hotel bar** (random for now) | random | random |
| 32 | random | **precinct** (random for now) | random | random |
| 33 | **waterfront** (random for now) | **Courier building** (random for now) | random | random |
| 34 | random | random | random | random |
| 35 | random | **jazz club** (random for now) | random | **chapel** (random for now) |
| 36 | random | random | random | random |
| 37 | random | **hotel bar** (random for now) | random | random |
| 38 | random | **precinct** (random for now) | random | random |
| 39 | **waterfront** (random for now) | **Courier building** (random for now) | random | random |
| 40 | random | random | random | random |

## Superseded
- "Reserved rows, kept the same every loop; whether they keep fixed rows or move to the studio's rule is open" → **one pin every 6 rows, each lane's pattern shifted by a roll of 0–5 rows each night** (Downtown's four together), once the places are built (December 7, 2026). Options not picked: keeping the fixed rows; the studio's rule (every 3–5 rows) for all six; fixed rows for the waterfront and precinct only, with the studio's rule for the rest.
- "If Moreau's studio or pub rolls onto a reserved slot, they win" → **kept for the prototype; once the places are built, the studio or pub rolls again** (December 7, 2026). Option not picked: the studio or pub taking the row.
