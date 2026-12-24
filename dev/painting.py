#!/usr/bin/env python3
"""Add a painting to the game. Run from the game folder.

  python3 dev/painting.py add IMAGE --id red-boat --title "The Red Boat" --artist "Name" --year 1875 --at "Museum" --kind oil --set sun --price 300 --credit "https://..."
  python3 dev/painting.py sheet ID [ID...]          a picture with a grid and its depth, to name the parts from
  python3 dev/painting.py parts ID "The moon@.89,.15; The hills@.8,.6; ..."
  python3 dev/painting.py set ID price=450 set=japan title="..."
  python3 dev/painting.py depth ID [--figure "x,y x,y ..."] [--table .87]     redo the depth; --figure outlines a person or bouquet by hand
  python3 dev/painting.py join A B OUT [--down]     join a scan that comes in two halves
  python3 dev/painting.py check                     look for mistakes in every painting

Each painting ends up as art/ID.jpg (the picture), art/ID-s.jpg (small) and art/ID-d.jpg (depth), plus one entry in art/pictures.json.
Never reorder or remove entries in pictures.json: today's puzzle and saved games count on the order. New ones go at the end.
"""
import argparse, json, os, sys, urllib.request
import cv2, numpy as np
from where import *
BOOK = ART + 'pictures.json'
MODEL = os.environ.get('SNUG_MODEL', CACHE + '/midas_large.onnx'); MODEL_URL = 'https://github.com/isl-org/MiDaS/releases/download/v2_1/model-f6b98070.onnx'
KIND = {'oil': 1, 'smooth': .55, 'print': .28}           # how much brushwork relief the picture gets
PRICE = (0, 200, 300, 450)                               # 0 is open from the start
load = lambda: json.loads(read(BOOK)); sets = lambda: [s['id'] for s in json.loads(read(ART + 'sets.json'))]
def save(B): write(BOOK, '[\n' + ',\n'.join(json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in B) + '\n]\n')
def get(B, id): return next((q for q in B if q['id'] == id), None) or sys.exit(f'No painting called {id}')
def guided(I, p, r, e):
    b = lambda x: cv2.boxFilter(x, -1, (r, r)); mi, mp = b(I), b(p); a = (b(I * p) - mi * mp) / (b(I * I) - mi * mi + e); c = mp - a * mi; return b(a) * I + b(c)

def trim(im):                                            # find the paper margin or frame line on each side
    g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0, 0), 1.2).astype(np.float32); H, W = g.shape; out = []
    for side in 'ltrb':
        a = {'l': g, 'r': g[:, ::-1], 't': g.T, 'b': g[::-1].T}[side]; n = a.shape[1]; m = int(n * .07); q = a[int(a.shape[0] * .1):int(a.shape[0] * .9), :m + 4]
        d = q[:, 3:] - q[:, :-3]; line = np.abs(np.median(d, 0)); same = np.maximum((d > 4).mean(0), (d < -4).mean(0)); s = line * same; k = int(np.argmax(s)); hit = s[k] > 9 and same[k] > .5
        out.append(round((k + 5) / n + .008, 4) if hit else .012)
    return out
def depth(im):
    import onnxruntime as ort
    if not os.path.exists(MODEL): print('Fetching the depth model (400 MB, once)...'); urllib.request.urlretrieve(MODEL_URL, MODEL + '.part'); os.rename(MODEL + '.part', MODEL)
    depth.s = getattr(depth, 's', None) or ort.InferenceSession(MODEL); S = depth.s; H, W = im.shape[:2]
    x = cv2.resize(im, (384, 384), interpolation=cv2.INTER_AREA)[:, :, ::-1].astype(np.float32) / 255; x = ((x - np.float32([.485, .456, .406])) / np.float32([.229, .224, .225])).transpose(2, 0, 1)[None]
    d = S.run(None, {S.get_inputs()[0].name: x})[0].reshape(384, 384); lo, hi = np.percentile(d, 1), np.percentile(d, 99); d = np.clip((d - lo) / (hi - lo), 0, 1).astype(np.float32); k = 640 / max(H, W); sz = (round(W * k), round(H * k)); d = cv2.resize(d, sz, interpolation=cv2.INTER_CUBIC)
    g = cv2.cvtColor(cv2.resize(im, sz, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; return cv2.GaussianBlur(np.clip(guided(g, d, 13, 1e-2), 0, 1), (0, 0), 1.6)
def figure(im, pts, table):                              # a person or a bouquet in front of a plain background, outlined by hand
    H, W = im.shape[:2]; k = 640 / max(H, W); s = cv2.resize(im, (round(W * k), round(H * k)), interpolation=cv2.INTER_AREA); h, w = s.shape[:2]; g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32([(x * w, y * h) for x, y in pts])], 255); big = cv2.copyMakeBorder(m, 40, 40, 40, 40, cv2.BORDER_REPLICATE); dt = cv2.distanceTransform(big, cv2.DIST_L2, 5)[40:-40, 40:-40]; dome = np.sqrt(np.clip(dt / (.22 * min(h, w)), 0, 1)); m = np.clip(guided(g, cv2.GaussianBlur(m, (0, 0), 3).astype(np.float32) / 255, 25, 4e-3), 0, 1); m = np.clip((m - .25) / .5, 0, 1)
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]; fig = .56 + .24 * y + .17 * dome + .25 * (cv2.GaussianBlur(g, (0, 0), 2) - cv2.GaussianBlur(g, (0, 0), 9)); d = (.06 + .22 * y ** 1.5) * (1 - m) + fig * m
    if table: d = np.maximum(d, np.clip((y - table) / .05, 0, 1) * (.55 + .42 * (y - table) / (1 - table)))
    return cv2.GaussianBlur(np.clip(d, 0, 1).astype(np.float32), (0, 0), 1.8)
