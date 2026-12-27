// Spoilers: how this box opens is in here.
import { Maze } from '../works.js';
const W = 5.7, H = 2.9, D = 4.6, TOP = H / 2, SEAM = .52, BOT = -H / 2, TAU = Math.PI * 2, FLOOR = 1.02, DECK = .46;            // SEAM: where the lid begins. FLOOR: under the glass. DECK: the plate the second ball runs under
// S: where the ball waits. M, N, O: places on the only way through. H: home
const A = new Maze([
  '+-+-+-+-+-+-+-+',
  '|           | |',
  '+ +-+ + +-+ + +',
  '| |   | | | | |',
  '+ + +-+ + + + +',
  '| | | |H| |M  |',
  '+-+-+ +-+ + +-+',
  '|         | | |',
  '+ +-+-+ +-+ + +',
  '|S    |       |',
  '+-+-+-+-+-+-+-+'], { size: .68, mid: [0, FLOOR + .2, 0] });
const B = new Maze([
  '+-+-+-+-+-+-+',
  '| |  O    |H|',
  '+ +-+ + + + +',
  '|   | | | | |',
  '+ + + +-+ + +',
  '| |N  | |   |',
  '+ +-+-+ + +-+',
  '| |   | |   |',
  '+ + + + +-+ +',
  '|S  | |     |',
  '+-+-+-+-+-+-+'], { size: .7, mid: [.1, DECK - .3, .08] });
