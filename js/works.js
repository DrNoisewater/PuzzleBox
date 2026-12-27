// The insides of a puzzle box: what can move, how far, and what falls where when the box is tipped.
// Nothing is drawn here, so dev/boxes.mjs can solve every box without a screen, and a hint is always right.
//
// S holds where everything is, in whole notches: S.lid === 1. Kinds of part, by the field that names their direction:
//   slide: [x,y,z]   a panel or drawer. `by` is how far one notch is, `to` the last notch (1 if left out)
//   turn: [x,y,z]    a knob, hinge or ring, round `pivot`. `by` is the angle of one notch. `round: 26` makes a dial that goes all the way round.
//                    `step: true` with it: solved one click at a time, and `drag(S, s)` turns whatever else is geared to it by the same click
//   press: [x,y,z]   a button. `do(S)` says what it does
//   loose: [x,y,z]   something inside that falls when the box is tipped. `flung` parts move when the box spins
//   ball: maze       a ball in a flat maze, see Maze below
//   item: 'A key'    something to pick up and use somewhere else. 0 in the box, 1 in your hand, 2 where it fits
// `lim(S)` says how far a part can go right now: true (all the way), false (held where it is), or [first, last] notch.
export const DIRS = { down: [0, -1, 0], up: [0, 1, 0], left: [-1, 0, 0], right: [1, 0, 0], back: [0, 0, -1], front: [0, 0, 1] };      // which side of the box points at the floor
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const nearestDir = v => Object.keys(DIRS).reduce((a, b) => dot(DIRS[b], v) > dot(DIRS[a], v) ? b : a);