def write_depth(id, d): cv2.imwrite(ART + id + '-d.jpg', (d * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])

def add(a):
    B = load(); assert not any(q['id'] == a.id for q in B), f'{a.id} is already in the game'; im = cv2.imread(a.image); assert im is not None, 'Cannot open that image'; H, W = im.shape[:2]
    c = trim(im) if a.crop == 'auto' else [float(x) for x in a.crop.split(',')]; im = im[int(H * c[1]):int(H * (1 - c[3])), int(W * c[0]):int(W * (1 - c[2]))]; k = min(1, 2160 / max(im.shape[:2])); im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else im; h, w = im.shape[:2]
    cv2.imwrite(ART + a.id + '.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 88]); k = 520 / max(h, w); cv2.imwrite(ART + a.id + '-s.jpg', cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 80]); write_depth(a.id, depth(im))
    B.append(dict(id=a.id, title=a.title, artist=a.artist, year=a.year, at=a.at, w=w, h=h, kb=os.path.getsize(ART + a.id + '.jpg') // 1024, paint=KIND[a.kind], set=a.set, price=a.price, parts=[], credit=a.credit)); save(B); print(f'Added {a.id}: {w}x{h}, trimmed {c}. Now look at the sheet and name its parts.'); sheet([a.id])
def sheet(ids, wide=900, name=None):                     # picture with a grid, and the depth beside it
    tiles = []
    for id in ids:
        q = get(load(), id); im = cv2.imread(ART + id + '.jpg'); h = round(wide * q['h'] / q['w']) if q['w'] > q['h'] else wide; w = round(h * q['w'] / q['h']); im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
        for i in range(1, 10):
            for A, Z in (((w * i // 10, 0), (w * i // 10, h)), ((0, h * i // 10), (w, h * i // 10))): cv2.line(im, A, Z, (0, 0, 0), 1 if i != 5 else 2); cv2.line(im, (A[0] + 1, A[1] + 1), (Z[0] + 1, Z[1] + 1), (255, 255, 255), 1)
            for p in ((w * i // 10 + 3, 14), (3, h * i // 10 - 4)): cv2.putText(im, f'.{i}', p, 0, .5, (0, 0, 0), 3, cv2.LINE_AA); cv2.putText(im, f'.{i}', p, 0, .5, (255, 255, 255), 1, cv2.LINE_AA)
        for n, x, y in q.get('parts') or []: cv2.circle(im, (int(x * w), int(y * h)), 7, (80, 80, 255), -1); cv2.putText(im, n, (int(x * w) + 9, int(y * h) + 5), 0, .5, (0, 0, 0), 4, cv2.LINE_AA); cv2.putText(im, n, (int(x * w) + 9, int(y * h) + 5), 0, .5, (120, 255, 255), 1, cv2.LINE_AA)
        d = cv2.cvtColor(cv2.resize(cv2.imread(ART + id + '-d.jpg', 0), (w // 2, h // 2)), cv2.COLOR_GRAY2BGR); pad = np.full((h, w // 2 + 8, 3), 25, np.uint8); pad[:h // 2, 8:8 + w // 2] = d[:h // 2]; cv2.putText(pad, id, (12, h // 2 + 24), 0, .7, (255, 255, 255), 1, cv2.LINE_AA); tiles.append(np.concatenate([im, pad], 1))
    H = max(t.shape[0] for t in tiles); f = OUT + (name or 'sheet-' + ids[0]) + '.jpg'; cv2.imwrite(f, np.concatenate([cv2.copyMakeBorder(t, 0, H - t.shape[0], 0, 12, cv2.BORDER_CONSTANT) for t in tiles], 1), [cv2.IMWRITE_JPEG_QUALITY, 86]); print('See', f)
def join(a, b, out, down):
    A, B = cv2.imread(a), cv2.imread(b)
    if down: A, B = [np.ascontiguousarray(x.transpose(1, 0, 2)) for x in (A, B)]
    ga, gb = [cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) for x in (A, B)]; h = min(A.shape[0], B.shape[0]); _, m, _, (x, _) = cv2.minMaxLoc(cv2.matchTemplate(ga[:h, -700:], gb[20:h - 20, :40], cv2.TM_CCOEFF_NORMED)); ov = 700 - x if m > .9 else 0
    O = np.concatenate([A[:h, :A.shape[1] - ov], B[:h]], 1); cv2.imwrite(out, np.ascontiguousarray(O.transpose(1, 0, 2)) if down else O); print(f'Joined with {ov} pixels of overlap:', O.shape)
def check():
    B = load(); S = sets(); bad = []; seen = set()
    for q in B:
        id = q['id']; e = lambda t: bad.append(f'{id}: {t}'); q['id'] in seen and e('listed twice'); seen.add(id)
        for x in ('', '-s', '-d'):
            if not os.path.exists(ART + id + x + '.jpg'): e(f'missing art/{id}{x}.jpg')
        im = cv2.imread(ART + id + '.jpg')
        if im is None: continue
        if im.shape[1::-1] != (q['w'], q['h']): e(f'is really {im.shape[1]}x{im.shape[0]}')
        if max(q['w'], q['h']) < 1500: e('is under 1500 pixels, so big puzzles will look soft')
        if not .4 < q['w'] / q['h'] < 2.6: e('is too long and thin to cut well')
        if q.get('set') not in S: e(f'needs a set, one of {S}')
        if q.get('price') not in PRICE: e(f'price should be one of {PRICE}')
        if q.get('paint') not in KIND.values(): e(f'paint should be one of {list(KIND.values())}')
        P = q.get('parts') or []
        if not 5 <= len(P) <= 7: e(f'has {len(P)} named parts; aim for 6')
        for n, x, y in P:
            if not (0 <= x <= 1 and 0 <= y <= 1): e(f'part "{n}" is off the picture')
            if len(n) > 24: e(f'part name "{n}" is too long for a phone')
        if len(P) > 1:                                    # no part so small that it would be dropped at 120 pieces
            X, Y = np.meshgrid((np.arange(40) + .5) / 40, (np.arange(40) + .5) / 40); a = q['w'] / q['h']; near = np.argmin([((X - x) * a) ** 2 + (Y - y) ** 2 for _, x, y in P], 0); 
            for i, (n, _, _) in enumerate(P):
                if (near == i).mean() < .05: e(f'part "{n}" is too small')
        d = cv2.imread(ART + id + '-d.jpg', 0)
        if d is not None and d.std() < 18: e('depth is nearly flat')
        if d is not None and d[-d.shape[0] // 6:].mean() + 12 < d[:d.shape[0] // 6].mean(): e('depth may be upside down (the top is nearer than the bottom)')
    print('\n'.join(bad) if bad else f'All {len(B)} paintings are fine.'); return not bad

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest='do', required=True)
    a = s.add_parser('add'); a.add_argument('image'); [a.add_argument('--' + k, required=True) for k in ('id', 'title', 'artist', 'year', 'at')]; a.add_argument('--kind', choices=KIND, default='oil'); a.add_argument('--set', default=''); a.add_argument('--price', type=int, default=300); a.add_argument('--crop', default='auto'); a.add_argument('--credit', default='')
    a = s.add_parser('sheet'); a.add_argument('ids', nargs='+'); a = s.add_parser('parts'); a.add_argument('id'); a.add_argument('parts'); a = s.add_parser('set'); a.add_argument('id'); a.add_argument('kv', nargs='+')
    a = s.add_parser('depth'); a.add_argument('id'); a.add_argument('--figure'); a.add_argument('--table', type=float); a = s.add_parser('join'); a.add_argument('a'); a.add_argument('b'); a.add_argument('out'); a.add_argument('--down', action='store_true'); s.add_parser('check'); a = p.parse_args()
    if a.do == 'add': add(a)
    elif a.do == 'sheet': sheet(a.ids)
    elif a.do == 'parts': B = load(); get(B, a.id)['parts'] = [[n.strip(), *map(float, xy.split(','))] for n, xy in (t.split('@') for t in a.parts.split(';') if t.strip())]; save(B); sheet([a.id])
    elif a.do == 'set':
        B = load(); q = get(B, a.id)
        for kv in a.kv: k, v = kv.split('=', 1); q[k] = int(v) if k == 'price' else float(v) if k == 'paint' else v
        save(B)
    elif a.do == 'depth': im = cv2.imread(ART + a.id + '.jpg'); write_depth(a.id, figure(im, [tuple(map(float, t.split(','))) for t in a.figure.split()], a.table) if a.figure else depth(im)); sheet([a.id])
    elif a.do == 'join': join(a.a, a.b, a.out, a.down)
    elif a.do == 'check': sys.exit(0 if check() else 1)
