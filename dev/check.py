#!/usr/bin/env python3
"""The release check: run this before anything goes live. It checks every painting, building and puzzle box, and then plays the game.

  python3 dev/check.py            everything (about 5 minutes)
  python3 dev/check.py --quick    skip the buildings' full reach check
  python3 dev/check.py --quick --part=1    one third of it (1, 2 or 3), so GitHub can run the three side by side
"""
import shutil, subprocess, sys
from where import *
jobs = [('Paintings', ['painting.py', 'check']), ('Buildings', ['building.py', 'check', 'all']), ('Puzzle boxes', ['boxes.mjs']), ('The game itself', ['tests/game.py'])]
if '--quick' in sys.argv: jobs.pop(1)
part = next((int(a[7:]) for a in sys.argv if a.startswith('--part=')), 0)
if part:                                                 # parts 2 and 3 are the slow tests; part 1 is everything else, so a new test is never left out
    sys.path.insert(0, HERE + '/tests'); from game import ALL
    slow = {2: ['jigsaw', 'resting', 'switching', 'layouts'], 3: ['buildings']}; names = slow.get(part) or [t.__name__ for t in ALL if t.__name__ not in slow[2] + slow[3]]
    jobs = [j for j in jobs[:-1] if part == 1] + [('The game itself: ' + ', '.join(names), ['tests/game.py', *names])]
bad = [n for n, a in jobs if print(f'\n== {n}', flush=True) or subprocess.run([shutil.which('node') or sys.exit('The puzzle box check needs Node: https://nodejs.org') if a[0].endswith('.mjs') else sys.executable, HERE + '/' + a[0], *a[1:]]).returncode]
print('\nNot ready. Look at: ' + ', '.join(bad) if bad else '\nReady to release.'); sys.exit(1 if bad else 0)
