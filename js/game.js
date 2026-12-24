// Rules, touch and mouse input, drawers, sorting, hints, undo and the finish.
import { makeCut, inside, rng, THICK } from './cut.js';
import { sound } from './sound.js';
import { RATE, CORNERS, DAILY, HINTS, HINT_REFILL, REPLAY, ROLL_GAP, finishBonus, stepBonus, partsFor } from './points.js';

export const TAU = Math.PI * 2, HALF = Math.PI / 2, ND = 5, CELL = 1.52;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const turn = (x, y, r) => r === 0 ? [x, y] : r === 1 ? [-y, x] : r === 2 ? [-x, -y] : [y, -x];
export const LEVELS = {
  relaxed: { name: 'Easy', rot: false, guide: .34, reach: 1.25, glow: true, text: 'Pieces are already the right way up and glow when they fit.' },
  classic: { name: 'Medium', rot: true, guide: .16, reach: 1, glow: false, text: 'Pieces come turned. Tap one to turn it.' },
  expert: { name: 'Expert', rot: true, guide: 0, reach: .8, glow: false, text: 'Turned pieces, no picture underneath, and pieces only lock beside placed ones.' }
};
export const buzz = p => { try { navigator.vibrate?.(p); } catch { } };

export class Game {
  constructor(view, ui, el) {
    this.v = view; this.ui = ui; this.el = el; this.left = false; this.last = 0; this.running = false; this.reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.ptr = new Map(); this.sel = new Set(); this.open = -1; this.o = 0; this.oT = 0; this.input();
    const f = t => { requestAnimationFrame(f); this.frame(t); }; requestAnimationFrame(f);
  }

  // ---- set up -------------------------------------------------------------
  load(save, art) {
    this.save = save; this.art = art; this.lv = LEVELS[save.level];
    const cut = this.cut = this.build(save, art); this.n = cut.n;
    this.v.setPuzzle(cut, art); this.v.guide.value = save.guide ?? this.lv.guide; this.help = save.help ?? this.lv.glow;
    const n = this.n, F = () => new Float32Array(n);
    this.g = new Array(n).fill(null); this.dr = new Int8Array(n).fill(-1); this.rt = new Uint8Array(n); this.slot = Array.from({ length: n }, () => [0, 0]);
    this.R = { x: F(), y: F(), z: F(), a: F(), s: F(), tx: F(), ty: F(), vx: F(), vy: F(), vz: F(), va: F(), vs: F(), wait: F(), wob: F() };
    this.fx = F().fill(-1); this.fxW = F(); this.glow = F(); this.fly = new Map(); this.kicks = []; this.active = new Set();
    this.groups = []; this.hold = null; this.sel.clear(); this.streak = 0; this.undoS = []; this.ord = 1; this.done = false; this.free = false; this.scroll = 0; this.sv = 0; this.open = -1; this.lastOpen = 0; this.o = this.oT = 0;
    this.hinted = -1; this.v.holding = false; this.look = null; this.cols(art);
    if (save.state) this.restore(save.state, false); else this.deal(); if (save.secret) this.addFound(save.found);
    this.stackAll(); this.layout(); this.v.c.pitch = .13; this.v.c.yaw = 0; this.fit(true);
    this.elapsed = save.t || 0; this.running = true; this.scoring(); this.ui.tabs(this); this.hud();
    if (save.done) this.finish(true);
  }
  build(save) { return makeCut(save.cols, save.rows, save.aspect, save.seed); }
  addFound(ids) {                                       // the secret puzzle only holds the pieces you have found so far
    const R = rng(ids.length * 7 + 3), D = this.drawers[0]; for (const i of ids) if (this.dr[i] < 0 && !this.g[i] && !this.bench?.has(i)) { D.list.push(i); this.dr[i] = 0; this.rt[i] = Math.floor(R() * 4); }
  }
  deal() {
    if (this.save.secret) { this.drawers = Array.from({ length: ND }, (_, k) => ({ name: k ? 'Drawer ' + (k + 1) : 'Found', list: [] })); return; }
    const R = rng(this.save.seed ^ 0x5eed), ids = [...Array(this.n).keys()];
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    this.drawers = Array.from({ length: ND }, (_, k) => ({ name: k ? 'Drawer ' + (k + 1) : 'All pieces', list: [] }));
    this.drawers[0].list = ids; ids.forEach(i => { this.dr[i] = 0; this.rt[i] = this.lv.rot ? Math.floor(R() * 4) : 0; });
  }
  cols(art) {                                           // average colour of each piece, for sorting and drawer labels
    const { cols, rows } = this.cut, c = document.createElement('canvas'); c.width = cols * 4; c.height = rows * 4;
    const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(art.image, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data; this.rgb = [];
    for (const p of this.cut.pieces) { const s = [0, 0, 0]; const y0 = (rows - 1 - p.r) * 4; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) s[k] += d[((y0 + j) * c.width + p.c * 4 + i) * 4 + k] / 16; this.rgb.push(s); }
  }

  // ---- saving and undo ----------------------------------------------------
  capture() {
    const f = v => Math.round(v * 1000) / 1000;
    return { g: this.groups.map(G => [f(G.x), f(G.y), G.r, G.locked ? 1 : 0, G.m]), d: this.drawers.map(d => [d.name, d.list.map(i => i * 4 + this.rt[i]), d.rule || 0]) };
  }
  restore(s, anim) {
    const was = anim ? this.snapDisp() : null;
    this.g.fill(null); this.dr.fill(-1); this.groups = [];
    for (const [x, y, r, locked, m] of s.g) { const G = { x, y, r, locked: !!locked, m: [...m], z: 0, ord: this.ord++, spin: 0, px: 0, py: 0 }; this.groups.push(G); m.forEach(i => this.g[i] = G); }
    this.drawers = s.d.map(([name, l, rule], k) => ({ name, rule: rule || null, list: l.map(q => { const i = q >> 2; this.dr[i] = k; this.rt[i] = q & 3; return i; }) }));
    if (anim) { this.stackAll(); this.layout(); this.easeFrom(was); }
  }
  mark() { this.undoS.push(this.capture()); if (this.undoS.length > 40) this.undoS.shift(); this.ui.undo(true); }
  undo() { const s = this.undoS.pop(); if (!s || this.hold || this.done) return; this.restore(s, true); this.streak = 0; sound.turn(); this.ui.undo(this.undoS.length > 0); this.changed(); }
  changed() { this.ui.tabs(this); this.hud(); this.v.dirty = true; clearTimeout(this.sT); this.sT = setTimeout(() => this.persist(), 350); }
  persist() { if (!this.save || !this.cut) return; const s = this.save; s.state = this.capture(); s.t = Math.round(this.elapsed); s.placed = this.placed(); s.at = Date.now(); this.ui.store(s); }
  placed() { let c = 0; for (const G of this.groups) if (G.locked) c += G.m.length; return c; }
  hud() { this.ui.hud(this.placed(), this.n); this.aimGoal(); }

