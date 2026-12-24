#!/usr/bin/env python3
"""Add a building to the 3D puzzles. Run from the game folder.

  python3 dev/building.py new ID "The Building's Name"      start a file from the template and add it to the game
  python3 dev/building.py look ID [--step 0]                 pictures from every side, empty, apart and at night
  python3 dev/building.py check ID|all                       can every piece be reached at every size?
  python3 dev/building.py cover ID                           take the picture for the home page (uses `cover` in the building's file)
"""
import argparse, json, os, re, sys
from serve import *
from playwright.sync_api import sync_playwright
from PIL import Image
B = ROOT + '/js/buildings/'; INDEX = B + 'index.js'
ids = lambda: re.findall(r"from './([\w-]+)\.js'", read(INDEX))
def bench(p, id, **k): b, g = open_page(p, f'/dev/bench.html?id={id}', touch=False, dpr=1, **k); g.wait_for_function('window.ready', timeout=60000); return b, g
def shot(g, f, step, w, h, o, **k):
    for _ in (0, 1): r = g.evaluate('([s, w, h, o]) => show(s, w, h, o)', [step, w, h, o]); g.wait_for_timeout(180)
    g.screenshot(path=f, **k); return r
def new(id, name):
    f = B + id + '.js'; assert not os.path.exists(f), 'That building already exists'; t = read(HERE + '/building.template.js').replace('BUILDING-ID', id).replace('BUILDING-NAME', name.replace("'", '’')); write(f, t); s = read(INDEX); v = re.sub(r'-(\w)', lambda m: m[1].upper(), id); s = s.replace("import secret3", f"import {v} from './{id}.js';\nimport secret3").replace('], ALL', f', {v}], ALL'); write(INDEX, s); print('Made', f)
def look(id, step):
    V = [('front', dict(yaw=.35)), ('right', dict(yaw=1.7)), ('back', dict(yaw=3.4, pitch=-.3)), ('above', dict(yaw=-.7, pitch=-.8)), ('empty', dict(yaw=-.5, blank=1, open=1)), ('apart', dict(yaw=.6, open=1, pitch=-.3)), ('night', dict(yaw=.3, night=1)), ('close', dict(yaw=.3, zoom=2.3, y=.4))]
    with sync_playwright() as p:
        b, g = bench(p, id, w=640, h=760); o = Image.new('RGB', (2560, 1520))
        for i, (n, k) in enumerate(V): r = shot(g, OUT + id + '-v.png', step, 640, 760, k); o.paste(Image.open(OUT + id + '-v.png').convert('RGB'), (640 * (i % 4), 760 * (i // 4)))
        o.resize((1920, 1140)).save(OUT + id + '.jpg', quality=88); print(r, 'See', OUT + id + '.jpg'); print('\n'.join(g.errors)); b.close()
def check(L):
    good = True
    with sync_playwright() as p:
        for id in L:
            b, g = bench(p, id, w=300, h=300); m = g.evaluate('({ groups: M.groups, sizes: M.sizes, parts: M.parts.map(p => p.group), night: M.night, level: M.level, cover: !!M.cover })'); bad = []
            if len(m['sizes']) != 3 and id != 'secret3': bad.append('needs three sizes')
            if any(k not in m['parts'] for k in range(len(m['groups']))): bad.append('has a named part with nothing in it')
            bad += [f'part name "{n}" is too long for a phone' for n in m['groups'] if len(n) > 22]; last = 0
            for s in range(len(m['sizes'])):
                r = g.evaluate(f'show({s}, 300, 300, {{}})'); v = g.evaluate('reach()'); low = [q for q in v if q[1] < 6]; n = r['n']
                if low: bad.append(f'at {n} pieces, {len(low)} are cramped: ' + ', '.join(sorted({f"{q[0]} ({q[1]})" for q in low}))[:200])
                if n < last * 1.25: bad.append(f'size {s + 1} has {n} pieces, too close to {last}')
                if r['triangles'] > 330000: bad.append(f'at {n} pieces it has {r["triangles"]} triangles, heavy for a phone')
                last = n; per = {k: sum(q[0] == k for q in v) for k in m['groups']}; print(f'{id}: {n} pieces, {r["triangles"] // 1000}k triangles, built in {r["ms"]} ms, hardest piece seen from {min(q[1] for q in v)} of 128 directions; fewest in a part: {min(per.values())}')
            if not os.path.exists(ROOT + f'/art/build-{id}.jpg'): bad.append('has no cover picture')
            bad += g.errors; print(*['   PROBLEM: ' + t for t in bad] or ['   fine'], sep='\n'); good &= not bad; b.close()
    return good
def cover(id):
    with sync_playwright() as p: b, g = bench(p, id, w=880, h=1000); o = g.evaluate('M.cover || {}'); shot(g, ROOT + f'/art/build-{id}.jpg', 2 if g.evaluate('M.sizes.length') > 2 else 0, 880, 1000, o, type='jpeg', quality=88); print('Made', f'art/build-{id}.jpg'); b.close()
if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest='do', required=True); a = s.add_parser('new'); a.add_argument('id'); a.add_argument('name'); a = s.add_parser('look'); a.add_argument('id'); a.add_argument('--step', type=int, default=1); a = s.add_parser('check'); a.add_argument('id'); a = s.add_parser('cover'); a.add_argument('id'); a = p.parse_args()
    if a.do == 'new': new(a.id, a.name)
    elif a.do == 'look': look(a.id, a.step)
    elif a.do == 'check': sys.exit(0 if check(ids() if a.id == 'all' else [a.id]) else 1)
    else: cover(a.id)
