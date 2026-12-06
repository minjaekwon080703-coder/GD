# Darkroom: night map layout

The night map's shape and stops, written so the build can turn them straight into a data file. **Decided on December 6, 2026** (Prototype 1 is one full loop). The rules behind it are in **Gameplay.md** (Night map), and the build scope is in **Prototype 1 brief.md**.

**The big change:** the map's **shape is rolled every night** (where the lanes split, where the bridge is, the chokepoints, and which rows the studio and pub sit on), from the seed. What stays the same every loop: the **number of rows**, the **lanes and their districts**, the **rules below**, and the **reserved rows** for places that come later. This replaces "the layout is the same for the whole game".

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
- **Generation order:** the split, then the bridge, then the three chokepoints in the rows left free (reroll a band that has no free row). All from the night's seed, so the test panel's seed reproduces a night exactly.

## Stops
### Chokepoints (always face-up)
- **One of the three is the Flashback**, picked at random each night. Everyone walks through it: **reliving it is optional** (+1 max Nerve, once a loop, kept across loops, up to 6; costs **20 minutes and +1 hidden Guilt**). Walking past costs only the 5 minutes.
- **The other two draw a random stop, face-up,** from the random stop weights below. **Later they hold the main story events** (the case's fixed beats), once those are built.

### Moreau's places (always face-up)
- **Photo studio:** Hills lane only. **Pub:** Docks lane only.
- **Random rows each night:** the first one on a row rolled in **1–3**, then **one every 3–5 rows** (each gap rolled), up to row 40. Never on a chokepoint row.
- **Outside Moreau's window, the studio is an empty pin** you walk through (5 minutes, nothing happens). The pub always works as a pub.
- **Remembered schedule:** once you've seen Moreau at a place, every pin of that place shows his window in later loops.

### Reserved rows for later places
Kept the same every loop. **In the prototype each one draws a random stop**, like any other pin. If Moreau's studio or pub rolls onto one, they win. If the lane isn't there that row (bridge, chokepoint), the slot is skipped that night.

| Place | Lane | Rows |
|---|---|---|
| Waterfront (later the scene too, marked 3:15–3:45; Iron Mike Coyle) | Docks | 3, 9, 15, 21, 27, 33, 39 |
| Hotel bar (Vivian) | Downtown | 1, 7, 13, 19, 25, 31, 37 |
| Courier building (Whitcomb) | Downtown | 3, 9, 15, 21, 27, 33, 39 |
| Jazz club (the Deacon, the Choirboy) | Downtown | 5, 11, 17, 23, 29, 35 |
| Police precinct (after 3:15) | Downtown | 14, 20, 26, 32, 38 |
| Chapel (Vivian, the Deacon) | Hills | 5, 11, 17, 23, 29, 35 |

- When these are built, it's open whether they keep fixed rows or move to the studio's rule (random rows, always face-up). The studio and pub already use the random rule.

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
For the data file. Reserved cells (random stops in the prototype) are listed per row; every other cell is "random". The Market column only exists on the night's split rows; Downtown is missing on bridge rows; chokepoint rows replace the whole row with one stop. The studio and pub are placed by their rule on top of this.

The reserved rows repeat on a 6-row cycle, so the table is the place table above laid out by row:

| Row | Docks | Downtown | Hills |
|---|---|---|---|
| 1, 7, 13, 19, 25, 31, 37 | random | **hotel bar** | random |
| 3, 9, 15, 21, 27, 33, 39 | **waterfront** | **Courier building** | random |
| 5, 11, 17, 23, 29, 35 | random | **jazz club** | **chapel** |
| 14, 20, 26, 32, 38 | random | **precinct** | random |
| every other row (2, 4, 6, 8, 10, 12, 16, 18, 22, 24, 28, 30, 34, 36, 40) | random | random | random |

The Market (split rows only) is always random. (The project copy spells out all 40 rows one by one; this table holds the same slots.)