  // ---- points and goals ---------------------------------------------------
  scoring() {
    const s = this.save, P = this.cut.pieces, n = this.n; this.parts = partsFor(this.cut, s.pic.id); this.roll = 0; this.rollT = -99; if (s.secret) { this.goals = null; s.hl ??= 0; s.got ??= []; s.pts = 0; return; }
    const ring = []; P.forEach((p, i) => { if (p.flat) ring.push([Math.atan2(p.y / this.cut.BH, p.x / this.cut.BW), i]); }); ring.sort((a, b) => b[0] - a[0]);
    this.goals = [{ id: 'corners', name: 'The four corners', ids: P.map((p, i) => p.flat === 2 ? i : -1).filter(i => i >= 0), pay: CORNERS }, { id: 'frame', name: 'The frame', ids: ring.map(r => r[1]), pay: ring.length }, ...this.parts.map(p => ({ id: 'p:' + p.name, name: p.name, ids: p.ids, pay: p.ids.length, part: true }))];
    s.hl ??= HINTS; const fresh = !s.tally; s.tally ??= {}; s.got ??= []; s.pts ??= 0; if (!s.paid || s.paid.length !== n) s.paid = '0'.repeat(n);
    if (fresh) {                                        // a puzzle begun before points existed: credit what is already done
      let k = 0; const paid = [...s.paid]; for (const G of this.groups) if (G.locked) for (const i of G.m) { paid[i] = '1'; k++; } s.paid = paid.join('');
      if (k) this.add('Pieces', k * RATE[s.level]); for (const q of this.goals) if (q.ids.length && q.ids.every(i => this.g[i]?.locked)) { s.got.push(q.id); this.add(q.part ? 'Parts' : 'Frame', q.pay); }
      if (s.done && !s.tally.Finish) this.add('Finish', finishBonus(n));
    }
  }
  add(kind, k) { const s = this.save; s.tally[kind] = (s.tally[kind] || 0) + k; s.pts += k; }
  pay(ids, at) {                                        // points for pieces, once each
    const s = this.save; if (s.secret) { this.roll++; return; } const paid = [...s.paid], now = this.elapsed; this.roll = now - this.rollT <= ROLL_GAP ? this.roll + 1 : 1; s.best = Math.max(s.best || 0, this.roll); this.rollT = now;
    const k = ids.filter(i => paid[i] === '0'); k.forEach(i => paid[i] = '1'); s.paid = paid.join(''); if (!k.length) return;
    const hot = this.roll >= 3, v = k.length * (s.again ? REPLAY : RATE[s.level] + (hot ? 1 : 0)); this.add('Pieces', v); this.ui.float('+' + v, at[0], at[1], hot);
  }
  milestones() {
    if (this.save.done || !this.goals) return; let d = .42;
    for (const q of this.goals) {
      if (this.save.got.includes(q.id) || !q.ids.every(i => this.g[i]?.locked)) continue;
      this.save.got.push(q.id); if (q.id === 'frame' && this.placed() === q.ids.length) this.save.ff = 1; const pay = this.save.again ? 0 : q.pay; if (pay) this.add(q.part ? 'Parts' : 'Frame', pay); if (q.part) { this.save.hl++; this.ui.hints(this.save.hl); } if (q === this.goalQ) this.goalQ = null;
      this.later(d, () => { this.cheer(q); this.ui.banner(q.name, pay, q.part); }); d += 1.25;
    }
  }
  cheer(q) {                                            // light the finished part
    const P = this.cut.pieces, L = q.ids; sound.part(q.part ? 1 : 0); buzz([10, 40, 14]); if (this.reduced) return;
    if (q.id === 'corners') L.forEach((i, k) => this.later(k * .09, () => { this.fx[i] = 0; this.v.burst(P[i].x, P[i].y, THICK, 1, 16); }));
    else if (q.id === 'frame') L.forEach((i, k) => { this.fx[i] = 0; this.fxW[i] = k / L.length * 1.25; this.kicks.push([k / L.length * 1.25, i, 2.6]); });
    else { const c = L.reduce((s, i) => [s[0] + P[i].x / L.length, s[1] + P[i].y / L.length], [0, 0]); for (const i of L) { const d = Math.hypot(P[i].x - c[0], P[i].y - c[1]); this.fx[i] = 0; this.fxW[i] = d * .1; this.kicks.push([d * .1, i, 2.8]); } this.v.burst(c[0], c[1], THICK, 1.8, 40); }
  }
  aimGoal() {                                           // always point at the thing closest to done
    if (this.save.secret) return this.ui.goal({ secret: this.save.found.length, total: this.n }); if (this.save.done || !this.goals) return this.ui.goal(null); const L = this.goals.filter(q => !this.save.got.includes(q.id)).map(q => ({ q, left: q.ids.filter(i => !this.g[i]?.locked).length })), left = this.n - this.placed();
    if (left <= Math.max(5, Math.min(12, this.n * .15))) return this.ui.goal({ name: this.solid ? 'The whole building' : 'The whole picture', left, total: this.n, ids: null });
    if (!L.length) return this.ui.goal({ name: this.solid ? 'The whole building' : 'The whole picture', left, total: this.n });
    const sc = e => 1 - e.left / e.q.ids.length + (e.q === this.goalQ ? .12 : 0) + (e.q.id === 'corners' ? .05 : e.q.id === 'frame' ? .03 : 0); L.sort((a, b) => sc(b) - sc(a)); this.goalQ = L[0].q; this.ui.goal({ name: L[0].q.name, left: L[0].left, total: L[0].q.ids.length });
  }
  showGoalSpot() { if (this.save.secret) return; const q = this.goalQ, ids = (q && !this.done ? q.ids : [...Array(this.n).keys()]).filter(i => !this.g[i]?.locked); if (this.small) this.shut(true); this.clearHint(); this.v.hint(ids.slice(0, 160), 2.6); sound.tick(); }
  leave() { if (this.hold) this.release(); clearTimeout(this.sT); if (this.running) this.persist(); this.running = false; this.done = false; this.v.setTray(null); this.v.hint(null); }

  // ---- layout -------------------------------------------------------------
  get wide() { return this.v.w >= 900 && this.v.H >= 480; }
  get small() { return !this.wide; }
  get tucks() { return !this.wide && !(this.land && this.dockL && this.open !== 'all'); }   // does the drawer slide away while you hold a piece?
  get land() { return !this.wide && this.v.w > this.v.H; }
  tabsW() { return this.wide ? 60 : 46; }
  layout() {
    const W = this.v.w, H = this.v.H, tw = this.tabsW(), top = this.ui.top(), sm = this.small, mode = this.open === -1 ? this.lastOpen ?? 0 : this.open, all = mode === 'all';
    const w = Math.round(all ? (sm ? (this.land ? Math.min(W - tw - 60, 640) : W - tw) : clamp(W * .31, 330, 620)) : sm ? (this.land ? clamp(W * .3, 200, 280) : Math.min(W * .5, 206)) : clamp(W * .25, 250, 400)), h = H - top;
    const T = this.T = { w, h, y: top, tw, pad: 8, head: all ? 0 : 50 };
    if (this.land) { const { BW, BH } = this.cut, fw = this.v.fw, av = W - tw - 68, fit = a => Math.min(a / (BW + 2 * fw), (H - 48) / (BH + 2 * fw)); this.dockL = this.solid || fit(av - clamp(W * .3, 200, 280)) >= fit(av) * .84; }
    this.sec = [];
    if (all) {
      const inner = h - 14, least = sm ? 21 : 33; let u = sm ? 60 : 66;
      const tall = u => this.drawers.reduce((s, d) => s + 34 + Math.max(1, Math.ceil(d.list.length / Math.max(1, Math.floor((w - 16) / (u * CELL))))) * u * CELL, 0) + (sm ? 70 : 60);
      while (u > least && tall(u) > inner) u -= 1;
      T.unit = u; const cols = Math.max(1, Math.floor((w - 16) / (u * CELL))), step = (w - 16) / cols; let y = 0;
      this.drawers.forEach((d, k) => { this.sec.push(y); y += 34; d.list.forEach((i, q) => { this.slot[i] = [(8 + (q % cols + .5) * step) / u, -(y + (Math.floor(q / cols) + .5) * u * CELL) / u]; }); y += Math.max(1, Math.ceil(d.list.length / cols)) * u * CELL; }); this.sec.push(y);
      T.full = y + (sm ? 76 : 66);
    } else {
      const n = this.n; let u = sm ? (n <= 24 ? 58 : 43) : (n <= 24 ? 78 : n <= 60 ? 62 : n <= 150 ? 52 : 44); u = Math.min(u, (w - 12) / CELL / (sm && n > 24 ? 3 : 2) - .01);
      const cols = Math.max(2, Math.floor((w - 12) / (u * CELL))), step = (w - 12) / cols; T.unit = u;
      const d = this.drawers[mode];
      d.list.forEach((i, q) => { this.slot[i] = [(6 + (q % cols + .5) * step) / u, -(T.head + (Math.floor(q / cols) + .5) * u * CELL) / u]; });
      T.full = T.head + Math.ceil(d.list.length / cols) * u * CELL + 24;
    }
    this.scroll = clamp(this.scroll, 0, Math.max(0, T.full - h)); this.v.dirty = true;
  }
  shown(i) { const d = this.dr[i]; if (d < 0) return false; const k = this.open === -1 ? this.lastOpen : this.open; return k === 'all' || k === d; }
  placeTray() {
    const T = this.T, W = this.v.w, o = this.o; if (!T) return;
    if (o < .002) { this.v.setTray(null); this.ui.tray(null); return; }
    const slide = (1 - o) * T.w, x = this.left ? T.tw - slide : W - T.tw - T.w + slide;
    T.x = x; this.v.setTray({ x, y: T.y, w: T.w, h: T.h, unit: T.unit, scroll: this.scroll, clipX: this.left ? T.tw : x, clipW: Math.max(0, T.w - slide) });
    this.ui.tray(T, o, this);
  }
  fit(now, keep) {
    const W = this.v.w, H = this.v.H, dock = !this.tucks && this.open !== -1 ? this.T.w : 0, side = this.tabsW() + dock, top = this.wide ? 66 : this.land ? 40 : this.ui.top() + 6, bot = this.wide ? 12 : this.land ? 8 : 70, lead = this.land ? 54 : 0;
    const { BW, BH } = this.cut, fw = this.v.fw, fwd = W - side - lead - 14, fh = H - top - bot;
    const ppu = Math.min(fwd / (BW + 2 * fw), fh / (BH + 2 * fw)); this.fitP = ppu;
    const cx = (this.left ? side : lead) + (W - side - lead) / 2, cy = top + fh / 2;
    this.goal = { x: 0, y: 0, ppu, pitch: .13, yaw: 0, ox: cx - W / 2, oy: cy - H / 2 };
    if (now) { Object.assign(this.v.c, this.goal); this.goal = null; this.v.aim(); } this.free = false; this.v.dirty = true;
  }
  resize(w, h) { this.v.size(w, h); if (!this.cut || !this.running) return; this.layout(); if (this.done) this.goal = this.showGoal(); else if (this.free) this.v.aim(); else this.fit(true); }
  setLeft(b) { this.left = b; if (this.running) { this.layout(); this.fit(); } }

