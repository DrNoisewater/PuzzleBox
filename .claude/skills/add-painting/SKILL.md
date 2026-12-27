---
name: add-painting
description: Add a painting to Puzzle Box's jigsaws, or fix one that's there (its depth, named parts, price or set). Use for "add this painting", "more jigsaws", "add some Klimt".
---

# Add a painting

1. **Get a good scan.** At least 1500 pixels on the long side, 2000 or more is better. Public domain only: check when the artist died and when it was painted. Museum open-access sites and Wikimedia Commons are best. Note where it came from for `--credit`.
2. **Judge it as a puzzle.** It needs different things in different places. Big empty skies, dark corners and near-solid backgrounds make pieces nobody can place. Look at what the game already has (`art/pictures.json`) and add something it lacks.
3. **Add it.**
   ```
   python3 dev/painting.py add FILE --id red-boat --title "The Red Boat" --artist "Name" --year 1875 --at "Museum" --kind oil --set sun --price 300 --credit "https://..."
   ```
   - `--kind`: `oil` (thick brushwork), `smooth` (old masters), `print` (woodblock prints)
   - `--set`: an id from `art/sets.json`. A new set needs a line there and at least four paintings.
   - `--price`: 0 is open from the start. 200, 300 or 450 to unlock. Keep about a third of them open.
   - It trims margins by itself. `--crop left,top,right,bottom` (shares of the picture) overrides that.
   - The first run fetches a 400 MB depth model into `~/.cache/snug`. If that is blocked, put the file there by hand or point `SNUG_MODEL` at it.
4. **Look at the sheet** it makes in `dev/out/`. On the left is the picture with a grid from 0 to 1, on the right its depth, where white is near.
   - Is any margin or frame left? Remove the painting's entry and files, then add it again with `--crop`.
   - Is the depth believable? The model often fails on portraits and bouquets. Outline those by hand: `python3 dev/painting.py depth ID --figure ".3,1 .32,.5 .45,.1 ..." [--table .87]`
5. **Name six parts.** They are what the player finishes one by one, so name what they'd point at, in a few plain words:
   ```
   python3 dev/painting.py parts ID "The moon@.89,.15; The great swirl@.5,.35; ..."
   ```
   Each piece goes to the nearest point. Spread the points so the parts come out similar in size, and look at the sheet again.
6. **Check:** `python3 dev/painting.py check`, then `python3 dev/tests/game.py home secrets`.
7. **Play a little of it** at a small size and look at a screenshot. The raised paint should follow the picture.

Then offer to release it (the `release` skill).
