# Night Stall: demo plan

Hobby game, archived 6 Dec 2026 (the idea had started to feel a bit stale).
**DECIDED** = your call · **DRAFT** = Claude's idea · **OPEN** = not settled

## The game — DECIDED
- Cozy pixel-art game: you run a pojangmacha cart on one street in a made-up city, 10pm–4am.
- Each night: prep (buy ingredients, put up to 4 dishes on the menu board) → calm ~6-min shift → dawn (earnings, spend them).
- You build each dish by hand: base → broth or sauce → topping. Nobody ever leaves the line.
- All in-game text is in Korean. Browser first, desktop later. Claude drafts the pixel art and you repaint it.
- Demo: three nights, ending with the night nurse's memory order.

## Ingredients — DECIDED + DRAFT
| Step | Start with (DRAFT) | Unlock later (DRAFT) |
|---|---|---|
| 베이스 | 떡 · 어묵 · 면 (라면 + 소면 merged) | 반죽, learned from the nurse |
| 국물 / 양념 | 고추장 양념 · 멸치 육수 · 라면 국물 | 간장 양념, bought |
| 토핑 | 달걀 · 대파 · 애호박 | 오이 · 깨, bought |

DECIDED: 라면 and 소면 merge into 면. Most new ingredients are bought with the night's earnings at dawn (competing with cart upgrades); special ones are learned from a regular's story. Which way each one comes depends on the ingredient.

## Menu — DECIDED + DRAFT
| Dish | Build | Good for | Available (DRAFT) |
|---|---|---|---|
| 떡볶이 | 떡 + 고추장 양념 + 달걀 | Filling | Night 1 |
| 라면 | 면 + 라면 국물 + 달걀 | Filling, Soup | Night 1 |
| 어묵탕 | 어묵 + 멸치 육수 + 대파 | Soup, Fast | Night 1 |
| 잔치국수 | 면 + 멸치 육수 + 애호박 | Soup, Light | Night 1 |
| 비빔국수 | 면 + 고추장 양념 + 오이 | Light, Fast | Buy 오이 |
| 떡꼬치 | 떡 + 간장 양념 + 깨 | Fast | Buy 간장 양념 + 깨 |
| 수제비 (secret) | 반죽 + 멸치 육수 + 애호박 | Soup | Nurse's memory order |

The dishes and builds are DECIDED; which night each one becomes available is DRAFT. Night 1 fills all 4 slots. Once a 5th dish is unlocked, picking the menu becomes a trade-off.

## Crowd by hour — DECIDED
| Time | Crowd | Wants |
|---|---|---|
| 10pm – 12am | Dinner crowd | Filling |
| 12 – 1:30am | Concert crowd (the longest line) | Fast |
| 1:30 – 3:30am | Night-shift workers | Soup |
| 3:30 – 4am | Joggers | Light |

~1 real minute per game hour. A dish that fits the crowd earns a tip; others still sell, with a smaller tip.

## Three-night demo — DRAFT
| Night | What's new | The night nurse |
|---|---|---|
| 1 | 4 dishes, learn the shift | Comes with the 2am crowd, orders 어묵탕, barely talks |
| 2 | First dawn choice: an ingredient (a 5th dish, so the first menu trade-off) or a cart upgrade | Lingers; says rainy nights make her miss her grandma |
| 3 | Second dawn choice: another ingredient or upgrade | The memory order |

## The memory order — DECIDED
- On night 3 she asks for "what my grandma made when it rained." Her clues as you cook:
  - "No noodles. She tore the dough by hand." → you learn 반죽
  - "The whole house smelled like the sea." → 멸치 육수
  - "Something green from her garden, soft and a bit sweet." → 애호박
- One try per night. Answer: 반죽 + 멸치 육수 + 애호박 → secret dish **수제비**.
- Her lines get written in Korean.

## Claude's calls — DRAFT
- A wrong try gets a smile and "maybe next time." The demo ends after night 3 either way.
- Cart upgrades at dawn: a second burner, a bigger broth pot, or a brighter lantern.
- Keep the game rules separate from the drawing code, so a desktop version stays easy.

## Still open — OPEN
- Korean title; Hangul pixel font; art size and palette; controls; sound.
- City name; the nurse's name and story; the other regulars; prices and starting money.
- Desktop route; rain, first snow, the rival cart, the polaroid wall.

## To pick it back up
- In a chat (the GD project): settle the art size, controls and Hangul font.
- Then in Claude Code: hand it this doc. It plans first, then builds the three-night demo.