  // ---- drawers ------------------------------------------------------------
  toggle(k) {
    if (this.done) return;
    if (this.sel.size && k !== 'all') { this.moveSel(k); return; }
    if (this.open === k) return this.shut();
    const was = this.o > .5 ? this.snapDisp() : null, dock = true;
    const at = this.open === -1 && k === this.lastOpen ? this.scroll : 0;     // come back to where you were looking
    this.open = k; this.lastOpen = k; this.scroll = 0; this.sv = 0; this.oT = 1; this.sel.clear(); this.layout(); this.scroll = clamp(at, 0, Math.max(0, this.T.full - this.T.h)); if (was) this.easeFrom(was, true);
    sound.drawer(true); this.ui.tabs(this); if (!this.tucks && !this.free) this.fit(); this.v.dirty = true;
  }
  shut(quiet) {
    if (this.open === -1) return; const big = !this.tucks; this.open = -1; this.oT = 0; this.sel.clear(); this.glowSel(); if (!quiet) sound.drawer(false); this.ui.tabs(this); if (big && !this.free) this.fit(); this.v.dirty = true;
  }
  moveSel(k) {
    this.mark(); const ids = [...this.sel]; this.sel.clear(); this.glowSel(); const was = this.snapDisp();
    for (const i of ids) { const L = this.drawers[this.dr[i]].list; L.splice(L.indexOf(i), 1); this.dr[i] = k; this.drawers[k].list.push(i); }
    this.layout(); this.easeFrom(was); sound.drop(); this.changed();
  }
  selToTable() {
    if (!this.sel.size) return; this.mark(); const ids = [...this.sel]; this.sel.clear(); this.glowSel();
    const { BW, BH } = this.cut, fw = this.v.fw, loose = this.groups.filter(G => !G.locked).flatMap(G => G.m.map(i => this.home(i))), spots = [];
    const wide = Math.max(BW, 4 * CELL);
    for (let row = 0; spots.length < ids.length && row < 60; row++) for (const sgn of [-1, 1]) for (let x = -wide / 2 + .7; x <= wide / 2 - .6; x += CELL) {
      const y = sgn * (BH / 2 + fw + .85 + row * CELL); if (!loose.some(p => Math.hypot(p[0] - x, p[1] - y) < 1.1)) spots.push([x, y]);
    }
    ids.forEach((i, q) => { const s = this.where(i), L = this.drawers[this.dr[i]].list; L.splice(L.indexOf(i), 1); this.dr[i] = -1; const G = this.solo(i, ...spots[q]); this.fromScreen(i, s, G, q * .03); });
    this.stackAll(); this.shut(true); this.layout(); this.goal = { ...this.v.c, ppu: this.fitP * .82, x: this.v.c.x, y: this.v.c.y }; this.free = true; sound.drop(); this.changed();
  }
  tidy() {
    const L = this.groups.filter(G => !G.locked && G.m.length === 1); if (!L.length) return this.ui.toast('No loose pieces on the table.');
    this.mark(); L.forEach((G, q) => this.file(G, this.autoDrawer(G.m[0]), q * .02)); this.layout(); sound.drop(); this.changed();
  }
  file(G, k, wait = 0, from) {                          // put a single table piece into drawer k
    const i = G.m[0], s = from || this.where(i); this.groups.splice(this.groups.indexOf(G), 1); this.g[i] = null; this.dr[i] = k; this.rt[i] = G.r; this.drawers[k].list.push(i);
    this.fly.set(i, { t: -wait, from: s, k, ang: G.r * HALF }); this.v.holding = true;
  }
  autoDrawer(i) {                                       // which drawer's rule fits this piece best?
    const p = this.cut.pieces[i], f = t => this.drawers.findIndex(d => d.rule?.t === t); let k = p.flat === 2 ? f('corner') : -1; if (k < 0 && p.flat) k = f('flat'); if (k >= 0) return k;
    let bd = 1e9; this.drawers.forEach((d, j) => { if (d.rule?.t === 'col') { const e = d.rule.c.reduce((s, c, q) => s + (c - this.rgb[i][q]) ** 2, 0); if (e < bd) { bd = e; k = j; } } }); if (k >= 0) return k;
    k = this.drawers.findIndex(d => !d.rule); return k < 0 ? 0 : k;
  }
  tellApart(names, sets) {                              // two drawers of blues become light blues and dark blues
    names = [...names]; const lum = i => this.rgb[i][0] * .3 + this.rgb[i][1] * .59 + this.rgb[i][2] * .11; for (const n of new Set(names)) { const L = names.map((m, k) => m === n && n !== 'Empty' && n !== 'Edges' ? k : -1).filter(k => k >= 0); if (L.length < 2) continue; const lt = k => sets[k].reduce((s, i) => s + lum(i), 0) / sets[k].length; L.sort((p, q) => lt(q) - lt(p)); const T = L.length === 2 ? ['Light ', 'Dark '] : ['Pale ', 'Light ', 'Dark ', 'Deep ', 'Darkest '].slice(L.length > 3 ? 0 : 1); if (L.length === 3) T.splice(1, 0, ''); L.forEach((k, q) => { names[k] = T[q] ? T[q] + n.toLowerCase() : n; }); } return names;
  }
  rules() {                                             // what can a drawer be filled with right now?
    const all = this.drawers.flatMap(d => d.list), P = this.cut.pieces, L = []; const c = all.filter(i => P[i].flat === 2), f = all.filter(i => P[i].flat);
    if (c.length) L.push({ label: 'Corners', ids: c, rule: { t: 'corner' } }); if (f.length) L.push({ label: 'Flat sides', ids: f, rule: { t: 'flat' } });
    const sets = this.cluster(all.filter(i => !P[i].flat), 5).filter(s => s.length), names = this.tellApart(sets.map(s => this.colourName(s)), sets); sets.forEach((s, k) => L.push({ label: names[k], ids: s, rule: { t: 'col', c: this.avg(s).map(Math.round) }, col: this.vivid(s) }));
    return L;
  }
  vivid(ids) { const [r, g, b] = this.avg(ids), m = (r + g + b) / 3, k = 1.55, L = Math.max(1, 105 / Math.max(30, m)); return 'rgb(' + [r, g, b].map(v => Math.round(clamp((m + (v - m) * k) * L, 0, 255))) + ')'; }
  lum(ids) { const a = this.avg(ids); return a[0] * .3 + a[1] * .59 + a[2] * .11; }
  fill(k, r) {                                          // gather every matching piece into drawer k and remember the rule
    this.mark(); const was = this.snapDisp(), cor = this.drawers.findIndex((d, j) => j !== k && d.rule?.t === 'corner'); let ids = r.ids; if (r.rule.t === 'flat' && cor >= 0) ids = ids.filter(i => this.cut.pieces[i].flat < 2);
    const S = new Set(ids); this.drawers.forEach((d, j) => { if (j !== k) d.list = d.list.filter(i => !S.has(i)); if (r.rule.t === 'part') { if (j !== k && d.rule?.t === 'part') { const q = (d.rule.ks || [d.rule.k]).filter(x => x !== r.rule.k); d.rule = q.length ? { t: 'part', ks: q } : null; d.name = q.length ? this.partNames(q) : 'Drawer ' + (j + 1); } } else if (d.rule?.t === r.rule.t && r.rule.t !== 'col' && j !== k) { d.rule = null; d.name = 'Drawer ' + (j + 1); } });
    const D = this.drawers[k], out = D.list.filter(i => !S.has(i)); D.list = [...ids]; D.rule = r.rule; D.name = r.label;
    if (out.length) { let j = this.drawers.findIndex((d, q) => q !== k && !d.rule); if (j < 0) j = k; this.drawers[j].list.push(...out); }   // what was there moves to a drawer with no rule
    this.drawers.forEach((d, j) => d.list.forEach(i => this.dr[i] = j)); this.layout(); this.easeFrom(was, true); sound.drawer(true); this.changed();
  }
  sort(mode) {
    this.mark(); const was = this.o > .5 ? this.snapDisp() : null, all = this.drawers.flatMap(d => d.list), P = this.cut.pieces;
    const lum = i => this.rgb[i][0] * .3 + this.rgb[i][1] * .59 + this.rgb[i][2] * .11;
    let sets, names, rules = null; const own = mode === 'parts' && this.partSets(all);
    if (own) { [sets, names, rules] = own; sets.forEach(s => s.sort((a, b) => lum(a) - lum(b))); }
    else if (mode === 'mix') { const R = Math.random; sets = [all.sort(() => R() - .5), [], [], [], []]; names = ['All pieces', 'Drawer 2', 'Drawer 3', 'Drawer 4', 'Drawer 5']; }
    else if (mode === 'shape') {
      const key = i => P[i].flat ? 0 : { 0: 4, 1: 3, 2: 1, 3: 2, 4: 4 }[P[i].tabs.filter(t => t > 0).length]; sets = [[], [], [], [], []]; all.forEach(i => sets[key(i)].push(i)); names = ['Edges', 'Two knobs', 'Three knobs', 'One knob', 'All or none'];
      sets.forEach(s => s.sort((a, b) => lum(a) - lum(b)));
    } else {
      const edge = mode === 'edges', e = edge ? all.filter(i => P[i].flat) : [], rest = edge ? all.filter(i => !P[i].flat) : all;
      const cl = this.cluster(rest, edge ? 4 : 5); sets = edge ? [e, ...cl] : cl; names = sets.map((s, k) => edge && !k ? 'Edges' : s.length ? this.colourName(s) : 'Empty');
      names = this.tellApart(names, sets);
      sets.forEach(s => s.sort((a, b) => lum(a) - lum(b)));
    }
    this.drawers = sets.map((list, k) => { list.forEach(i => this.dr[i] = k); const t = rules ? rules[k] : mode === 'edges' && !k ? { t: 'flat' } : mode !== 'mix' && mode !== 'shape' && list.length ? { t: 'col', c: this.avg(list).map(Math.round) } : null; return { name: names[k], list, rule: t }; });
    this.open = this.lastOpen = 'all'; this.oT = 1; this.scroll = 0; this.layout(); if (was) this.easeFrom(was, true); sound.drawer(true); this.changed();
  }
  cluster(ids, k) {
    if (!ids.length) return Array.from({ length: k }, () => []);
    const f = i => { const [r, g, b] = this.rgb[i].map(v => Math.sqrt(v / 255)); return [(r + g + b) * .42, (r - g) * 1.9, (r + g - 2 * b) * 1.05]; }, X = ids.map(f), D = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    const C = [X[0]]; while (C.length < k) { let best = 0, bi = 0; X.forEach((x, i) => { const d = Math.min(...C.map(c => D(x, c))); if (d > best) { best = d; bi = i; } }); C.push(X[bi].slice()); }
    let A = []; for (let it = 0; it < 14; it++) {
      A = X.map(x => { let b = 1e9, q = 0; C.forEach((c, j) => { const d = D(x, c); if (d < b) { b = d; q = j; } }); return q; });
      C.forEach((c, j) => { const m = X.filter((_, i) => A[i] === j); if (m.length) for (let t = 0; t < 3; t++) c[t] = m.reduce((s, x) => s + x[t], 0) / m.length; });
    }
    return C.map((_, j) => ids.filter((_, i) => A[i] === j)).sort((a, b) => b.length - a.length);
  }
  avg(ids) { const s = [0, 0, 0]; ids.forEach(i => this.rgb[i].forEach((v, k) => s[k] += v / ids.length)); return s; }
  colourName(ids) {
    const [r, g, b] = this.avg(ids).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2, s = d / (1 - Math.abs(2 * l - 1) + 1e-6);
    let h = d ? (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0;
    if (l < .15) return 'Darks'; if (s < .075) return l > .6 ? 'Lights' : 'Greys';
    const n = h < 18 || h > 340 ? (l < .4 ? 'Browns' : 'Reds') : h < 42 ? (l < .42 ? 'Browns' : s > .55 ? 'Oranges' : 'Tans') : h < 68 ? (l > .72 ? 'Creams' : l < .35 ? 'Olives' : 'Golds') : h < 165 ? 'Greens' : h < 200 ? 'Teals' : h < 255 ? 'Blues' : h < 300 ? 'Purples' : 'Pinks';
    return n;
  }
  swatches(k) { const L = this.drawers[k].list; if (!L.length) return []; const s = [...L].sort((a, b) => this.rgb[a][0] + this.rgb[a][1] + this.rgb[a][2] - this.rgb[b][0] - this.rgb[b][1] - this.rgb[b][2]), q = Math.ceil(s.length / 3); return [0, 1, 2].map(j => s.slice(j * q, j * q + q)).filter(a => a.length).map(a => 'rgb(' + this.avg(a).map(Math.round) + ')'); }

  // ---- pieces: where they are and how they move ---------------------------
  home(i, G = this.g[i]) { const p = this.cut.pieces[i], [x, y] = turn(p.x, p.y, G.r); return [x + G.x, y + G.y]; }
  solo(i, x, y, r = this.rt[i]) { const p = this.cut.pieces[i], [a, b] = turn(p.x, p.y, r), G = { x: x - a, y: y - b, r, locked: false, m: [i], z: 0, ord: this.ord++, spin: 0, px: 0, py: 0 }; this.groups.push(G); this.g[i] = G; return G; }
  target(i, o) {                                        // resting place, before springs are added
    const G = this.g[i];
    if (G) {
      let [x, y] = this.home(i), a = G.r * HALF, z = G.z;
      if (G.spin) { const c = Math.cos(G.spin), s = Math.sin(G.spin), dx = x - G.px, dy = y - G.py; x = G.px + c * dx - s * dy; y = G.py + s * dx + c * dy; a += G.spin; }
      if (this.hold?.G === G) { z = this.hold.z; if (G.m.length > 1) z += -(x - this.hold.wx) * Math.sin(this.hold.ty) + (y - this.hold.wy) * Math.sin(this.hold.tx); o[7] = 2; } else o[7] = 0;
      o[0] = x; o[1] = y; o[2] = z; o[3] = a; o[6] = 1;
    } else { const s = this.slot[i]; o[0] = s[0]; o[1] = s[1]; o[2] = this.sel.has(i) ? .35 : 0; o[3] = this.rt[i] * HALF; o[6] = 1; o[7] = this.o > .002 && this.shown(i) ? 1 : 3; }
    return o;
  }
  disp(i, o = [0, 0, 0, 0, 0, 0, 1, 0]) {
    this.target(i, o); const R = this.R; o[0] += R.x[i]; o[1] += R.y[i]; o[2] += R.z[i]; o[3] += R.a[i]; o[4] = R.tx[i]; o[5] = R.ty[i]; o[6] += R.s[i];
    if (this.hold?.G === this.g[i] && this.g[i]) { o[4] += this.hold.tx; o[5] += this.hold.ty; }
    return o;
  }
  where(i) {                                            // position on the screen, px per piece, angle
    const f = this.fly.get(i); if (f && f.now) return { ...f.now };
    const o = this.disp(i), T = this.T;
    if (o[7] === 1) return { x: T.x + o[0] * T.unit, y: T.y - o[1] * T.unit - this.scroll, s: T.unit * o[6], a: o[3] };
    if (o[7] === 3) { const t = this.ui.tabAt(this.dr[i]); return { x: t.x, y: t.y, s: 8, a: o[3] }; }
    const [x, y] = this.v.project(o[0], o[1], o[2]); return { x, y, s: this.v.c.ppu * o[6], a: o[3] };
  }
  snapDisp() { return Array.from({ length: this.n }, (_, i) => this.where(i)); }
  easeFrom(was, stagger) {
    const T = this.T, R = this.R; if (T.x == null) this.placeTray();
    for (let i = 0; i < this.n; i++) {
      const o = this.target(i, []), w = was[i]; if (!w) continue; let dx, dy, ds;
      if (o[7] === 3) continue;
      if (o[7] === 1) { dx = (w.x - T.x) / T.unit - o[0]; dy = -(w.y - T.y + this.scroll) / T.unit - o[1]; ds = w.s / T.unit - 1; } else { const p = this.v.ray(w.x, w.y, 0); dx = p[0] - o[0]; dy = p[1] - o[1]; ds = w.s / this.v.c.ppu - 1; }
      let da = (w.a - o[3]) % TAU; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
      if (Math.abs(dx) + Math.abs(dy) + Math.abs(da) + Math.abs(ds) < .01) continue;
      R.x[i] = dx; R.y[i] = dy; R.a[i] = da; R.s[i] = ds; R.vx[i] = R.vy[i] = R.va[i] = R.vs[i] = 0; R.wait[i] = stagger ? Math.random() * .16 : 0; this.active.add(i);
      if (this.reduced) R.x[i] = R.y[i] = R.a[i] = R.s[i] = 0;
    }
  }
  fromScreen(i, s, G, wait = 0) {                       // keep a piece where the eye last saw it while its home changes
    const o = this.target(i, []), p = this.v.ray(s.x, s.y, o[2]), R = this.R; let da = (s.a - o[3]) % TAU; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
    R.x[i] = p[0] - o[0]; R.y[i] = p[1] - o[1]; R.a[i] = da; R.s[i] = s.s / this.v.c.ppu - 1; R.vx[i] = R.vy[i] = R.va[i] = R.vs[i] = 0; R.wait[i] = wait; this.active.add(i);
  }
  stackAll() {                                          // let loose pieces lie on whatever is under them
    const { BW, BH, pieces } = this.cut, fw = this.v.fw, fh = this.v.fh, lk = this.groups.filter(G => G.locked).flatMap(G => G.m), L = this.groups.filter(G => !G.locked).sort((a, b) => a.ord - b.ord), seen = [];
    const over = new Uint8Array(this.n); lk.forEach(i => over[i] = 1);
    for (const G of L) {
      let z = 0; const pts = G.m.map(i => this.home(i));
      for (const [x, y] of pts) {
        const ax = Math.abs(x), ay = Math.abs(y), inX = ax < BW / 2 + fw + .45, inY = ay < BH / 2 + fw + .45;
        if (inX && inY && (ax > BW / 2 - .5 || ay > BH / 2 - .5)) z = Math.max(z, fh);
        const c = Math.floor((x + BW / 2) / this.cut.cw), r = Math.floor((y + BH / 2) / this.cut.ch);
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const C = c + a, Q = r + b; if (C < 0 || Q < 0 || C >= this.cut.cols || Q >= this.cut.rows) continue; const k = Q * this.cut.cols + C; if (over[k] && Math.abs(pieces[k].x - x) < 1 && Math.abs(pieces[k].y - y) < 1) z = Math.max(z, THICK); }
        for (const s of seen) if (Math.abs(s[0] - x) < .95 && Math.abs(s[1] - y) < .95) z = Math.max(z, s[2] + THICK);
      }
      z = Math.min(z, 1.4); G.z = z; pts.forEach(p => seen.push([p[0], p[1], z]));
    }
  }

