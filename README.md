# Puzzle Box

A box of calm, beautiful puzzles for phones and computers. The first compartment is **Snug**: jigsaws you play in 3D, and buildings you put together piece by piece.

![The home page, a jigsaw, a castle being built, and the canal houses at night](docs/snug.jpg)

76 paintings in eleven sets, from 12 to 500 pieces. Fifteen buildings, from a striped lighthouse to the Colosseum and the Great Wall, each in three sizes. Your own photos too.

## Play it

- **Live:** [Snug on Claude](https://claude.ai/artifact/Lum7DKFFbqjSGdQntDKReg). Progress is set up to follow your account.
- **From this folder:** `python3 dev/serve.py`, then open http://localhost:8000. Add `--lan` to try it on a phone on the same Wi-Fi. Progress stays on that device.

There is nothing to build or install to play. It's plain JavaScript modules and [three.js](https://threejs.org).

## Add more puzzles

Open this repo in Claude Code and ask in plain words. `CLAUDE.md` and the skills in `.claude/skills` tell it how.

| Say this | What it does |
| --- | --- |
| "Add this painting" and attach the picture | Trims it, makes its 3D depth, names its parts, puts it in a set |
| "Add a windmill" | Designs a new building from a working template and checks that every piece can be reached |
| "Check everything" | Checks every puzzle, then plays the real game in a browser |
| "Release it" | Sends only what changed to the live game |

By hand, the same tools are:

```
pip install -r dev/requirements.txt
python3 dev/painting.py --help
python3 dev/building.py --help
python3 dev/check.py
python3 dev/release.py
```

## Spoilers

The game has secrets, and this repo holds them. If you want to find them by playing, don't open files with `secret` in the name.

## More

- [docs/design.md](docs/design.md): why the game works the way it does, and what comes next
- The paintings are all in the public domain. The newest 28 came from scans collected in these GitHub projects: takosukeda4/takotubo-museum, SocialAcolyte/monet-shot, joseamijares/frame-dashboard, fabioStori/paintlock and eubanksdave21-droid/couch-tv-art.
