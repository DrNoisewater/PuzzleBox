# Puzzle Box

A casual 3D puzzle game. Phones come first, computers matter just as much. `docs/design.md` holds the reasoning behind every rule; read it before changing how the game plays.

## Run and check

- Setup, once: `pip install -r dev/requirements.txt`. If no Chrome or Chromium is found: `playwright install chromium`.
- Play: `python3 dev/serve.py`, then http://localhost:8000 (`--lan` for a phone on the same Wi-Fi)
- Everything: `python3 dev/check.py` (about 5 minutes). Skip the slow reach check with `--quick`.
- One test: `python3 dev/tests/game.py jigsaw` (cuts, solids, home, secrets, jigsaw, resting, switching, boxes, buildings, layouts)
- Puzzle boxes: `node dev/boxes.mjs` solves every one and finds dead ends in seconds (needs Node)
- Slow phone: `SNUG_SLOW=4 python3 dev/tests/game.py jigsaw resting switching` plays them at a quarter of the speed.
- GitHub runs the same checks on every pull request and every push to `main`, in three parts side by side. Each part's pictures are attached to the run.
- Pictures from every tool land in `dev/out/`. Open them and look. Passing tests don't mean it looks good.

## Where things are

| Path | What it is |
| --- | --- |
| `index.html` | The page, its styles, and every menu |
| `js/main.js` | Home page, menus, finish screen, starting and switching puzzles |
| `js/game.js`, `js/view.js` | The jigsaw: touch, drawers, snapping (game) and drawing (view) |
| `js/build.js` | The same two, for buildings (`SolidGame`, `SolidView`) |
| `js/cut.js` | Cuts a picture into pieces from a seed |
| `js/solid.js` | Cuts a building's parts into curved pieces |
| `js/works.js` | The rules inside a puzzle box, and the solver behind hints and checks. Draws nothing |
| `js/box.js`, `js/boxscreen.js` | A puzzle box in your hands (view and touch), and the screen around it |
| `js/carve.js` | Wood, brass, inlay and shapes for making puzzle boxes |
| `js/boxes/` | One file per puzzle box, easiest first in `index.js`. Spoilers |
| `js/paint.js` | Brushes for painting buildings: brick, tiles, windows, ivy and so on |
| `js/buildings/` | One file per 3D puzzle, buildings or not, listed in `index.js`. `world-map.js` holds the globe's coastlines |
| `js/points.js` | Prices, points, secret pieces, set bonus |
| `js/store.js` | Saving |
| `art/` | Per painting: `ID.jpg`, `ID-s.jpg` (small), `ID-d.jpg` (depth). Listed in `pictures.json`, grouped by `sets.json` |
| `dev/` | The tools. Not part of the game that ships |

No build step and no framework: plain ES modules, relative paths, three.js 0.170 from a CDN through the import map. Keep it that way.

## Adding things

Use the skills: `add-painting`, `add-building`, `add-model` (3D puzzles that are not buildings), `add-box`, `release`.

## Never break these

Saved games are tiny. They hold a seed and a list of placed pieces, so the code has to cut the same pieces for ever.

1. Don't change what `js/cut.js` produces. `dev/tests/cuts.txt` pins it.
2. Don't change the parts, sizes or cutting of a building that is live. `dev/tests/solids.json` pins them. Paint, decoration and spacing (`spread`) can change freely.
3. `art/pictures.json`: only add at the end. Never reorder, remove or rename an `id`. The daily puzzle and the secret pieces count on the order.
4. `js/buildings/index.js`: keep the first two buildings first.
5. The part names, notches and starting places of a puzzle box that is live. Saved boxes hold them. Looks, words and clues can change freely.
6. The storage name `snug1` in `js/store.js`. The game was called Snug until December 2026, and the code still says so in places (`window.snug`, `SNUG_SLOW`). Players never see it, and renaming the storage would lose every saved game.
7. Points in `store.me` only ever get added to, so two devices can merge. Don't store a plain balance.

If a test for one of these fails, fix the change, not the test. The one exception is a building that has never been live: take its entry out of `solids.json` and rerun.

## How it should feel (the owner's own calls)

- The picture comes first. Top visual quality beats more features.
- Keep the phone screen uncluttered. New controls go in the menu unless they are used every minute.
- A piece lands where its shadow shows. Check with real touches, not only the mouse.
- The drawer stays shut after a piece is placed, unless the player switches that on.
- Tight spots are designed out. Every piece must go in with the whole building on screen; zooming in on one part is a convenience.
- Puzzle boxes are fair: every step has a clue on the box, nobody can get stuck for good, and everything you can do is shown before you start.
- Points never pad, never buy hints, and can't be farmed.
- No lives, timers, streak punishments, random boxes or real money.
- Nothing in a single color: every piece needs something on it that says where it goes. Buildings, monuments, or things that were really painted and decorated.
- Words in the game are short, plain and warm. American spelling.

## Secrets

Files with `secret` in the name hold surprises, and `js/boxes/` holds the way into every puzzle box. The owner wants to find them by playing. Never say what they are, in chat, commits, docs or screenshots, unless asked outright. `python3 dev/building.py look secret3` and similar pictures are for you only.

## Good to know

- The live game's page also has `window.claude.use('db')`, which carries progress between devices. Anywhere else, saving falls back to the browser's own storage. Photos always stay on the device.
- All three kinds of puzzle draw on one canvas. `use(b)` in `main.js` switches between jigsaws and buildings, `playBox` opens a box, and each has to stop the others.
- `window.snug` exposes the running game for tests (`snug.boxes.game` for a puzzle box). `STEP` in `dev/tests/kit.py` freezes the clock, because drawing without a graphics card is slow.
- Paint textures on a canvas made with `getContext('2d', { willReadFrequently: true })`. Without it, plain Chrome froze for over a minute on the globe. The Chromium in a cloud session hides this, so time loading in an ordinary Chrome too.
- In a test, dragging diagonally out of a drawer counts as scrolling. Pull sideways first (`Finger.drag(..., out=-60)`).