  // ---- picking up and putting down ----------------------------------------
  hit(sx, sy) {
    const [x, y] = this.v.ray(sx, sy, THICK), L = this.groups.filter(G => !G.locked).sort((a, b) => b.ord - a.ord), near = Math.min(.5, 20 / this.v.c.ppu); let best = null, bd = 9;
    for (const G of L) for (const i of G.m) {
      const [px, py] = this.home(i), dx = x - px, dy = y - py; if (Math.abs(dx) > 1.6 || Math.abs(dy) > 1.6) continue;
      const [lx, ly] = turn(dx, dy, (4 - G.r) % 4); if (inside(this.cut.pieces[i].out, lx, ly)) return { G, i };
      const d = Math.max(Math.abs(dx), Math.abs(dy)) - .5; if (d < near && d < bd) { bd = d; best = { G, i }; }
    }
    return best;
  }
  trayHit(sx, sy) { const T = this.T, x = (sx - T.x) / T.unit, y = -(sy - T.y + this.scroll) / T.unit; let b = null, bd = .78; for (let i = 0; i < this.n; i++) if (this.dr[i] >= 0 && this.shown(i)) { const s = this.slot[i], d = Math.max(Math.abs(s[0] - x), Math.abs(s[1] - y)); if (d < bd) { bd = d; b = i; } } return b; }
  overTray(x, y) { const T = this.T; return this.o > .5 && y > T.y && x > T.x && x < T.x + T.w; }

