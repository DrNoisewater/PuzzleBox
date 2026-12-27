---
name: add-box
description: Design a new puzzle box for Puzzle Box, or fix or improve one that's there (a step nobody can guess, a part that looks wrong, a hidden find). Use for "add a puzzle box", "make a harder box", "this box is confusing".
---

# Add a puzzle box

A puzzle box is one file in `js/boxes/`. It lists the parts that move and the rules for when each one can. The rules are plain functions of where everything is, so a solver can play the box, check that nobody can get stuck, and give hints that are always right.

These files are spoilers. Never describe how a box opens, or what is hidden in it, in chat, commits or docs.

## Before you start

- Start from a real box or lock, or from an idea of our own built on something true. Say honestly in `real` which it is, in two or three sentences.
- Write the chain of steps first. **Every step needs a clue the player can find on the box**: something that doesn't line up, a sound, a picture, a word. No step may need blind trial and error.
- One new idea per box is plenty for an easy one. A hard one joins ideas the player has already met.
- Read `js/works.js` (the kinds of part, at the top) and two finished boxes: `marble.js` (small) and `essaouira.js` (items, a key, a dial).

## Steps

1. Make `js/boxes/ID.js` and add it to `js/boxes/index.js`, in order of difficulty (`tier`).
2. `node dev/boxes.mjs ID --path`. Fix every PROBLEM: it can't be opened, someone can get stuck, a discovery is never made, a verb isn't listed in `uses`.
3. `python3 dev/box.py look ID`, then open `dev/out/box-ID.jpg`: every side, then each step of the way in. `python3 dev/box.py shot ID "set({lid:1}); see(yaw,pitch,roll,zoom,panx,pany)"` takes any close-up. Repeat until every side is worth turning to.
4. Hide one small thing in `js/boxes/secret-finds.js`. It must never be needed to open the box, and never be met on the way in. The solver checks both.
5. `python3 dev/box.py cover ID` for the home page picture.
6. `BOX=ID python3 dev/tests/game.py boxes` opens it with the real physics, leaving and coming back halfway.

## How good it has to look

A box should look like something a craftsman spent a year on. Boxes of our own design most of all, because there is no real one to point to. Ask these of every side, up close:

- **No flat stickers.** A painted panel is painted by hand: `K.brush`, `K.leaf` and `K.bloom` shade every shape, `K.aged` adds wear and cracks, and `K.surface` with `high` makes it stand off the wood.
- **No plain slabs.** Real joinery: `K.molding` with `K.profile` for a cornice, plinth and picture frames, posts, feet, panels set into frames.
- **Every material reads at a glance.** Engraved brass, stitched leather, hammered iron and enamel over engine-turned gold all come from `K.surface` with a `tex` and `metal`. If brass could be wood, it isn't done.
- **Shapes in the round, not drawings of them,** for anything the player will look at twice: `K.carving` for low relief.
- **The open box is the reward.** Fill it, light it softly, and add one small thing nobody expected.
- `surface()` costs more to make than `paint()`. Use it for up to about 15 faces, and paint the rest.

## What makes one fair

- `stuck(S)` says why a part won't move, as a clue and not the answer.
- `shaken`, `knock` and a loose part's `what` and `heard` are captions for sounds. Everything heard is also written down.
- `teach` lists the verbs to introduce on this box. Keep it to the ones that are new here.
- `marks` are the discoveries. Three on an easy box, up to twelve on a hard one, and no name that gives away the next step.
- Things a finger has to grab need to be about 40 px wide on a phone. A box is about 330 px wide there.

## Never

- Don't change the part names, notches or start of a box that is live. Saved games hold them. Paint, words, sizes and clues can change freely.
