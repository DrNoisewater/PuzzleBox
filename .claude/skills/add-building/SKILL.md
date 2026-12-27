---
name: add-building
description: Design a new building or monument for Puzzle Box's 3D puzzles, or improve the look or spacing of one. Use for "add a windmill", "more 3D puzzles", "this part is hard to reach".
---

# Add a building

A building is one file in `js/buildings/`. It lists parts, and each part is an outline swept up a profile, wrapped in a painted skin and cut into curved pieces.

## Before you start

- Older landmarks and our own designs only. Some modern buildings have rights attached to pictures of them.
- Sketch 5 to 10 named parts, each with its **own color or pattern**. That is what makes the pieces sortable.
- Decide how the parts stand apart while the player builds. If two walls face each other closely, nobody can get a piece in.
- Read two finished ones first: `lighthouse.js` (simple) and `castle.js` (many parts with `spread`).

## Steps

1. `python3 dev/building.py new windmill "The windmill"` makes the file from a working template and adds it to the game.
2. Shape it, then `python3 dev/building.py look windmill`. Open `dev/out/windmill.jpg`: four sides, the empty model, the parts standing apart, night, and a close-up. Repeat until every side is worth looking at.
3. `python3 dev/building.py check windmill`. It counts the pieces at each size and tests each one from 128 directions. Fix every PROBLEM.
4. `python3 dev/building.py cover windmill` takes the home page picture. The `cover` line sets its angle and background; pick a background none of its neighbors has.
5. `python3 dev/tests/game.py solids home secrets buildings layouts`, then look at `dev/out/buildings.jpg` and `dev/out/layouts.jpg`.

## A part

| Field | Meaning |
| --- | --- |
| `group` | Which named part it belongs to. Names of 22 letters or fewer |
| `cross` | Outline from above: `round`, `poly(n)`, `rect(halfWidth, halfDepth)` or `outline([[x, z], ...])` |
| `prof` | `[x scale, z scale, height]` from bottom to top |
| `paint(P)` | Paints the skin laid flat. `x` runs right from the front center, `y` runs up, `P.W` and `P.H` are its size in meters. It wraps, so draw whatever sits on the front at both 0 and `P.W` |
| `at`, `rot` | Where it stands and how it's turned |
| `minC`, `minR` | Fewest columns and rows of pieces |
| `turn` | Shifts the first cut, as a share of the way round. For a square tower with 4 columns use `.125`, so pieces center on the faces and not the corners |
| `tip`, `size` | Where the topper lands when the part is done, and how big it is |
| `lift(t, s)` | Raises the edge, for gables and upturned eaves |
| `form(t, s, x, y, z)` | Returns a new `[x, y, z]`: sculpts freely, for figures (see `statue-of-liberty.js`). Go with `fine: 3` (denser mesh), `thin: .5` (thinner pieces, so tight folds don't collide) and `sharp: 2` (finer paint). Paint it on `CARVED` so the shading in the paint isn't raised a second time |

On the building: `spread(g)` and `open` (parts stand apart, then slide together at the end), `order`, `decor()`, `topper(s)`, `night` (`snow`, `petals`, `magic` or `beam`), `sizes`, `level`.

`GLOW` marks what lights up at night. `GOLD` marks metal.

## What makes a good one

- **No two sides alike.** Put a different window, plant, banner or sign on each side. Two plain white pieces are the worst thing in the game.
- Small, medium and large should differ by at least 1.25 times, somewhere from 36 to 190 pieces.
- Cramped pieces: widen `spread` first, then shrink eaves or move a tree. Don't lower the limit in the check.
- Keep it under 330,000 triangles at the largest size.
- Once it's live its pieces are fixed. Paint and spacing can still change.

Every new building also gives one secret piece per size. That happens by itself.