  grab(G, i, p) {
    const lift = this.liftZ(G), s = this.where(i); let [ax, ay] = [0, 0];
    if (p.fromTray == null) { const w = this.v.ray(p.x, p.y, G.z + THICK); ax = w[0] - G.x; ay = w[1] - G.y; } else { const h = turn(this.cut.pieces[i].x, this.cut.pieces[i].y, G.r); ax = h[0]; ay = h[1]; }
    const before = G.m.length < 60 ? G.m.map(j => [j, this.where(j)]) : [];
    this.ui.busy(true); this.hold = { G, i, ax, ay, raise: 0, z: lift, tx: 0, ty: 0, vx: 0, vy: 0, wx: 0, wy: 0, p, near: false, lx: p.x, ly: p.y, from: p.fromTray };
    G.ord = this.ord++; this.v.holding = true; this.follow(0); if (p.fromTray != null) this.fromScreen(i, s, G); else for (const [j, w] of before) this.fromScreen(j, w, G);
    sound.pick(); buzz(6); if (this.hinted >= 0 && i !== this.hinted) this.clearHint();
  }
  liftZ(G) { return G.m.length > 6 ? .38 : .6; }
  follow(dt) {
    const h = this.hold, c = this.v.c, px = c.ppu, G = h.G, big = G.m.length > 4;
    const want = h.p.touch ? (big ? 10 : clamp(30 + px * .32, 34, 62)) : 0; h.raise += (want - h.raise) * (1 - Math.exp(-dt * 16));
    const sy = h.p.y - h.raise, W = this.v.ray(h.p.x, sy, h.z), k = dt ? 1 - Math.exp(-dt * 42) : 1, X = W[0] - h.ax, Y = W[1] - h.ay; G.x += (X - G.x) * k; G.y += (Y - G.y) * k; h.wx = G.x + h.ax; h.wy = G.y + h.ay;
    if (dt) { const f = 1 - Math.exp(-dt * 14), q = 1 / Math.sqrt(G.m.length); h.vx += ((h.p.x - h.lx) / dt - h.vx) * f; h.vy += ((h.p.y - h.ly) / dt - h.vy) * f; h.lx = h.p.x; h.ly = h.p.y; h.ty += (clamp(h.vx / 1500, -1, 1) * .5 * q - h.ty) * f; h.tx += (clamp(h.vy / 1500, -1, 1) * .5 * q - h.tx) * f; }
  }
  dropAt() { const h = this.hold, w = this.v.ray(h.p.x, h.p.y - h.raise, 0); return [w[0] - h.ax, w[1] - h.ay]; }
  release() {
    const h = this.hold; if (!h) return; const G = h.G, p = h.p, before = G.m.length <= 80 ? G.m.map(i => [i, this.where(i)]) : []; const tab = this.ui.tabHit(p.x, p.y), [dx, dy] = this.dropAt();
    this.hold = null; this.ui.busy(false); this.v.holding = this.fly.size > 0; this.ui.hot(-1); G.m.forEach(i => this.glow[i] = 0);
    const k = tab === 9 ? this.autoDrawer(h.i) : tab >= 0 ? tab : this.overTray(p.x, p.y) ? (this.open === 'all' ? clamp(this.sec.findIndex((s, q) => p.y - this.T.y + this.scroll < (this.sec[q + 1] ?? 1e9)), 0, ND - 1) : this.open) : -1;
    if (k !== -1 && G.m.length === 1) { this.file(G, k, 0, before[0][1]); this.layout(); this.stackAll(); sound.drop(); this.streak = 0; return this.changed(); }
    if (k !== -1) this.ui.toast('Joined pieces stay on the table.');
    const { BW, BH } = this.cut, lim = 3 + Math.max(BW, BH) * .75; G.x = dx; G.y = dy; const [hx, hy] = this.home(h.i); G.x += clamp(hx, -BW / 2 - lim, BW / 2 + lim) - hx; G.y += clamp(hy, -BH / 2 - lim, BH / 2 + lim) - hy;
    const R = this.R; for (const i of G.m) { R.tx[i] = h.tx; R.ty[i] = h.ty; this.active.add(i); }
    const got = this.trySnap(G, before);
    if (!got) { this.stackAll(); for (const [i, w] of before) { this.fromScreen(i, w, G); R.z[i] = h.z - G.z; R.vz[i] = -3; } sound.drop(); this.streak = 0; }
    if (h.from != null && this.open === -1 && !this.done && !this.reopen) this.ui.shutNote();      // the drawer stays shut after a piece, unless you ask for it back
    if (this.reopen && typeof h.from === 'number' && this.small && this.open === -1 && !this.done && this.drawers[h.from].list.length) { const [sx] = this.v.project(...this.home(h.i), 0), T = this.T; if (got || (this.left ? sx > T.tw + T.w + 10 : sx < this.v.w - T.tw - T.w - 10)) { const k = h.from; this.later(got ? .95 : .3, () => { if (this.hold || this.done || this.open !== -1 || !this.drawers[k].list.length || this.ptr.size) return; this.open = this.lastOpen = k; this.layout(); this.oT = 1; this.ui.tabs(this); }); } }
    this.changed();
  }
  reach() { return clamp(34 / this.v.c.ppu, .28, .44) * this.lv.reach; }
  fitFor(G, x = G.x, y = G.y) {                         // what would this group click into here?
    const t = this.reach();
    if (G.r === 0 && Math.hypot(x, y) < t && this.canLock(G)) return { board: true };
    let best = null, bd = t;
    for (const i of G.m) for (const j of this.cut.pieces[i].nb) { const H = this.g[j]; if (!H || H === G || H.locked || H.r !== G.r) continue; const d = Math.hypot(H.x - x, H.y - y); if (d < bd) { bd = d; best = H; } }
    return best && { H: best };
  }
  canLock(G) { return this.save.level !== 'expert' || G.m.some(i => this.cut.pieces[i].flat || this.cut.pieces[i].nb.some(j => this.g[j]?.locked)); }
  trySnap(G, before) {
    let hit = false, all = [...G.m], seam = null;
    for (let k = 0; k < 12; k++) {
      const f = this.fitFor(G); if (!f) break;
      if (!before.length && !hit) before = G.m.slice(0, 80).map(i => [i, this.where(i)]);
      hit = true;
      if (f.board) { G.x = G.y = 0; G.locked = true; break; }
      const H = f.H; G.x = H.x; G.y = H.y; seam = H; G.m.push(...H.m); H.m.forEach(i => this.g[i] = G); this.groups.splice(this.groups.indexOf(H), 1);
    }
    if (!hit) return false;
    this.stackAll(); for (const [i, w] of before) this.fromScreen(i, w, G);
    this.click(all, G); return true;
  }
  click(ids, G) {                                       // the good bit
    const P = this.cut.pieces, R = this.R, c = ids.reduce((s, i) => { const h = this.home(i, G); return [s[0] + h[0] / ids.length, s[1] + h[1] / ids.length]; }, [0, 0]), many = ids.length;
    this.pay(ids, this.v.project(c[0], c[1], .3)); sound.snap(this.roll - 1); buzz([14, 18, 8]);
    for (const i of ids) { R.z[i] = Math.max(R.z[i], .55); R.vz[i] = -9; R.wob[i] = 1; const h = this.home(i, G); this.fx[i] = 0; this.fxW[i] = many > 1 ? Math.hypot(h[0] - c[0], h[1] - c[1]) * .05 : 0; this.active.add(i); }
    if (!this.reduced) {
      const o = [...ids].sort((a, b) => { const A = this.home(a, G), B = this.home(b, G); return Math.hypot(A[0] - c[0], A[1] - c[1]) - Math.hypot(B[0] - c[0], B[1] - c[1]); }).slice(0, 3);
      o.forEach((i, q) => { const h = this.home(i, G); this.later(.07 + q * .05, () => this.v.burst(h[0], h[1], G.z + THICK, 1, many > 1 ? 12 : 26)); });
      const set = new Set(ids); for (const j of G.m) if (!set.has(j)) { const h = this.home(j, G); let d = 9; for (const i of ids) { const q = P[i], w = Math.hypot(q.x - P[j].x, q.y - P[j].y); if (w < d) d = w; } if (d < 3.6) this.kicks.push([.06 + d * .055, j, 1.9 / (d * d * .7 + .3)]); }
      if (G.locked) for (const H of this.groups) if (H !== G && H.locked) for (const j of H.m) { let d = 9; for (const i of ids) { const w = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y); if (w < d) d = w; } if (d < 3.6) this.kicks.push([.06 + d * .055, j, 1.9 / (d * d * .7 + .3)]); }
    }
    if (G.locked) { const B = this.groups.find(H => H !== G && H.locked); if (B) { B.m.push(...G.m); G.m.forEach(i => this.g[i] = B); this.groups.splice(this.groups.indexOf(G), 1); } }
    if (ids.includes(this.hinted)) this.clearHint();
    this.ui.tip('snap'); this.milestones(); if (this.placed() === this.n) this.finish();
  }
  hover(i) { if (i === this.hov) return; if (this.hov != null && this.glow[this.hov] === .42) this.glow[this.hov] = 0; this.hov = i; if (i != null && !this.glow[i]) { this.glow[i] = .42; if (!this.reduced) { this.R.vz[i] = 1.7; this.active.add(i); } } this.v.dirty = true; }
  later(t, f) { (this.q ||= []).push([t, f]); }
  rotate(G, i, x, y) {
    if (!this.lv.rot) { this.R.vz[i] = 2.2; this.R.wob[i] = 1; this.active.add(i); return; }
    if (this.hold?.G === G) { [this.hold.ax, this.hold.ay] = turn(this.hold.ax, this.hold.ay, 3); const [a, b] = [G.x, G.y]; G.r = (G.r + 3) % 4; G.x = this.hold.wx - this.hold.ax; G.y = this.hold.wy - this.hold.ay; G.spin += HALF; G.px = this.hold.wx; G.py = this.hold.wy; sound.turn(); buzz(5); return; }
    this.mark(); const [hx, hy] = this.home(i); const [dx, dy] = turn(G.x - hx, G.y - hy, 3); G.r = (G.r + 3) % 4; G.x = hx + dx; G.y = hy + dy; G.px = hx; G.py = hy; G.spin += HALF; G.ord = this.ord++; sound.turn(); buzz(5); this.ui.tip('turn');
    this.stackAll(); this.later(.17, () => { if (this.g[i] === G && !this.hold && G.spin < .4 && this.trySnap(G, [])) this.changed(); }); this.changed();
  }
  rotTray(i) { if (!this.lv.rot) { this.R.vz[i] = 2; this.active.add(i); return; } this.rt[i] = (this.rt[i] + 3) % 4; this.R.a[i] += HALF; this.R.vz[i] = 2.4; this.active.add(i); sound.turn(); this.ui.tip('turn'); this.changed(); }
  pull(i, p) {                                          // drag a piece out of a drawer
    this.mark(); const s = this.where(i), k = this.dr[i]; p.fromTray = this.open; const L = this.drawers[k].list; const r = this.rt[i];
    const was = this.snapDisp(); L.splice(L.indexOf(i), 1); this.dr[i] = -1; this.sel.clear(); this.glowSel();
    const w = this.v.ray(p.x, p.y, 0), G = this.solo(i, w[0], w[1], r); const all = this.open === 'all'; this.layout(); was[i] = null; this.easeFrom(was);
    this.grab(G, i, p); this.fromScreen(i, s, G); this.ui.tip('pull'); this.ui.tabs(this); if (all && !this.wide) { this.shut(true); }
  }
  glowSel() { for (let i = 0; i < this.n; i++) if (this.glow[i] !== 2) this.glow[i] = this.sel.has(i) ? .75 : 0; this.ui.sel(this.sel.size); this.v.dirty = true; }

  // ---- hints --------------------------------------------------------------
  hint() {
    if (this.done || this.hold || this.save.secret) return; const S = this.save; if (S.hl <= 0) return this.ui.toast('Out of hints. Finish a part to earn one, or wait a little for a free one.'); S.hl--; this.clearHint(); const P = this.cut.pieces, open = [...Array(this.n).keys()].filter(i => !this.g[i]?.locked);
    const score = i => { const G = this.g[i], nb = P[i].nb.filter(j => this.g[j]?.locked).length; return nb * 3 + (P[i].flat === 2 ? 4 : P[i].flat) + (G ? 3 : this.shown(i) && this.open !== -1 ? 2 : 0) + Math.random() * .5; };
    const i = open.sort((a, b) => score(b) - score(a))[0]; if (i == null) return; const G = this.g[i];
    if (!G) { const k = this.dr[i]; if (this.open !== k && (this.open !== 'all' || !this.wide)) this.toggle(k); if (this.lv.rot) while (this.rt[i]) { this.rt[i] = (this.rt[i] + 3) % 4; this.R.a[i] += HALF; } const y = -this.slot[i][1] * this.T.unit; this.scroll = clamp(y - this.T.h * .4, 0, Math.max(0, this.T.full - this.T.h)); this.active.add(i); }
    { const p = [...S.paid]; p[i] = '1'; S.paid = p.join(''); } this.hinted = i; this.glow[i] = 2; if (!G || G.m.length === 1 || !G.locked) this.v.hint(i); this.hT = 12; this.save.hints = (this.save.hints || 0) + 1; sound.tick(); this.v.dirty = true; this.ui.hints(S.hl); this.changed();
  }
  clearHint() { if (this.hinted < 0) return; this.glow[this.hinted] = 0; this.hinted = -1; this.v.hint(null); }

  // ---- the finish ---------------------------------------------------------
  showGoal() { const { BW, BH } = this.cut, fw = this.v.fw, W = this.v.w, H = this.v.H, sm = this.small && !this.land, bot = sm ? (this.winH || 330) + 14 : this.land ? 12 : 40, tp = this.land ? 12 : 74, side = sm ? 0 : this.land ? 310 : 360, ppu = Math.min((W - side - 26) / (BW + 2 * fw), (H - bot - tp) / (BH + 2 * fw)) * (this.land ? .9 : .96); return { x: 0, y: 0, ppu, pitch: .2, yaw: 0, ox: (this.left && !sm ? 1 : -1) * side / 2, oy: (tp - bot) / 2 }; }
  payFinish() { const s = this.save; if (!s.again) this.add('Finish', finishBonus(this.n)); if (this.ui.firstSize(s)) this.add('First ' + this.n, stepBonus(this.n)); if (s.day) this.add('Daily', DAILY); s.done = Date.now(); this.persist(); this.ui.keep(s); }
  finish(again) {
    this.v.gild(this.save.secret ? 'expert' : this.save.level); this.done = true; this.look = { t: 0, yaw: 0, pitch: 0, on: false, user: 0 }; this.clearHint(); this.sel.clear(); this.open = -1; this.oT = 0; this.ui.tabs(this); this.ui.finishing();
    if (!again && this.save.secret) { this.save.done = Date.now(); this.persist(); } else if (!again) this.payFinish();
    const P = this.cut.pieces, far = Math.hypot(this.cut.BW, this.cut.BH), sx = -this.cut.BW / 2, sy = this.cut.BH / 2;
    this.later(again ? .1 : .75, () => { sound.win(); if (!this.reduced) P.forEach((p, i) => { const d = Math.hypot(p.x - sx, p.y - sy) / far; this.kicks.push([d * 1.0, i, 3.1]); this.fx[i] = 0; this.fxW[i] = d * 1.0; }); });
    this.later(again ? .5 : 1.5, () => { this.look.on = true; this.goal = this.showGoal(); });
    this.later(again ? .7 : 2.5, () => this.ui.win(this, again));
  }

  // ---- every frame --------------------------------------------------------
  frame(ts) {
    const dt = clamp((ts - this.last) / 1000, .001, .04); const real = ts - this.last; this.last = ts; if (!this.running || !this.cut || document.hidden) return;
    if (!this.done) this.elapsed += Math.min(real / 1000, 1);
    if (!this.done && this.save.hl <= 0) { this.hc = (this.hc || 0) + Math.min(real / 1000, 1); if (this.hc > HINT_REFILL) { this.hc = 0; this.save.hl = 1; this.ui.hints(1); } }
    let on = this.v.dirty; const v = this.v, R = this.R;
    if (this.q?.length) { on = true; const L = this.q; this.q = []; for (const e of L) { e[0] -= dt; if (e[0] <= 0) e[1](); else this.q.push(e); } }
    if (this.o !== this.oT) { this.o += (this.oT - this.o) * (1 - Math.exp(-dt * (this.reduced ? 60 : 15))); if (Math.abs(this.o - this.oT) < .003) this.o = this.oT; on = true; }
    if (this.sv && !this.scr) { this.scroll += this.sv * dt; this.sv *= Math.exp(-dt * 3.6); const M = Math.max(0, this.T.full - this.T.h); if (this.scroll < 0 || this.scroll > M) { this.scroll = clamp(this.scroll, 0, M); this.sv = 0; } if (Math.abs(this.sv) < 6) this.sv = 0; on = true; }
    if (this.pv && !this.ptr.size) { this.coast(dt); on = true; }
    if (this.goal) { const c = v.c, k = 1 - Math.exp(-dt * (this.done ? 2.6 : 9)); let e = 0; for (const n of ['x', 'y', 'z', 'pitch', 'yaw', 'ox', 'oy']) { if (this.goal[n] == null || this.done && (n === 'pitch' || n === 'yaw')) continue; const d = this.goal[n] - c[n]; c[n] += d * k; e += Math.abs(d) * (n[0] === 'o' ? .01 : 1); } const l = Math.log(this.goal.ppu / c.ppu); c.ppu *= Math.exp(l * k); e += Math.abs(l); if (e < .002) { if (!this.done) Object.assign(c, this.goal); this.goal = null; } v.aim(); on = true; }
    if (this.hold) { this.edgePan(dt); this.follow(dt); on = true; this.sense(dt); }
    if (this.look?.on) { this.lookStep(dt); on = true; }
    for (const G of this.groups) if (G.spin) { G.spin *= Math.exp(-dt * 17); if (G.spin < .004) G.spin = 0; on = true; }
    if (this.kicks.length) { on = true; this.kicks = this.kicks.filter(k => { k[0] -= dt; if (k[0] > 0) return true; R.vz[k[1]] += k[2]; R.wob[k[1]] = 1; this.active.add(k[1]); return false; }); }
    if (this.active.size) {
      on = true; const w = 15, e = Math.exp(-w * dt), sp = (a, b, i) => { const t = (b[i] + w * a[i]) * dt; a[i] = (a[i] + t) * e; b[i] = (b[i] - w * t) * e; };
      for (const i of this.active) {
        if (R.wait[i] > 0) { R.wait[i] -= dt; continue; }
        sp(R.x, R.vx, i); sp(R.y, R.vy, i); sp(R.a, R.va, i); sp(R.s, R.vs, i); const f = Math.exp(-dt * 13); R.tx[i] *= f; R.ty[i] *= f;
        const zeta = R.wob[i] ? .42 : .9, W = R.wob[i] ? 26 : 20; for (let q = 0; q < 2; q++) { R.vz[i] += (-W * W * R.z[i] - 2 * zeta * W * R.vz[i]) * dt / 2; R.z[i] += R.vz[i] * dt / 2; if (R.z[i] < -.012) { R.z[i] = -.012; R.vz[i] *= -.32; } }
        if (Math.abs(R.x[i]) + Math.abs(R.y[i]) + Math.abs(R.a[i]) + Math.abs(R.s[i]) + Math.abs(R.z[i]) + Math.abs(R.tx[i]) + Math.abs(R.ty[i]) < .004 && Math.abs(R.vz[i]) + Math.abs(R.vx[i]) + Math.abs(R.vy[i]) < .05) { for (const k of ['x', 'y', 'z', 'a', 's', 'tx', 'ty', 'vx', 'vy', 'vz', 'va', 'vs', 'wob']) R[k][i] = 0; this.active.delete(i); }
      }
    }
    for (let i = 0; i < this.n; i++) if (this.fx[i] >= 0) { on = true; if (this.fxW[i] > 0) { this.fxW[i] -= dt; continue; } this.fx[i] += dt / 1.05; if (this.fx[i] >= 1) this.fx[i] = -1; }
    if (this.hinted >= 0) { on = true; this.hT -= dt; if (this.hT < 0) this.clearHint(); }
    if (v.stepFx(dt)) on = true;
    if (this.fly.size) { on = true; this.stepFly(dt); }
    if (!on) { this.slow = 0; return; }
    this.adapt(real); this.placeTray(); this.compose(ts); v.draw();
  }
  coast(dt) { this.v.c.x -= this.pv[0] * dt / this.v.c.ppu; this.v.c.y += this.pv[1] * dt / this.v.c.ppu; const f = Math.exp(-dt * 5); this.pv[0] *= f; this.pv[1] *= f; if (Math.hypot(...this.pv) < 8) this.pv = null; this.bound(); this.v.aim();  }
  lookStep(dt) {
    const v = this.v;
      const L = this.look; L.t += dt; L.user = Math.max(0, L.user - dt); if (!this.ptr.size && L.user <= 0) { const s = this.reduced ? 0 : 1; L.wy = Math.sin(L.t * .55) * .34 * s; L.wp = .2 + Math.sin(L.t * .41 + .6) * .16 * s; }
      const k = 1 - Math.exp(-dt * (this.ptr.size ? 16 : 1.9)); v.c.yaw += (L.wy - v.c.yaw) * k; v.c.pitch += (L.wp - v.c.pitch) * k;
      if (this.save.secret && !this.goal) { const f = clamp((Math.abs(v.c.yaw) - .85) / .45, 0, 1), e = f * f * (3 - 2 * f), G = this.showGoal(), { BW, BH } = this.cut; v.c.x = -.035 * BW * e; v.c.y = -.375 * BH * e; v.c.ppu = G.ppu * (1 + 3 * e); } const U = v.U.uPar; if (!this.save.secret) U.value += (1 - U.value) * (1 - Math.exp(-dt * 1.3)); v.aim();
  }
  panMove(p, x, y) { const a = this.v.ray(p.px, p.py, 0), b = this.v.ray(x, y, 0); this.v.c.x += a[0] - b[0]; this.v.c.y += a[1] - b[1]; this.bound(); this.v.aim(); }
  adapt(ms) {                                           // if the phone can't keep up, draw a little less finely
    if (ms > 200) return; this.ms = (this.ms || 16) * .94 + ms * .06; this.fc = (this.fc || 0) + 1;
    if (this.fc > 70 && this.ms > 27 && this.v.dpr > 1.3 && !this.noAdapt) { this.v.dpr = Math.max(1.3, this.v.dpr * .8); this.v.size(this.v.w, this.v.H); this.fc = 0; this.ms = 16; }
  }
  stepFly(dt) {
    for (const [i, f] of this.fly) {
      f.t += dt; const u = clamp(f.t / .3, 0, 1), e = u < 0 ? 0 : 1 - (1 - u) ** 3, T = this.T, vis = this.o > .5 && this.shown(i); let to;
      if (vis) { const s = this.slot[i]; to = { x: T.x + s[0] * T.unit, y: clamp(T.y - s[1] * T.unit - this.scroll, T.y, T.y + T.h), s: T.unit }; } else { const t = this.ui.tabAt(f.k); to = { x: t.x, y: t.y, s: 12 }; }
      f.now = { x: f.from.x + (to.x - f.from.x) * e, y: f.from.y + (to.y - f.from.y) * e - Math.sin(e * Math.PI) * 18, s: f.from.s + (to.s - f.from.s) * e, a: f.from.a + (f.ang - f.from.a) * e };
      if (u >= 1) { this.fly.delete(i); this.R.x[i] = this.R.y[i] = this.R.z[i] = this.R.a[i] = this.R.s[i] = this.R.tx[i] = this.R.ty[i] = 0; this.ui.bump(f.k); }
    }
    this.v.holding = !!this.hold || this.fly.size > 0;
  }
  compose(ts) {
    const D = this.v.data, o = [0, 0, 0, 0, 0, 0, 1, 0], pulse = .55 + .45 * Math.sin(ts / 170);
    for (let i = 0; i < this.n; i++) {
      const q = i * 12, f = this.fly.get(i);
      if (f?.now) { const p = this.v.ray(f.now.x, f.now.y, .6); D[q] = p[0]; D[q + 1] = p[1]; D[q + 2] = .6; D[q + 3] = f.now.a; D[q + 4] = D[q + 5] = 0; D[q + 6] = f.now.s / this.v.c.ppu; D[q + 7] = 2; }
      else { this.disp(i, o); D[q] = o[0]; D[q + 1] = o[1]; D[q + 2] = o[2]; D[q + 3] = o[3]; D[q + 4] = o[4]; D[q + 5] = o[5]; D[q + 6] = o[6]; D[q + 7] = o[7]; }
      D[q + 8] = this.fxW[i] > 0 ? -1 : this.fx[i]; D[q + 9] = this.glow[i] === 2 ? pulse : this.glow[i]; D[q + 10] = D[q + 11] = 0;
    }
    if (this.hold) { const [x, y] = this.dropAt(), G = this.hold.G; for (const i of G.m) { D[i * 12 + 10] = x - G.x; D[i * 12 + 11] = y - G.y; } }
  }
  sense(dt) {
    const h = this.hold; this.ui.hot(h.G.m.length === 1 ? this.ui.tabHit(h.p.x, h.p.y) : -1);
    if (h.from != null && this.tucks && this.open !== -1 && (!this.overTray(h.p.x, h.p.y) || Math.hypot(h.p.x - h.p.x0, h.p.y - h.p.y0) > 40)) { this.open = -1; this.oT = 0; this.ui.tabs(this); }
    h.st = (h.st || 0) + dt; if (h.st < .05) return; h.st = 0; if (!this.help) return;
    const [x, y] = this.dropAt(), n = !!this.fitFor(h.G, x, y); if (n !== h.near) { h.near = n; h.G.m.forEach(i => this.glow[i] = n ? .9 : 0); if (n) { buzz(4); sound.tick(); } }
  }
  edgePan(dt) {
    const h = this.hold, W = this.v.w, H = this.v.H, E = 34, tw = this.tabsW(), L = this.left ? tw : 0, Rr = this.left ? 0 : tw, x = h.p.x, y = h.p.y, top = this.ui.top(); if (this.v.c.ppu < this.fitP * 1.12) return; if (this.overTray(x, y)) return;
    let dx = 0, dy = 0; if (x > L && x < L + E) dx = -1; if (x < W - Rr && x > W - Rr - E) dx = 1; if (y < top + E + 12) dy = 1; if (y > H - E) dy = -1; if (!dx && !dy) { h.ep = 0; return; }
    h.ep = Math.min(1, (h.ep || 0) + dt * 2); const s = 380 * h.ep * dt / this.v.c.ppu; this.v.c.x += dx * s; this.v.c.y += dy * s; this.bound(); this.v.aim(); this.free = true;
  }
  bound() { const c = this.v.c, { BW, BH } = this.cut, m = 1.5 + Math.max(BW, BH) * .25; c.x = clamp(c.x, -BW / 2 - m, BW / 2 + m); c.y = clamp(c.y, -BH / 2 - m, BH / 2 + m); }

  // ---- touch, mouse, wheel, keys ------------------------------------------
  input() {
    const el = this.el, xy = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      if (!this.running) return; sound.wake(); const [x, y] = xy(e); try { el.setPointerCapture(e.pointerId); } catch { }
      const p = { id: e.pointerId, x, y, x0: x, y0: y, px: x, py: y, t0: performance.now(), touch: e.pointerType !== 'mouse', btn: e.button, vx: 0, vy: 0 };
      this.pv = null; this.sv = 0;
      if (this.hold && this.ptr.size) { this.rotate(this.hold.G, this.hold.i); p.mode = 'twist'; this.ptr.set(p.id, p); return; }
      this.ptr.set(p.id, p); this.ui.poke();
      if (this.done) { p.mode = 'look'; return; }
      if (this.overTray(x, y)) { p.mode = 'tray'; p.i = this.trayHit(x, y); p.s0 = this.scroll; this.scr = true; if (p.btn === 2) { if (p.i != null) this.rotTray(p.i); p.mode = 'none'; return; } if (p.i != null && p.touch) p.lt = setTimeout(() => { if (p.mode === 'tray') { p.mode = 'drag'; this.scr = false; this.pull(p.i, p); } }, 260); return; }
      const pans = [...this.ptr.values()].filter(q => q.mode === 'pan' || q.mode === 'piece'); if (pans.length) { pans.forEach(q => { q.mode = 'pinch'; clearTimeout(q.lt); }); p.mode = 'pinch'; this.goal = null; return; }
      const h = this.hit(x, y); if (h) { if (p.btn === 2) { this.rotate(h.G, h.i); p.mode = 'none'; return; } p.mode = 'piece'; p.h = h; p.lt = setTimeout(() => { if (p.mode === 'piece') this.begin(p); }, 200); } else { p.mode = 'pan'; }
    });
    const move = e => {
      const p = this.ptr.get(e.pointerId); if (!p) return; const [x, y] = xy(e); const now = performance.now(), dt = Math.max(1, now - (p.tm || p.t0)); p.vx = p.vx * .6 + (x - p.x) / dt * 400; p.vy = p.vy * .6 + (y - p.y) / dt * 400; p.tm = now; p.px = p.x; p.py = p.y; p.x = x; p.y = y; const mx = x - p.x0, my = y - p.y0, far = Math.hypot(mx, my), th = p.touch ? 7 : 4;
      if (p.mode === 'piece') { if (far > th) this.begin(p); }
      else if (p.mode === 'pan') { if (far > th || p.go) { p.go = true; this.goal = null; this.free = true; this.panMove(p, x, y); this.v.dirty = true; } }
      else if (p.mode === 'pinch') this.pinch();
      else if (p.mode === 'tray') { if (far > th) { clearTimeout(p.lt); if (p.i != null && (!p.touch || Math.abs(mx) > Math.abs(my) * .5)) { p.mode = 'drag'; this.scr = false; this.pull(p.i, p); } else p.mode = 'scroll'; } }
      else if (p.mode === 'look') { const L = this.look; if (L?.on) { const S = this.save.secret, a = S ? 1.44 : .75; L.wy = clamp(L.wy - (x - p.px) * .0056, -a, a); L.wp = clamp(L.wp - (y - p.py) * -.0052, S ? -.55 : -.35, .85); L.user = S ? 14 : 3; } }
      if (p.mode === 'scroll' && p.i != null && (this.left ? x > this.T.x + this.T.w + 6 : x < this.T.x - 6)) { p.mode = 'drag'; this.scr = false; this.pull(p.i, p); }
      if (p.mode === 'scroll') { const M = Math.max(0, this.T.full - this.T.h); this.scroll = clamp(p.s0 - (y - p.y0), 0, M); this.v.dirty = true; }
    };
    el.addEventListener('pointermove', move);
    const up = e => {
      const p = this.ptr.get(e.pointerId); if (!p) return; this.ptr.delete(p.id); clearTimeout(p.lt); const quick = performance.now() - p.t0 < 420, still = Math.hypot(p.x - p.x0, p.y - p.y0) < 9; if (performance.now() - (p.tm || 0) > 80) p.vx = p.vy = 0;
      if (p.mode === 'drag') this.release();
      else if (p.mode === 'piece' && still) this.rotate(p.h.G, p.h.i);
      else if (p.mode === 'tray') { if (still && quick && p.i != null) { if (this.open === 'all' && (p.touch || e.shiftKey || e.ctrlKey || e.metaKey || this.sel.size)) { this.sel.has(p.i) ? this.sel.delete(p.i) : this.sel.add(p.i); sound.tick(); this.R.vz[p.i] = 1.5; this.active.add(p.i); this.glowSel(); this.ui.tip('pick'); } else this.rotTray(p.i); } }
      else if (p.mode === 'scroll') this.sv = clamp(-p.vy * 2.4, -4000, 4000);
      else if (p.mode === 'pan') { if (p.go) this.pv = [p.vx * 1.6, p.vy * 1.6]; else if (quick && still) this.tapTable(p); }
      else if (p.mode === 'pinch') { for (const q of this.ptr.values()) if (q.mode === 'pinch') { q.mode = 'pan'; q.go = true; } this.pz = null; }
      if (![...this.ptr.values()].some(q => q.mode === 'scroll' || q.mode === 'tray')) this.scr = false;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => {
      if (!this.running || this.done) return; e.preventDefault(); const [x, y] = xy(e); if (this.overTray(x, y)) { this.scroll = clamp(this.scroll + e.deltaY, 0, Math.max(0, this.T.full - this.T.h)); this.v.dirty = true; return; }
      this.zoomAt(x, y, Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .01 : .0022)));
    }, { passive: false });
  }
  begin(p) { clearTimeout(p.lt); if (this.hold) return; p.mode = 'drag'; this.mark(); const { G, i } = p.h, x = p.x, y = p.y; p.x = p.x0; p.y = p.y0; this.grab(G, i, p); p.x = x; p.y = y; }
  tapTable(p) { const n = performance.now(); if (n - (this.lastTap || 0) < 330) { this.lastTap = 0; const c = this.v.c; if (c.ppu > this.fitP * 1.3) this.fit(); else { const w = this.v.ray(p.x, p.y, 0), z = Math.min(this.maxP(), this.fitP * 2.3); this.goal = { x: w[0] - (p.x - this.v.w / 2 - c.ox) / z, y: w[1] + (p.y - this.v.H / 2 - c.oy) / z, ppu: z, pitch: .13, yaw: 0 }; this.free = true; } } else this.lastTap = n; }
  maxP() { return Math.max(this.fitP * 1.6, this.small ? 130 : 190); }
  zoomAt(x, y, k) { const c = this.v.c, a = this.v.ray(x, y, 0); this.goal = null; c.ppu = clamp(c.ppu * k, this.fitP * .5, this.maxP()); this.v.aim(); const b = this.v.ray(x, y, 0); c.x += a[0] - b[0]; c.y += a[1] - b[1]; this.bound(); this.v.aim(); this.free = true; this.v.dirty = true; }
  pinch() {
    const [a, b] = [...this.ptr.values()].filter(q => q.mode === 'pinch'); if (!b) return; const d = Math.hypot(a.x - b.x, a.y - b.y), m = [(a.x + b.x) / 2, (a.y + b.y) / 2], z = this.pz; this.pz = { d, m }; if (!z) return;
    const c = this.v.c, w = this.v.ray(z.m[0], z.m[1], 0); c.ppu = clamp(c.ppu * d / z.d, this.fitP * .5, this.maxP()); this.v.aim(); const q = this.v.ray(m[0], m[1], 0); c.x += w[0] - q[0]; c.y += w[1] - q[1]; this.bound(); this.v.aim(); this.free = true; this.v.dirty = true; this.ui.tip('zoom');
  }
}