// A flat maze drawn as text: '+--+' walls, with cells two characters apart. Letters name a cell, so a rule can say maze.at.H.
export class Maze {
  constructor(rows, { u = [1, 0, 0], v = [0, 0, 1], size = .5, mid = [0, 0, 0] } = {}) {     // u, v: right and down of the drawing, in the box
    Object.assign(this, { u, v, size, mid }); this.H = (rows.length - 1) / 2; this.W = (rows[0].length - 1) / 2; this.at = {}; this.right = []; this.below = [];
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { const i = y * this.W + x, c = rows[y * 2 + 1][x * 2 + 1]; if (c !== ' ') this.at[c] = i; this.right[i] = rows[y * 2 + 1][x * 2 + 2] !== ' '; this.below[i] = rows[y * 2 + 2][x * 2 + 1] !== ' '; }
  }
  open(i, dx, dy) { const x = i % this.W, y = Math.floor(i / this.W); return dx > 0 ? x < this.W - 1 && !this.right[i] : dx < 0 ? x > 0 && !this.right[i - 1] : dy > 0 ? y < this.H - 1 && !this.below[i] : y > 0 && !this.below[i - this.W]; }
  xy(i) { return [i % this.W + .5, Math.floor(i / this.W) + .5]; }
  place([x, y]) { const a = (x - this.W / 2) * this.size, b = (y - this.H / 2) * this.size; return [0, 1, 2].map(k => this.mid[k] + this.u[k] * a + this.v[k] * b); }
  walls() { const L = []; for (let i = 0; i < this.W * this.H; i++) { const x = i % this.W, y = Math.floor(i / this.W); if (this.right[i] && x < this.W - 1) L.push([x + 1, y, x + 1, y + 1]); if (this.below[i] && y < this.H - 1) L.push([x, y + 1, x + 1, y + 1]); } L.push([0, 0, this.W, 0], [0, this.H, this.W, this.H], [0, 0, 0, this.H], [this.W, 0, this.W, this.H]); return L; }
}
const ROLL = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class Works {
  constructor(box, saved) { this.box = box; this.parts = box.parts; this.ids = Object.keys(box.parts); this.S = Object.assign(this.fresh(), saved); }
  fresh() { const S = {}; for (const id of this.ids) S[id] = this.parts[id].start ?? 0; S.$ = 'down'; return S; }
  range(id, S = this.S) {
    const p = this.parts[id], v = S[id]; if (p.round) return p.lim && p.lim(S) === false ? [v, v] : [-Infinity, Infinity];
    const lo = p.from ?? 0, hi = p.to ?? 1, r = p.lim ? p.lim(S) : true; return r === true ? [lo, hi] : r === false || r == null ? [v, v] : [Math.max(lo, r[0]), Math.min(hi, r[1])];
  }
  can(id, step, S = this.S) { const [a, b] = this.range(id, S), v = S[id] + step; return v >= a && v <= b; }
  handled(id) { const p = this.parts[id]; return !!(p.slide || p.turn || p.press); }
  pull(p, down, S) { return p.pull ? p.pull(down, S) : p.flung ? (down[1] < -.5 ? 0 : -1) : dot(p.loose, down); }      // flung parts stay out until the box is tipped
  // let everything loose fall, for the solver. In the game the same rules run a little at a time.
  fall(S, down = DIRS[S.$]) {
    for (let k = 0; k < 12; k++) {
      let moved = false;
      for (const id of this.ids) {
        const p = this.parts[id];
        if (p.loose) { const g = this.pull(p, down, S), s = g > .4 ? 1 : g < -.4 ? -1 : 0; if (s) while (this.can(id, s, S)) { S[id] += s; moved = true; } }
        if (p.ball && this.rolls(id, S)) { const m = p.ball, a = dot(m.u, down), b = dot(m.v, down), d = Math.abs(a) > .4 ? [Math.sign(a), 0] : Math.abs(b) > .4 ? [0, Math.sign(b)] : null; if (d) while (m.open(S[id], ...d)) { S[id] += d[0] + d[1] * m.W; moved = true; } }
      }
      if (!moved) break;
    }
    return S;
  }
  rolls(id, S = this.S) { const p = this.parts[id]; return p.lim ? p.lim(S) !== false : true; }     // is the ball free to roll?
  whirl(S) { let n = 0; for (const id of this.ids) { const p = this.parts[id]; if (p.flung) while (this.can(id, 1, S)) { S[id]++; n++; } } return n; }
  jolt(S) { this.box.jolt?.(S); }

  // ---- solving --------------------------------------------------------------
  acts(S) {
    const A = [];
    for (const id of this.ids) {
      const p = this.parts[id];
      if (p.press) { if (!p.can || p.can(S)) A.push({ do: 'press', id }); }
      else if (p.round && p.step) { const [a, b] = this.range(id, S); if (a !== b) for (const s of [1, -1]) A.push({ do: 'dial', id, to: S[id] + s, s }); }
      else if (p.round) { const [a, b] = this.range(id, S); if (a !== b) for (const n of typeof p.tries === 'function' ? p.tries(S) : p.tries || []) if (n !== S[id]) A.push({ do: 'dial', id, to: n }); }
      else if (p.slide || p.turn) { for (const s of [1, -1]) if (this.can(id, s, S)) A.push({ do: 'move', id, to: S[id] + s }); }
      else if (p.item) { if (S[id] === 0 && p.found(S)) A.push({ do: 'take', id }); if (S[id] === 1 && p.fits && (!p.when || p.when(S))) A.push({ do: 'use', id }); }
      else if (p.ball && this.rolls(id, S)) for (const [x, y] of ROLL) if (p.ball.open(S[id], x, y)) A.push({ do: 'roll', id, to: S[id] + x + y * p.ball.W, dir: [x, y] });
    }
    for (const d in DIRS) if (d !== S.$ && (!this.box.flat || d === 'down')) A.push({ do: 'tip', to: d });          // flat: a box steered by leaning it. Hints keep it the right way up
    if (S.$ === 'down' && this.ids.some(id => this.parts[id].flung)) A.push({ do: 'spin' });
    if (this.box.jolt) A.push({ do: 'shake' });
    return A;
  }
  after(S0, a) {
    const S = { ...S0 }, p = this.parts[a.id];
    if (a.do === 'press') p.do(S); else if (a.do === 'move' || a.do === 'dial') { S[a.id] = a.to; if (a.s) p.drag?.(S, a.s); } else if (a.do === 'take') S[a.id] = 1; else if (a.do === 'use') S[a.id] = 2; else if (a.do === 'tip') S.$ = a.to; else if (a.do === 'spin') this.whirl(S); else if (a.do === 'shake') this.jolt(S);
    if (a.do === 'roll') { S[a.id] = a.to; return S; }                                       // a careful tilt moves the ball and nothing else
    this.box.then?.(S, a); return this.fall(S);
  }
  key(S) { return this.ids.map(id => { const p = this.parts[id]; return p.step ? (S[id] % p.round + p.round) % p.round : S[id]; }).join() + S.$; }
  solve(S0 = this.S, goal = this.box.open, cap = 60000) {                                    // the shortest way to open it from here
    const Q = [{ S: S0 }], seen = new Set([this.key(S0)]); if (goal(S0)) return [];
    for (let i = 0; i < Q.length && Q.length < cap; i++) for (const a of this.acts(Q[i].S)) {
      const S = this.after(Q[i].S, a), k = this.key(S); if (seen.has(k)) continue; seen.add(k); const n = { S, a, up: Q[i] };
      if (goal(S)) { const L = []; for (let q = n; q.a; q = q.up) L.unshift(q.a); return L; } Q.push(n);
    }
    return null;
  }
}
// the words on the box's chips that a move belongs to
export const VERBS_OF = (a, box) => { const p = box.parts[a.id]; return a.do === 'move' ? [p.turn ? 'twist' : 'slide'] : a.do === 'dial' ? ['twist'] : a.do === 'press' ? ['press'] : a.do === 'take' || a.do === 'use' ? ['use'] : a.do === 'tip' || a.do === 'roll' ? ['tilt'] : [a.do]; };
