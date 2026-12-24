#!/usr/bin/env python3
"""The release check: run this before anything goes live. It checks every painting, every building and then plays the game.

  python3 dev/check.py            everything (about 5 minutes)
  python3 dev/check.py --quick    skip the buildings' full reach check
"""
import subprocess, sys
from where import *
jobs = [('Paintings', ['painting.py', 'check']), ('Buildings', ['building.py', 'check', 'all']), ('The game itself', ['tests/game.py'])]
if '--quick' in sys.argv: jobs.pop(1)
bad = [n for n, a in jobs if print(f'\n== {n}', flush=True) or subprocess.run([sys.executable, HERE + '/' + a[0], *a[1:]]).returncode]
print('\nNot ready. Look at: ' + ', '.join(bad) if bad else '\nReady to release.'); sys.exit(1 if bad else 0)
