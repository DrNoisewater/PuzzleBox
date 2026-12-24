"""Where things are, for every tool. Works the same on Windows, Mac, Linux and in Claude Code's cloud."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.dirname(HERE); ART = ROOT + '/art/'
OUT = HERE + '/out/'                                     # pictures the tools make for you to look at; not part of the game
CACHE = os.environ.get('SNUG_CACHE') or os.path.expanduser('~/.cache/snug').replace('\\', '/')      # things fetched once: the 3D library and the depth model
os.makedirs(OUT, exist_ok=True); os.makedirs(CACHE, exist_ok=True); sys.stdout.reconfigure(encoding='utf-8')
def read(f):
    with open(f, encoding='utf-8') as h: return h.read()
def write(f, t):
    with open(f, 'w', encoding='utf-8', newline='\n') as h: h.write(t)