const cell = i => 'ABCDEF'[i % B.W] + (Math.floor(i / B.W) + 1), ways = i => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => B.open(i, x, y)).length, home = S => S.ball === A.at.H, deep = S => S.deep === B.at.H;
const C = { au: '#dfb056', pale: '#f3e2ba', wood: '#6a3f26', dark: '#2b170d', green: '#123b34' }, MASK = { au: '#fff', pale: '#000', wood: '#000', dark: '#000', green: '#000' };
const inlaid = (K, w, h, draw, base, o = {}) => K.paint(w, h, g => { K.grain(g, w, h, '#24100a', { n: Math.round((h > w * 2 ? w : h) * 34), a: base === C.wood ? .36 : 0, up: h > w * 2 }); draw(g, C); }, { base, metal: g => draw(g, MASK), gloss: .75, ...o });
const rose = (K, g, c, R) => { K.dot(g, 0, 0, R, null, c.au, .02); K.dot(g, 0, 0, R * .88, null, c.au, .012); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, q = i % 6 ? .94 : .88; K.line(g, [[Math.cos(a) * R * q, Math.sin(a) * R * q], [Math.cos(a) * R, Math.sin(a) * R]], c.au, .012); } for (const [n, r, off] of [[4, .62, Math.PI / 4], [4, .84, 0]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + off, p = (t, q) => [Math.cos(a + t) * q * R, Math.sin(a + t) * q * R]; K.poly(g, [[0, 0], p(.35, .2), p(0, r)], c.au); K.poly(g, [[0, 0], p(-.35, .2), p(0, r)], null, c.au, .014); } };
// the oldest maze of all: seven rings and one way in, as it was scratched on coins and stones in Crete and far beyond
const crete = (K, g, k, x, y, c, lw) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(-.5, -2.7); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; const L = P => K.line(g, P, c, lw), arc = (a, b, r, s, e, w) => { g.beginPath(); g.arc(a, b, r, s, e, w); g.stroke(); }, Q = Math.PI / 2;
  L([[0, 2], [0, -2]]); L([[-2, 0], [2, 0]]); for (const a of [-1, 1]) for (const b of [-1, 1]) L([[a, 2 * b], [a, b], [2 * a, b]]);
  for (let i = 0; i < 8; i++) { arc(.5, 2, .5 + i, 0, Math.PI); if (i > 2) arc(-2, 2, i - 2, Math.PI, Math.PI + Q); if (i > 1) arc(2, 2, i - 1, -Q, 0); } arc(-2, -2, 1, -Q, 0); arc(2, -2, 1, Math.PI, Math.PI + Q); arc(2, -2, 2, Math.PI, Math.PI + Q); g.restore();
};
const nautilus = (K, g, x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); const at = t => { const r = .055 * Math.exp(.176 * t); return [Math.cos(t) * r, Math.sin(t) * r]; }, L = Array.from({ length: 160 }, (_, i) => at(i / 159 * 16.4)); K.line(g, L, c.au, .045); for (let t = 5; t < 16; t += .42) { const p = at(t), q = at(t - TAU), m = [(p[0] + q[0]) / 2 + (p[1] - q[1]) * .22, (p[1] + q[1]) / 2 - (p[0] - q[0]) * .22]; K.line(g, [p, m, q], c.au, .022); } g.restore(); };
// letters along the back and numbers down the side, the same on the plate and on the map
const labels = (K, g, c, s) => { for (let i = 0; i < B.W; i++) for (const y of [1, -1]) K.words(g, 'ABCDEF'[i], (i - B.W / 2 + .5) * s, y * (B.H / 2 * s + .17), .27, c, { weight: 700 }); for (let j = 0; j < B.H; j++) for (const x of [-1, 1]) K.words(g, String(j + 1), x * (B.W / 2 * s + .17), (B.H / 2 - .5 - j) * s, .27, c, { weight: 700 }); };
const spot = (i, s) => { const [x, y] = B.xy(i); return [(x - B.W / 2) * s, (B.H / 2 - y) * s]; };
export default {
  id: 'labyrinth', name: 'The navigator’s maze', tier: 8, level: 'One maze you can see, and one you can’t', size: [W, H, D], yaw: -.3, heart: [0, .1, D / 2 + 1],
  real: 'In 1889 a little toy called Pigs in Clover, with marbles to tip through a maze, was such a craze that its makers couldn’t keep up. Some of today’s hardest metal puzzles hide their maze completely. You find the way through by feel, and it can take days.',
  inside: 'A compass and a ball of red thread. In the old story from Crete, a thread like that is how you find your way back out of the maze.',
  uses: ['tilt', 'slide', 'twist', 'knock', 'shake'], teach: ['tilt', 'knock'], flat: true, steer: S => S.lid === 0 && !home(S) || S.lid >= 3 && !deep(S),
  parts: {
    ball: { ball: A, on: 'lid', start: A.at.S, of: 'metal', name: 'the ball under the glass', what: 'a steel ball rolling under the glass', lim: S => S.lid === 0 && !home(S), heard: S => home(S) ? 'The ball drops into the brass cup. Something behind the catch lets go.' : '',
      mesh: K => K.ball(.195, K.metal('steel', .3)) },
    latch: { name: 'the brass catch', on: 'lid', slide: [1, 0, 0], by: .56, face: [0, 0, 1], of: 'metal', lim: S => home(S) && S.lid === 0, stuck: S => S.lid ? 'The lid is up. The catch has nothing to catch.' : 'It’s held from behind. The brass line under the glass runs from here to the middle of the maze.',
      mesh: K => { const m = K.metal('brass'), z = D / 2, y = SEAM; return K.group(K.plate([[-.46, y + .4], [.4, y + .4], [.46, y + .34], [.46, y - .3], [.4, y - .36], [-.4, y - .36], [-.46, y - .3], [-.46, y - .2], [.1, y - .2], [.17, y - .13], [.17, y - .03], [.1, y + .04], [-.46, y + .04]], .09, m, { at: [0, 0, z + .075], bevel: .025 }), K.lie(K.lathe([[0, 0], [.09, 0], [.08, .08], [.13, .13], [.14, .19], [.1, .23], [0, .24]], K.metal('gold'), { at: [-.12, y + .22, z + .11] }), [0, 0, 1])); } },
    lid: { name: 'the lid', turn: [-1, 0, 0], pivot: [0, SEAM + .02, -D / 2 + .06], by: .5, to: 4, roll: true, face: [0, 0, 1], slow: 5, lim: S => S.lid > 0 || S.latch === 1, onto: (S, s, g) => { if (S.lid === (s > 0 ? 2 : 3)) { g.act = null; g.ui.busy(false); if (s > 0 && !deep(S)) g.cap('A map. And under the plate, something rolls. Tap the plate to hear where.'); } },      // past halfway it falls open (or shut) by itself, see `then`
      stuck: S => home(S) ? 'It lifts a hair at the front. The catch is still on.' : 'It won’t lift. The catch on the front has hold of it.',
      mesh: K => {
        const w = W, d = D, th = TOP - SEAM - .02, cy = SEAM + .02 + th / 2, iw = 7 * A.size + .12, id = 5 * A.size + .12, brass = K.metal('brass'), wood = K.wood('#c08a62', { gloss: .75 }), f = (a, more) => inlaid(K, a, th, (g, c) => { K.poly(g, K.rect(a - .75, th - .3, 0, 0, .04), null, c.au, .025); more?.(g, c); }, C.wood), fw = (d - id) / 2, sw = (w - iw) / 2;
        const top = (a, b, along) => inlaid(K, a, b, (g, c) => { const n = Math.round((along ? a : b) / .11); for (let i = 1; i < n; i++) { const t = (i / n - .5) * (along ? a : b), q = i % 5 ? .07 : .13, e = (along ? b : a) / 2 - .06; for (const s of [-1, 1]) K.line(g, along ? [[t, s * e], [t, s * (e - q)]] : [[s * e, t], [s * (e - q), t]], c.au, .013); } }, C.wood);
        const G = K.group(...[-1, 1].map(s => K.slab(w, th, fw, wood, { r: .05, at: [0, cy, s * (d - fw) / 2], faces: { [s > 0 ? 'front' : 'back']: f(w), top: top(w, fw, true) } })), ...[-1, 1].map(s => K.slab(sw, th - .01, d - fw * 2 + .04, wood, { r: .03, at: [s * (w - sw) / 2, cy, 0], faces: { [s > 0 ? 'right' : 'left']: f(d - fw * 2 + .04), top: top(sw, d - fw * 2 + .04, false) } })));
        // the maze: green enamel, brass walls, a compass in the middle, and an inlaid line from the cup to the catch
        const fl = inlaid(K, iw, id, (g, c) => { g.save(); g.globalAlpha = .55; rose(K, g, c, 1.55); g.restore(); for (let i = 0; i < 35; i++) { const [x, y] = A.xy(i); K.dot(g, (x - 3.5) * A.size, (2.5 - y) * A.size, .022, c.au); } K.line(g, [[0, 0], [0, -id / 2]], c.au, .05); const [sx, sy] = A.xy(A.at.S); K.dot(g, (sx - 3.5) * A.size, (2.5 - sy) * A.size, .24, null, c.au, .03); }, C.green, { gloss: .9 });
        G.add(K.slab(iw + .1, .08, id + .1, K.plain(C.green), { r: .01, at: [0, FLOOR - .04, 0], faces: { top: fl } }), K.fuse(A.walls().map(([a, b, c, e]) => { const s = A.size, x = (a + c) / 2 - 3.5, z = (b + e) / 2 - 2.5, L = Math.hypot(c - a, e - b) * s; return K.slab(a === c ? .07 : L + .07, .22, a === c ? L + .07 : .07, brass, { r: .02, seg: 1, at: [x * s, FLOOR + .11, z * s] }); })));
        const cup = K.lathe([[.2, 0], [.27, 0], [.28, .03], [.26, .06], [.21, .03]], K.metal('gold'), { at: [...A.place(A.xy(A.at.H)).map((q, k) => k === 1 ? FLOOR + .002 : q)] }); G.add(cup, K.slab(iw + .04, .03, id + .04, K.glass('#c4ecd8', .13), { r: .01, at: [0, TOP - .02, 0] }));
        for (const [a, b, x, z] of [[iw + .1, .06, 0, id / 2 + .02], [iw + .1, .06, 0, -id / 2 - .02], [.06, id + .1, iw / 2 + .02, 0], [.06, id + .1, -iw / 2 - .02, 0]]) G.add(K.slab(a, .06, b, brass, { r: .02, at: [x, TOP + .005, z] }));
        for (const x of [-1, 1]) for (const z of [-1, 1]) G.add(K.slab(.36, .34, .36, brass, { r: .06, seg: 3, at: [x * (w / 2 - .16), TOP - .15, z * (d / 2 - .16)] }));
        // the map, on the underside: drawn from the very walls the second ball runs between
        const mw = 5.2, mh = 4.15, s = B.size * .98, ink = '#2f190c', map = K.paint(mw, mh, g => {
          const R = K.rng(8); g.fillStyle = '#bfa066'; g.fillRect(-mw / 2, -mh / 2, mw, mh); for (let i = 0; i < 90; i++) { g.globalAlpha = .05; K.dot(g, (R() - .5) * mw, (R() - .5) * mh, .1 + R() * .5, R() < .6 ? '#7d5a2a' : '#d8bf88'); } g.globalAlpha = 1; K.poly(g, K.rect(mw - .16, mh - .16), null, ink, .02); K.poly(g, K.rect(mw - .24, mh - .24), null, '#8a3a20', .012);
          g.fillStyle = '#cbb07a'; g.fillRect(-B.W / 2 * s, -B.H / 2 * s, B.W * s, B.H * s); for (let i = 1; i < B.W; i++) K.line(g, [[(i - B.W / 2) * s, -B.H / 2 * s], [(i - B.W / 2) * s, B.H / 2 * s]], '#a98c56', .012); for (let i = 1; i < B.H; i++) K.line(g, [[-B.W / 2 * s, (i - B.H / 2) * s], [B.W / 2 * s, (i - B.H / 2) * s]], '#a98c56', .012);
          for (const [a, b, c, e] of B.walls()) K.line(g, [[(a - B.W / 2) * s, (B.H / 2 - b) * s], [(c - B.W / 2) * s, (B.H / 2 - e) * s]], ink, .065); labels(K, g, '#6e2412', s); const p = spot(B.at.S, s), q = spot(B.at.H, s); K.dot(g, ...p, .15, '#7f8a92', ink, .025); K.dot(g, p[0] - .05, p[1] + .05, .04, '#fff'); K.poly(g, K.star(5, .22, .095).map(([x, y]) => [x + q[0], y + q[1]]), '#c0392b', ink, .015);
        }, { gloss: .1 }); G.add(K.slab(w - sw - .2, .05, d - fw + .1, wood, { r: .01, at: [0, SEAM + .05, 0] }), K.slab(mw, .015, mh, K.plain('#bfa066'), { r: .004, at: [0, SEAM + .02, 0], faces: { bottom: map } })); return G;
      } },
    deep: { ball: B, start: B.at.S, of: 'metal', name: 'the ball you can’t see', what: 'another ball, deeper down', lim: S => S.lid >= 3 && !deep(S), heard: S => deep(S) ? 'It drops away at F1. Something heavy unlocks, down at the front.' : `The ball is under ${cell(S.deep)}.${ways(S.deep) === 1 ? ' No way on from there.' : ''}`,
      hint: (S, level) => level < 2 ? `The map in the lid is a map of what’s under the plate. The ball is at ${cell(S.deep)} now, and the star is at F1.` : '' },
    drawer: { name: 'the drawer', slide: [0, 0, 1], by: .72, to: 3, face: [0, 0, 1], lim: deep, stuck: () => 'It’s locked, and there’s no keyhole. Whatever holds it is further in.',
      mesh: K => {
        const dw = 4.1, dh = 1, y = -.62, z = D / 2, m = K.wood('#c08a62', { gloss: .6 }), brass = K.metal('brass'), gold = K.metal('gold'), felt = K.felt('#6e1f2c'), y0 = y - dh / 2, G = K.group(K.slab(dw, dh, .2, m, { at: [0, y, z - .05], faces: { front: inlaid(K, dw, dh, (g, c) => { K.poly(g, K.rect(dw - .2, dh - .2, 0, 0, .06), null, c.au, .025); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) K.poly(g, [[s * (.62 + i * .13), -.2], [s * (.72 + i * .13), 0], [s * (.62 + i * .13), .2], [s * (.67 + i * .13), .2], [s * (.77 + i * .13), 0], [s * (.67 + i * .13), -.2]], c.au); }, C.wood) } }), K.slab(dw - .16, .08, D - .7, m, { r: .02, at: [0, y0 + .1, z - 1.95] }), K.slab(dw - .3, .03, D - .85, felt, { r: .01, at: [0, y0 + .16, z - 1.95] }), ...[-1, 1].map(s => K.slab(.1, dh - .28, D - .7, m, { r: .03, at: [s * (dw / 2 - .13), y - .08, z - 1.95] })), K.slab(dw - .16, dh - .28, .1, m, { r: .03, at: [0, y - .08, z - D + .75] }));
        G.add(K.plate(K.rect(.95, .5, 0, 0, .12), .05, brass, { at: [0, y, z + .06] })); const ring = K.tube([[-.3, .02, 0], [-.3, -.1, .06], [-.2, -.19, .12], [0, -.21, .14], [.2, -.19, .12], [.3, -.1, .06], [.3, .02, 0]], .035, gold); ring.position.set(0, y + .06, z + .1); G.add(ring, ...[-1, 1].map(s => K.ball(.06, gold, [s * .3, y + .09, z + .1])));
        // the thread
        const red = K.plain('#b8231f', { rough: .75 }), wool = K.group(K.ball(.5, red)), R = K.rng(3); for (const c of ['#c42a24', '#a81d1a', '#d13a30']) wool.add(K.fuse(Array.from({ length: 11 }, () => { const h = K.mesh(new K.THREE.TorusGeometry(.485 + R() * .03, .022, 6, 40), K.plain(c, { rough: .8 })); h.rotation.set(R() * 7, R() * 7, R() * 7); return h; }))); wool.position.set(-1.05, y0 + .68, z - 1.05); G.add(wool);
        G.add(K.tube([[-.75, y0 + .4, z - .75], [-.45, y0 + .2, z - .5], [0, y0 + .2, z - .42], [.3, y0 + .2, z - .7], [.05, y0 + .2, z - 1.0], [-.2, y0 + .2, z - 1.4], [.2, y0 + .2, z - 1.75], [.7, y0 + .2, z - 1.7]], .024, red, { seg: 90 }));
        // the compass
        const cx = 1.05, cz = z - .95, cy = y0 + .18, face = K.plate({ c: [0, 0], r: .52 }, .02, K.paint(1.04, 1.04, g => { g.fillStyle = '#f6ecd0'; g.fillRect(-1, -1, 2, 2); g.save(); rose(K, g, { au: '#2f4a5a' }, .48); g.restore(); K.words(g, 'N', 0, .33, .17, '#a5281e', { weight: 700 }); })); K.face(face, [0, 1, 0]); face.position.set(cx, cy + .14, cz); G.add(K.lathe([[0, 0], [.6, 0], [.66, .05], [.66, .2], [.62, .25], [.55, .25], [.53, .15], [0, .13]], brass, { at: [cx, cy, cz] }), face);
        const nd = K.group(K.plate([[0, .4], [.06, 0], [-.06, 0]], .02, K.plain('#b8231f', { rough: .3, coat: 1 }), { bevel: .004 }), K.plate([[0, -.4], [-.06, 0], [.06, 0]], .02, K.metal('steel'), { bevel: .004 }), K.ball(.05, gold, [0, 0, .01])); nd.rotation.set(-Math.PI / 2, 0, Math.PI / 4); nd.position.set(cx, cy + .19, cz); G.add(nd, K.lathe([[0, 0], [.54, 0], [.5, .05], [.3, .09], [0, .1]], K.glass('#e8f6ff', .12), { at: [cx, cy + .22, cz] })); const lp = K.hoop(.11, .028, brass, [cx, cy + .12, cz - .75]); lp.rotation.x = Math.PI / 2; G.add(lp); return G;
      } }
  },
  marks: [{ name: 'Halfway through', is: S => S.ball === A.at.M }, { name: 'Home in the middle', is: home }, { name: 'The catch slides', is: S => S.latch === 1 }, { name: 'What the lid was hiding', is: S => S.lid >= 3 }, { name: 'Into the dark', is: S => S.deep === B.at.N }, { name: 'Trusting the map', is: S => S.deep === B.at.O }, { name: 'A click below', is: deep }, { name: 'The drawer comes', is: S => S.drawer >= 1 }], open: S => S.drawer >= 3,
  then(S, a) { if (a.id === 'lid' && a.do === 'move' && (a.to === 2 || a.to === 3)) S.lid = a.to === 2 ? 4 : 1; },
  live(S, dt, v, g) { return v.roomFor(S.lid / 4, [6.3, 5.4, D], [0, 0, 0], dt, g.act?.id === 'lid'); },
  knock: (p, n, S) => S.lid >= 2 && n[1] > .7 && p[1] < SEAM + .1 && p[1] > .3 ? { hollow: true, say: deep(S) ? 'Hollow, and empty now.' : `Tock. The ball answers from under ${cell(S.deep)}.` } : n[1] > .7 && !S.lid ? { hollow: true, say: 'Glass. The ball gives a little jump.' } : p[1] < SEAM ? { hollow: true, say: 'Hollow, with something soft in it.' } : false,
  shaken: S => S.lid ? deep(S) ? 'Something soft and something heavy shift in the drawer.' : 'A ball hops about, down under the plate.' : home(S) ? 'The ball sits tight in its cup. But another one answers, deeper down.' : 'The ball hops under the glass. And another one answers, deeper down.',
  body(K) {
    const brass = K.metal('brass'), wood = K.wood('#c08a62', { gloss: .75 }), h = SEAM - .02 - (BOT + .12), my = BOT + .12 + h / 2, t = .28, dw = 4.1, dh = 1, dy = -.62;
    const frame = (g, c, w) => { K.poly(g, K.rect(w - .5, h - .36, 0, 0, .05), null, c.au, .025); };
    const G = K.group(K.plate(K.rect(W - .02, h), t, inlaid(K, W, h, (g, c) => { K.poly(g, K.rect(dw + .16, dh + .16, 0, dy - my, .06), null, c.au, .03); K.line(g, [[-W / 2, h / 2 - .1], [W / 2, h / 2 - .1]], c.au, .02); for (const s of [-1, 1]) K.poly(g, K.star(4, .22, .06).map(p => [p[0] + s * (W / 2 - .39), p[1] + dy - my]), c.au); }, C.wood), { holes: [K.rect(dw + .05, dh + .05, 0, dy - my)], at: [0, my, D / 2 - t / 2 - .01], side: wood }),
      K.slab(W - .02, h, t, wood, { r: .03, at: [0, my, -D / 2 + t / 2 + .01], faces: { back: inlaid(K, W - .02, h, (g, c) => { frame(g, c, W); nautilus(K, g, 1.55, .08, .62, c); g.save(); g.translate(-.15, 0); rose(K, g, c, .62); g.restore(); nautilus(K, g, -1.85, .08, .62, c); }, C.wood) } }),
      ...[-1, 1].map(s => K.slab(t, h, D - t * 2 + .02, wood, { r: .02, at: [s * (W / 2 - t / 2 - .01), my, 0], faces: { [s > 0 ? 'right' : 'left']: inlaid(K, D - t * 2, h, (g, c) => { frame(g, c, D - t * 2); if (s < 0) crete(K, g, .086, 0, 0, c.au, .36); else { nautilus(K, g, -.05, .06, .78, c); for (const x of [-1.45, 1.45]) K.poly(g, K.star(8, .2, .08).map(p => [p[0] + x, p[1]]), c.au); } }, C.wood) } })));
    G.add(K.slab(W - .1, .12, D - .1, wood, { r: .03, at: [0, BOT + .16, 0], faces: { bottom: inlaid(K, W - .1, D - .1, (g, c) => { rose(K, g, c, 1.5); K.poly(g, K.rect(W - .6, D - .6, 0, 0, .05), null, c.au, .03); }, C.wood) } }), K.slab(W - t * 2, .06, D - t * 2, K.plain('#1a0f0a', { rough: .9 }), { r: .01, at: [0, -.02, 0] }));
    for (const x of [-1, 1]) for (const z of [-1, 1]) G.add(K.slab(.38, .4, .38, brass, { r: .06, seg: 3, at: [x * (W / 2 - .17), BOT + .2, z * (D / 2 - .17)] }));
    // the plate over the hidden maze: every square has a name, and nothing else is said
    const pw = W - t * 2 + .02, pd = D - t * 2 + .02, s = B.size, [ox, , oz] = B.mid; G.add(K.slab(pw, .1, pd, K.plain(C.green), { r: .01, at: [0, DECK - .05, 0], faces: { top: inlaid(K, pw, pd, (g, c) => { K.poly(g, K.rect(pw - .1, pd - .1), null, c.au, .02); g.save(); g.translate(ox, -oz); for (let i = 0; i <= B.W; i++) K.line(g, [[(i - B.W / 2) * s, -B.H / 2 * s], [(i - B.W / 2) * s, B.H / 2 * s]], c.au, i % B.W ? .012 : .035); for (let i = 0; i <= B.H; i++) K.line(g, [[-B.W / 2 * s, (i - B.H / 2) * s], [B.W / 2 * s, (i - B.H / 2) * s]], c.au, i % B.H ? .012 : .035); labels(K, g, c.au, s); for (let i = 0; i < B.W * B.H; i++) if (i !== B.at.S && i !== B.at.H) K.dot(g, ...spot(i, s), .02, c.au); K.dot(g, ...spot(B.at.S, s), .16, null, c.au, .035); K.poly(g, K.star(5, .24, .1).map(([x, y]) => [x + spot(B.at.H, s)[0], y + spot(B.at.H, s)[1]]), c.au); g.restore(); }, C.green, { gloss: .9 }) } }));
    for (const [a, b, x, z] of [[pw, .05, 0, pd / 2], [pw, .05, 0, -pd / 2], [.05, pd, pw / 2, 0], [.05, pd, -pw / 2, 0]]) G.add(K.slab(a, .05, b, brass, { r: .015, at: [x, DECK + .01, z] }));
    // the pin the catch hooks on, and the hinges
    G.add(K.lie(K.rod(.06, .24, K.metal('gold')), [0, 0, 1]).translateY(D / 2 + .06).translateX(0)); G.children.at(-1).position.set(.08, SEAM - .08, D / 2 + .06);
    for (const x of [-1, 1]) { const r = K.lie(K.rod(.085, .7, brass), [1, 0, 0]); r.position.set(x * 1.8, SEAM + .01, -D / 2 - .02); G.add(r); } return G;
  },
  cover: { yaw: -.38, pitch: .16, back: '#3d5a52' }
};
