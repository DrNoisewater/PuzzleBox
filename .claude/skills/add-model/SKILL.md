---
name: add-model
description: Design a 3D puzzle that is not a building - a globe, a train, a ship, a balloon, an animal, a toy - or improve one that's there. Use for "a 3D puzzle that isn't a building", "add a rocket", "more things like the train".
---

# Add a 3D puzzle that is not a building

It is the same kind of file as a building, in the same folder (`js/buildings/`), with the same tools and checks. **Read `.claude/skills/add-building/SKILL.md` first: its steps, its table of fields and its rules all hold.** This page is only what changes when the thing is not made of walls.

## Choosing it

- **Every piece needs something on it that says where it goes.** Pick things that were really painted or decorated: a festival balloon, a carved ship, a map. A plain object (the Moon, a teapot) is the worst thing in the game, however good its shape.
- Real things from long ago, or our own designs. No characters, no brands, no recent products.
- It should look good from every side, on a round wooden stand, and do something small when it's finished: `night` and lights marked `GLOW`.
- `where` is its line on the home page. Be honest about whether it is real or ours.

## Shapes that are not walls

| You want | How |
| --- | --- |
| A ball, egg, balloon | `cross: round` and a `prof` that follows the curve, `smooth: true`. Split it into bands, each its own `group`, so there are named parts to finish. Stop short of the poles (scale .1) and cover them with a topper or decoration |
| Something lying down (a boiler, a barrel, a body) | Build it standing up, then turn it in `form`: `(t, s, x, y, z) => [y, -x + HEIGHT, z]` lays it along x with its front still facing you. Keep to turns and shifts. A mirror image turns the pieces inside out |
| A hull | `cross: outline([...])` with the boat's shape from above, `prof` to flare it, `lift(t, s)` to raise bow and stern. Let the sea cover the bottom |
| A sail, wing or sign | `cross: rect(halfWidth, .12)`, `thin: .5`, `form` to make it billow. It has two faces, so paint both. `fill` below 1 gives fewer pieces, so none is a sliver round the edge |
| A freely sculpted figure | `form`, `fine`, `thin`, `sharp` and `CARVED`, as in `statue-of-liberty.js`. Leave real time for it: faces need many looks |

## What goes wrong

- **Pieces nobody can see.** Players can look from straight ahead to well above, never from below. A piece pointing more than about 60 degrees down is lost. Give a custom `cross` that spends only a sliver of the way round (`t`) on the underside, or cover it with decoration and leave it out.
- **Decoration in the way.** Wheels, rigging, rings and ropes in `decor()` hide spots and count as blocking in the check. Keep them thin, leave a gap, or set `userData.g` so they move off with a part's `spread`.
- **The far side of a thin thing.** Two sails or two wheels close together can't be reached. Use `spread`.
- **One long part.** Past about 40 pieces a part stops feeling like a small finish. Split it.
- **A canvas of your own** (a painted stand, a sign) needs `getContext('2d', { willReadFrequently: true })`. Without it thousands of small strokes go to the graphics side, and the page can stand still for many seconds. `P.c` and `P.m` already do this.
- Curves need `fine: 2` or more when pieces look faceted, and `sharp: 2` where faces, letters or a map are painted small. Watch the triangle limit.

## Look twice at these

Finished ones to read: `globe.js` (a ball, a map), `balloon.js` (bands and a painted skin), `steam-train.js` (parts lying down, a whole scene), `tall-ship.js` (a hull, sails, rigging).

- **The stand is half the picture.** Paint its ground or sea with grass, paths, water and foam. A flat green or blue disc makes a fine model look like a toy.
- **Figures and animals** need a neck, legs with joints and a face. Balls on sticks look cheap next to a painted model. Fewer, better ones.
- **One hull, one curve.** Bands of a hull have to share the same outline where they meet, or the ship reads as a stack of trays.
- Look at the home page picture last, small. The whole stand should be in it, with room round the edges.

## Words

The game calls it by its `name`, and otherwise "the model". Don't write "building" in anything a player reads about it.
