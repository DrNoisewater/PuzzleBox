#!/usr/bin/env python3
"""The release check: run this before anything goes live. It checks every painting, building and puzzle box, and then plays the game.

  python3 dev/check.py            everything (about 5 minutes)
  python3 dev/check.py --quick    skip the buildings' full reach check
"""
import shutil, subprocess, sys
from where import *
jobs = [('Paintings', ['painting.py', 'check']), ('Buildings', ['building.py', 'check', 'all']), ('Puzzle boxes', ['boxes.mjs']), ('The game itself', ['tests/game.py'])]
if '--quick' in sys.argv: jobs.pop(1)
bad = [n for n, a in jobs if print(f'\n== {n}', flush=True) or subprocess.run([shutil.which('node') or sys.exit('The puzzle box check needs Node: https://nodejs.org') if a[0].endswith('.mjs') else sys.executable, HERE + '/' + a[0], *a[1:]]).returncode]
print('\nNot ready. Look at: ' + ', '.join(bad) if bad else '\nReady to release.'); sys.exit(1 if bad else 0)
