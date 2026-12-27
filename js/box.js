// Puzzle boxes on the table: how one is drawn, held, tipped, shaken, knocked on and opened.
// What can move and why is in works.js; what a box is made of is in carve.js; each box has its own file in boxes/.
import * as THREE from 'three';
import { View } from './view.js';
import { Works, DIRS, nearestDir } from './works.js';
import { Workshop } from './carve.js';
import { sound } from './sound.js';
import { buzz, clamp } from './game.js';
import { boxPay, HINTS, HINT_REFILL } from './points.js';

const FOV = 24, PITCH = .46, TAU = Math.PI * 2, V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), Q = () => new THREE.Quaternion(), GOLD = 0xffc25e;
const about = (x, y, z, a) => Q().setFromAxisAngle(V(x, y, z), a);

export class BoxView {
  constructor(canvas, base, tex) {                      // base: the jigsaw's view, which already has the light, the room and the felt
    this.canvas = canvas; this.r = base.r; this.dpr = base.dpr; this.tex = tex; this.felt = base.felt; this.cam = new THREE.PerspectiveCamera(FOV, 1, .5, 200); this.scene = new THREE.Scene(); this.scene.environment = base.scene.environment; this.scene.fog = new THREE.Fog(0x2a1420, 30, 80);
    this.light = View.prototype.addLight.call(this, this.scene, 2048); this.light.shadow.bias = -.0007; this.light.shadow.normalBias = .03;
    this.table = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), View.prototype.feltMat.call(this, .13)); this.table.rotation.x = -Math.PI / 2; this.table.receiveShadow = true; this.scene.add(this.table);
    this.hand = new THREE.Group(); this.scene.add(this.hand); this.root = new THREE.Group(); this.hand.add(this.root); this.rayer = new THREE.Raycaster(); this.zoom = 1; this.ox = this.oy = 0; this.ray0 = V();
    const glow = 'varying vec3 n; varying vec3 e; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; e=-p.xyz; gl_Position=projectionMatrix*p; }';
    this.glowM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uA: { value: 0 } }, vertexShader: glow, fragmentShader: 'varying vec3 n; varying vec3 e; uniform float uA; void main(){ float f=1.-abs(dot(normalize(n),normalize(e))); gl_FragColor=vec4(vec3(1.,.68,.25)*uA*(.26+1.1*f*f),1.); }' });
    const ar = new THREE.Shape([[-.62, -.13], [.12, -.13], [.12, -.36], [.62, 0], [.12, .36], [.12, .13], [-.62, .13]].map(p => new THREE.Vector2(...p))); this.arrowM = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, depthTest: false, side: THREE.DoubleSide, fog: false });
    this.arrow = new THREE.Mesh(new THREE.ShapeGeometry(ar), this.arrowM); const arc = new THREE.Group(), c = new THREE.Mesh(new THREE.RingGeometry(.86, 1.1, 40, 1, .3, 3.9), this.arrowM), t = new THREE.Mesh(new THREE.CircleGeometry(.34, 3), this.arrowM); t.position.set(Math.cos(4.3) * .98, Math.sin(4.3) * .98, 0); t.rotation.z = 4.3 + Math.PI / 2; arc.add(c, t); this.arc = arc; for (const m of [this.arrow, c, t]) m.renderOrder = 9; this.arrow.visible = arc.visible = false; this.root.add(this.arrow, arc);
    this.ringM = new THREE.MeshBasicMaterial({ color: 0xfff0d8, transparent: true, side: THREE.DoubleSide, depthWrite: false }); this.ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40), this.ringM); this.ring.visible = false; this.root.add(this.ring);
    this.heart = new THREE.PointLight(0xffc27a, 0, 6, 1.5); this.root.add(this.heart); this.dn = 90; const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.dn * 3), 3)); sg.boundingSphere = new THREE.Sphere(V(), 1e4);
    this.sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 1 }, uA: { value: 0 } }, vertexShader: 'uniform float uPx; varying float k; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); k=fract(position.x*5.7+position.z*3.1); gl_Position=projectionMatrix*m; gl_PointSize=uPx*(.05+.08*k); }', fragmentShader: 'uniform float uA; varying float k; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(1.,.78,.42)*uA*(.5+k)*smoothstep(1.,.1,d),1.); }' })); this.sparks.visible = false; this.scene.add(this.sparks); this.dirty = true;
  }
  setMat(hex) { this.table.material.color.set(hex); this.dirty = true; }
  setBox(box) {
    this.clear(); this.box = box; const K = this.K = new Workshop(this.tex, this.r); this.P = {}; this.hits = []; this.size = box.fit || box.size; const own = (m, id) => { m.traverse(o => { if (o.isMesh) { o.userData.id = id; if (id === 'body' || !box.parts[id].loose && !box.parts[id].ball) this.hits.push(o); } }); return m; };
    this.root.add(own(box.body(K), 'body')); const ids = Object.keys(box.parts), make = id => {
      if (this.P[id]) return this.P[id]; const p = box.parts[id], out = new THREE.Group(), inn = new THREE.Group(); (p.on ? make(p.on).inn : this.root).add(out); out.add(inn); const q = this.P[id] = { p, out, inn, v: 0 }; if (p.turn && p.pivot) { q.at = V(...p.pivot); inn.position.copy(q.at).negate(); } const m = p.mesh?.(K); if (m) { inn.add(own(m, id)); q.m = m; } if (p.item && p.used) { q.u = own(p.used(K), id); q.u.visible = false; (p.fits ? make(p.fits).inn : this.root).add(q.u); }
      return q;
    }; ids.forEach(make); const R = Math.hypot(...box.size) / 2; this.R = R; this.heart.position.set(...(box.heart || [0, 0, 0])); this.heart.intensity = 0; this.sparks.visible = false; this.zoom = 1; this.ox = this.oy = 0; this.root.updateMatrixWorld(true);
    for (const id of ids) { const q = this.P[id], b = new THREE.Box3(); if (q.m) b.setFromObject(q.m); q.mid = b.isEmpty() ? V() : b.getCenter(V()); q.mid = this.root.worldToLocal(q.mid); q.span = b.isEmpty() ? 1 : b.getSize(V()).length(); }
    this.dirty = true;
  }
  clear() { if (!this.K) return; this.shine([]); for (const o of [...this.root.children]) if (![this.arrow, this.arc, this.ring, this.heart].includes(o)) this.root.remove(o); this.root.position.set(0, 0, 0); this.roomK = 0; this.K.dispose(); this.K = null; this.box = null; this.hits = []; }
  pose(id, v, S) {                                      // put a part at notch v
    const q = this.P[id], p = q.p, by = p.by ?? 1; q.v = v; if (p.place) return p.place(q.out, v, S, THREE);
    const a = p.slide || p.loose || p.press; if (a) q.out.position.set(a[0] * by * v, a[1] * by * v, a[2] * by * v); else if (p.turn) { q.out.position.copy(q.at || V()); q.out.quaternion.setFromAxisAngle(V(...p.turn), (p.round ? TAU / p.round : by) * v); }
  }
  shine(ids, a = 1) { (this.shiny ||= []).forEach(m => m.parent?.remove(m)); this.shiny = []; for (const id of ids) this.P[id]?.m?.traverse(o => { if (o.isMesh && !o.userData.shine) this.shiny.push(o); }); this.shiny = this.shiny.map(o => { const m = new THREE.Mesh(o.geometry, this.glowM); m.userData.shine = 1; m.renderOrder = 5; o.add(m); return m; }); this.glowA = a; this.dirty = true; }
  size2(w, h) { this.w = w; this.H = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.aim(); }
  aim() {
    if (!this.w || !this.box) return; const top = this.pad?.[0] ?? 60, low = this.pad?.[1] ?? 150, free = this.H - top - low, W = Math.min(this.w * .95, this.w > 900 ? this.w * .6 : 1e4), [bw, bh, bd] = this.size, flat = Math.hypot(bw, bd), tall = bh * Math.cos(PITCH) + flat * Math.sin(PITCH) * .8; this.fit = Math.min(W / (flat * 1.02), free / (tall * 1.16)); const ppu = this.ppu = this.fit * this.zoom, d = this.dist = this.H / (2 * Math.tan(FOV * Math.PI / 360) * ppu), c = this.cam, y = bh * .5; this.cy = y;
    c.aspect = this.w / this.H; c.near = Math.max(.3, d * .15); c.far = d * 3 + 120; const [sx, sy] = this.side || [0, 0]; c.setViewOffset(this.w, this.H, -this.ox - sx, -this.oy - sy - (top - low) / 2, this.w, this.H); c.position.set(0, y + d * Math.sin(PITCH), d * Math.cos(PITCH)); c.lookAt(0, y, 0); c.updateMatrixWorld(); this.scene.fog.near = d + this.R * 2; this.scene.fog.far = d + this.R * 9 + 14;
    const l = this.light, s = l.shadow.camera, R = this.R * 1.9 + 1; l.target.position.set(0, y, 0); l.position.set(-13, 24, 19); l.target.updateMatrixWorld(); s.left = s.bottom = -R; s.right = s.top = R; s.near = 1; s.far = 70; s.updateProjectionMatrix(); l.shadow.radius = 3.2; this.sparks.material.uniforms.uPx.value = ppu * this.dpr; this.dirty = true;
  }
  roomFor(k, size, mid, dt, busy) {                      // step back when a box grows as it opens (a long drawer, a raised lid). k: 0 shut, 1 open. For a box's `live`
    const was = this.roomK || 0; if (busy || Math.abs(k - was) < .002) return false; const n = this.roomK = was + (k - was) * (1 - Math.exp(-dt * 6)), a = this.box.fit || this.box.size; this.size = a.map((q, i) => q + (size[i] - q) * n); this.root.position.set(...mid.map(q => -q * n)); this.aim(); return true;
  }
  ndc(x, y) { return new THREE.Vector2(x / this.w * 2 - 1, 1 - y / this.H * 2); }
  hit(x, y) { this.rayer.setFromCamera(this.ndc(x, y), this.cam); const h = this.rayer.intersectObjects(this.hits, false).find(q => { for (let o = q.object; o; o = o.parent) if (!o.visible) return false; return true; }); return h ? { id: h.object.userData.id, p: h.point, n: h.face.normal.clone().transformDirection(h.object.matrixWorld), d: h.distance } : null; }
  px(p) { const v = p.clone().project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.H]; }
  world(id) { return this.P[id].inn.matrixWorld; }      // how a part sits in the room right now
  picture(m, s = 132) {                                 // a small picture of something you picked up, for your hand
    const sc = new THREE.Scene(), t = new THREE.WebGLRenderTarget(s, s, { samples: 4 }), c = new THREE.PerspectiveCamera(24, 1, .1, 50), g = m.clone(), b = new THREE.Box3().setFromObject(g), k = b.getSize(V()), o = new THREE.Group(); g.position.sub(b.getCenter(V())); o.add(g); if (k.z > k.x && k.z > k.y) o.rotation.set(.5, -Math.PI / 2 + .35, 0); else o.rotation.set(.45, -.5, 0); const w = new THREE.Group(); w.add(o); w.rotation.z = k.z > k.x * 1.6 || k.x > k.y * 1.6 ? .6 : 0; sc.add(w); sc.environment = this.scene.environment; const l = new THREE.DirectionalLight(0xffffff, 2); l.position.set(-3, 6, 6); sc.add(l); c.position.z = Math.max(k.x, k.y, k.z) * 2.65; m.visible = true; g.traverse(q => { q.visible = true; });
    const r = this.r, a = r.getClearColor(new THREE.Color()).clone(), al = r.getClearAlpha(); r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); r.render(sc, c); const d = new Uint8Array(s * s * 4); r.readRenderTargetPixels(t, 0, 0, s, s, d); r.setRenderTarget(null); r.setClearColor(a, al); t.dispose();
    const cv = document.createElement('canvas'); cv.width = cv.height = s; const x = cv.getContext('2d'), im = x.createImageData(s, s); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const f = ((s - 1 - j) * s + i) * 4, e = (j * s + i) * 4, A = d[f + 3] / 255; for (let q = 0; q < 3; q++) { const u = A ? Math.min(1, d[f + q] / 255) : 0; im.data[e + q] = 255 * (u <= .0031 ? u * 12.92 : 1.055 * u ** (1 / 2.4) - .055); } im.data[e + 3] = d[f + 3]; } x.putImageData(im, 0, 0); this.dirty = true; return cv;
  }
  draw() { const r = this.r; if (this.pool) this.pool.value.set(0, 0, Math.max(this.w, this.H) / this.ppu * .62); r.setClearColor(0x2a1420, 1); r.setScissorTest(false); r.setViewport(0, 0, this.w, this.H); r.clear(); r.shadowMap.needsUpdate = true; r.render(this.scene, this.cam); this.dirty = false; }
}

export class BoxGame {
  constructor(view, ui, el) { this.v = view; this.ui = ui; this.el = el; this.box3d = true; this.snd = sound; this.running = false; this.last = 0; this.ptr = new Map(); this.reduced = matchMedia('(prefers-reduced-motion:reduce)').matches; this.input(); const f = t => { requestAnimationFrame(f); this.frame(t); }; requestAnimationFrame(f); }
  load(save, box) {
    this.save = save; this.box = box; const s = save.state || {}; this.w = new Works(box, s.S); this.S = this.w.S; this.w.fall(this.S, DIRS.down); this.S.$ = 'down'; save.pts ||= 0; save.tally ||= {}; save.hl ??= HINTS; this.got = new Set(s.got || []); this.moves = s.moves || 0; this.spoiled = !!s.spoiled; this.hintAt = null;
    this.v.setBox(box); this.q = about(0, 1, 0, box.yaw ?? -.5); this.base = null; this.want = null; this.spin = 0; this.lift = 0; this.held = false; this.shakeT = 0; this.lean = [0, 0]; this.leanTo = [0, 0]; this.tilt = false; this.act = null; this.sel = null; this.demo = null; this.gT = 0; this.feelT = 0; this.capT = 0; this.busyT = 0; this.sim = {}; this.wob = {}; this.quiet = 1.2; this.slideTo = [0, 0]; this.v.side = [0, 0]; this.ringT = 1; this.glare = save.done ? 1 : 0; this.sparkT = 9;
    for (const id of this.w.ids) { const p = box.parts[id]; if (p.loose) this.sim[id] = { x: this.S[id], v: 0 }; if (p.ball) { const [x, y] = p.ball.xy(this.S[id]); this.sim[id] = { x, y, vx: 0, vy: 0, walls: p.ball.walls() }; } this.v.P[id].v = this.S[id]; }
    this.elapsed = save.t || 0; this.done = !!save.done && box.open(this.S); this.running = true; this.turnIt(true); this.show(); this.poseAll(true); this.ui.hints(save.hl); this.ui.marks(this); this.ui.hand(this); this.ui.tools(this); this.v.dirty = true;
  }
  leave() { if (!this.running) return; this.persist(); this.running = false; sound.roll(0); this.v.clear(); }
  persist() { const s = this.save; if (!s || !this.running) return; s.state = { S: { ...this.S }, got: [...this.got], moves: this.moves, spoiled: this.spoiled }; s.t = Math.round(this.elapsed); s.placed = this.got.size; s.at = Date.now(); this.ui.store(s); }
  resize(w, h) { this.v.pad = this.ui.pad(w, h); this.v.size2(w, h); }
  get upright() { return V(0, 1, 0).applyQuaternion(this.q).y > .96; }

  // ---- things change --------------------------------------------------------
  show() { for (const id of this.w.ids) { const p = this.box.parts[id], q = this.v.P[id]; if (p.item) { q.out.visible = this.S[id] === 0; if (q.u) q.u.visible = this.S[id] === 2; } else if (p.show) q.out.visible = !!p.show(this.S); } this.v.dirty = true; }
  changed(a) {                                          // after every real move: rules, milestones, saving, and is it open?
    this.box.then?.(this.S, a || {}); this.show(); if (a) { this.moves++; this.hintAt = null; this.v.arrow.visible = this.v.arc.visible = false; this.demo = null; } let fresh = null;
    this.box.marks.forEach((m, i) => { if (!this.got.has(i) && m.is(this.S)) { this.got.add(i); fresh = m; const k = this.spoiled || this.save.replay ? 0 : boxPay(this.box.tier).mark; this.save.pts += k; if (k) this.save.tally['Discoveries'] = (this.save.tally['Discoveries'] || 0) + k; this.spoiled = false; this.ui.mark(this, m, k); } }); if (fresh) { sound.part(); buzz([12, 40, 18]); }
    if (this.box.hidden && !this.save.found && this.box.hidden.is(this.S)) { this.save.found = 1; this.ui.found(this); sound.chime([0, 4, 7, 11, 14], .12, 1.8); buzz([15, 30, 15, 30, 30]); }
    clearTimeout(this.sT); this.sT = setTimeout(() => this.persist(), 300); if (!this.done && this.box.open(this.S)) this.finish();
  }
  finish() {
    this.done = true; this.box.opened?.(this.S); const s = this.save, first = !s.done; if (first) { const k = boxPay(this.box.tier).open; s.pts += k; s.tally['Opened'] = k; s.done = Date.now(); s.best = this.moves; } else s.best = Math.min(s.best || 1e9, this.moves); this.persist(); this.act = null; this.glareTo = 1; this.sparkT = 0; sound.win(); buzz([20, 60, 20, 60, 40]); this.setDown(); setTimeout(() => { if (this.running) this.ui.win(this, first); }, this.reduced ? 200 : 1700); this.v.dirty = true;
  }
  cap(t, icon = 'ear') { if (t) this.ui.cap(t, icon); }
  name(id) { return this.box.parts[id].name || 'this part'; }

  // ---- moving a part ----------------------------------------------------------
  grab(h, x, y) {                                       // get ready to drag what is under the finger
    const id = h.id, p = this.box.parts[id], m = this.v.world(id), a = { id, x, y, v0: this.S[id], t: 0, p, hit: h.p.clone() }; const ax = V(...(p.slide || p.turn)).transformDirection(p.on ? this.v.world(p.on) : this.v.root.matrixWorld), cam = V(0, Math.sin(PITCH), Math.cos(PITCH)), u = this.v.ppu;
    if (p.slide) { const [x0, y0] = this.v.px(h.p), [x1, y1] = this.v.px(h.p.clone().addScaledVector(ax, .5)); let dx = (x1 - x0) * 2, dy = (y1 - y0) * 2, l = Math.hypot(dx, dy); if (l < u * .3) { if (l < 1) { dx = 0; dy = ax.dot(cam) > 0 ? 1 : -1; l = 1; } dx *= u * .45 / l; dy *= u * .45 / l; l = u * .45; } a.d = [dx / l, dy / l]; a.k = 1 / (l * (p.by ?? 1)); }
    else { const c = (this.v.P[id].at ? this.v.P[id].at.clone() : V()).applyMatrix4(p.on ? this.v.world(p.on) : this.v.root.matrixWorld), f = ax.dot(cam), step = p.round ? TAU / p.round : p.by ?? 1; a.step = step; if (Math.abs(f) > .55 && !p.roll) { a.c = this.v.px(c); a.s = Math.sign(f); a.last = Math.atan2(-(y - a.c[1]), x - a.c[0]); a.sum = 0; } else { const t = ax.clone().cross(h.p.clone().sub(c)), R = t.length(), [x0, y0] = this.v.px(h.p), [x1, y1] = this.v.px(h.p.clone().addScaledVector(t, .2 / (R || 1))); let dx = (x1 - x0) * 5, dy = (y1 - y0) * 5, l = Math.hypot(dx, dy); if (l < u * .3) { dx = 0; dy = l = 1; } a.d = [dx / l, dy / l]; a.k = 1 / (Math.max(l * R, u * .5) * step); } }
    return a;
  }
  pullTo(x, y) {
    const a = this.act, id = a.id, S = this.S, p = a.p; let t; if (a.c) { const n = Math.atan2(-(y - a.c[1]), x - a.c[0]); let e = n - a.last; e -= Math.round(e / TAU) * TAU; a.last = n; a.sum += e * a.s; t = a.v0 + a.sum / a.step; } else t = a.v0 + ((x - a.x) * a.d[0] + (y - a.y) * a.d[1]) * a.k;
    for (let i = 0; i < 60; i++) { const s = t > S[id] + .5 ? 1 : t < S[id] - .5 ? -1 : 0; if (!s || !this.w.can(id, s)) break; S[id] += s; a.moved = true; this.onNotch(id, s); if (!this.running || this.act !== a) return; }
    const [lo, hi] = this.w.range(id), over = t > hi ? t - hi : t < lo ? t - lo : 0, give = (p.round || p.turn ? .16 : .045 / (p.by ?? 1)), v = clamp(t, lo, hi) + Math.sign(over) * give * (1 - Math.exp(-Math.abs(over) * 3)); if (Math.abs(over) > (p.round ? .8 : .22) && !a.told) { a.told = true; const end = Math.abs(clamp(t, p.from ?? 0, p.to ?? 1) - t) > .2 && !p.round; if (lo === hi || !end) { sound.stuck(); buzz(9); this.cap(p.stuck?.(S) || (end ? '' : a.moved ? 'It moves that far, then something stops it.' : lo === hi ? 'It gives a hair, then catches on something.' : 'It won’t go any further that way yet.'), 'hand'); } }
    this.v.P[id].v = v; this.v.pose(id, v, S); this.v.dirty = true;
  }
  onNotch(id, s) { const p = this.box.parts[id], v = this.S[id]; p.drag?.(this.S, s); if (p.round) { p.feels?.(this.S) ? (sound.tock(true), buzz(14)) : (sound.tock(), buzz(4)); if (p.feels?.(this.S)) this.cap(p.felt || 'A softer click, just there.', 'hand'); } else { sound.seat(p.of); buzz(7); } p.onto?.(this.S, s, this); this.moves += p.round ? 0 : 1; this.changed(p.round ? null : { do: 'move', id, to: v }); this.hintAt = null; }
  press(id) { const p = this.box.parts[id]; this.wob[id] = 1; if (p.can && !p.can(this.S)) { sound.stuck(); this.cap(p.stuck?.(this.S) || 'It presses in a little, and nothing happens.', 'hand'); return; } sound.seat(p.of || 'metal'); buzz(8); p.do(this.S); this.changed({ do: 'press', id }); p.after?.(this); }
  take(id) { this.S[id] = 1; sound.pick(); sound.clink('metal', .6); buzz(10); this.changed({ do: 'take', id }); this.ui.hand(this, id); this.cap(`${this.box.parts[id].item}. It’s in your hand now.`, 'hand'); }
  use(id, h) {                                          // try something from your hand on what is under the finger
    const p = this.box.parts[id]; this.sel = null; if (h && (h.id === p.fits || p.near && this.closeTo(h, p.near)) && (!p.when || p.when(this.S))) { this.S[id] = 2; sound.lock(); buzz([10, 30, 14]); this.changed({ do: 'use', id }); this.ui.hand(this); this.cap(p.fit || 'It fits.', 'hand'); return true; }
    this.ui.hand(this); if (h) { sound.stuck(); this.cap(p.nope?.(this.S, h.id) || 'It doesn’t fit there.', 'hand'); } return false;
  }
  closeTo(h, [x, y, z, r]) { return this.v.root.worldToLocal(h.p.clone()).distanceTo(V(x, y, z)) < r; }

  // ---- what you can do to the whole box -----------------------------------------
  find(x, y, coarse) {                                  // what is under the finger, with some mercy for small parts
    const h = this.v.hit(x, y), good = q => q && q.id !== 'body' && (this.w.handled(q.id) || this.box.parts[q.id].item && this.S[q.id] === 0 && this.box.parts[q.id].found(this.S)); if (good(h) || !coarse) return h; for (const r of [9, 17]) for (let k = 0; k < 8; k++) { const q = this.v.hit(x + Math.cos(k * Math.PI / 4) * r, y + Math.sin(k * Math.PI / 4) * r); if (good(q)) return q; } return h;
  }
  knock(h) {
    const p = this.v.root.worldToLocal(h.p.clone()), n = h.n.clone().applyQuaternion(this.q.clone().invert()), r = this.box.knock?.([p.x, p.y, p.z], [n.x, n.y, n.z], this.S), hollow = r === true || r?.hollow; sound.knock(hollow); buzz(6); const R = this.v.ring; R.position.copy(p).addScaledVector(n, .03); R.quaternion.setFromUnitVectors(V(0, 0, 1), n); R.visible = true; this.ringT = 0; this.ringS = hollow ? 1 : .45;
    this.ui.tip('knock'); this.cap(r?.say || (hollow ? 'That sounds hollow. There’s a space behind it.' : 'Solid.'), 'ear'); if (hollow) this.box.knocked?.(this.S, this); this.v.dirty = true;
  }
  shake() {
    if (this.shakeT > 0) return; this.shakeT = .95; this.held = true; this.spin = 0; sound.wake(); buzz([20, 40, 20, 40, 20]); this.ui.tip('shake'); const L = [], S = this.S; let k = 0;
    for (const id of this.w.ids) { const p = this.box.parts[id], [a, b] = p.loose ? this.w.range(id) : [0, 0]; if (p.loose && (b > a) || p.ball && this.w.rolls(id)) { L.push(typeof p.what === 'function' ? p.what(S) : p.what || 'something small'); for (let i = 0; i < 3 + Math.random() * 3; i++) setTimeout(() => { if (this.running) sound.clink(p.of || 'wood', .4 + Math.random() * .6); }, 90 + Math.random() * 760); k++; } }
    setTimeout(() => { if (!this.running) return; const own = this.box.shaken?.(S, L); this.cap(own || (!L.length ? 'You shake it. Nothing moves inside.' : `Inside, you hear ${L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L.at(-1) : L[0]}.`)); if (this.box.jolt) { this.box.jolt(S); this.changed({ do: 'shake' }); } if (!this.act) this.rest(); }, 980);
  }
  feel() {                                              // run your hands over it: everything that is a separate piece lights up
    const ids = this.w.ids.filter(id => { const p = this.box.parts[id]; return this.v.P[id].m && this.v.P[id].out.visible && (this.w.handled(id) && !p.secret && (!p.show || p.show(this.S)) && (!p.felt0 || p.felt0(this.S)) || p.item && this.S[id] === 0 && p.found(this.S)); }); this.v.shine(ids); this.feelT = 1.9; sound.turn(); buzz(8); this.ui.tip('feel');
    const cam = this.v.cam.position, seen = ids.filter(id => { const q = this.v.root.localToWorld(this.v.P[id].mid.clone()), o = this.v.root.getWorldPosition(V()); return q.sub(o).dot(cam.clone().sub(o)) > 0; }).length, n = ids.length; this.cap(!n ? 'Nothing here feels separate from the rest.' : `${n === 1 ? 'One piece feels' : n + ' pieces feel'} separate${n - seen > 0 ? seen ? `, ${n - seen} of them round the other side` : ', round the other side' : ''}.`, 'hand');
  }
  setDown() { const e = new THREE.Euler().setFromQuaternion(this.q, 'YXZ'); this.want = about(0, 1, 0, e.y); this.held = false; this.spin = 0; this.lean = [0, 0]; this.leanTo = [0, 0]; }
  rest() {                                              // let go: a box that is nearly flat settles on that side, otherwise it stays in your hands
    let best = null; for (const k in DIRS) { const d = V(...DIRS[k]).applyQuaternion(this.q), a = Math.acos(clamp(-d.y, -1, 1)); if (!best || a < best.a) best = { a, d, k }; } if (best.a < .34) { this.want = Q().setFromUnitVectors(best.d, V(0, -1, 0)).multiply(this.q); this.held = false; } else this.held = true; this.ui.tools(this);
  }
  turnBy(dx, dy, roll = 0) { const k = .0085; this.want = null; this.q.premultiply(about(0, 1, 0, dx * k)).premultiply(about(1, 0, 0, dy * k)); if (roll) this.q.premultiply(Q().setFromAxisAngle(V(0, Math.sin(PITCH), Math.cos(PITCH)), roll)); this.q.normalize(); this.held = true; this.v.dirty = true; }
  down() { return V(0, -1, 0).applyQuaternion(this.qNow().invert()).toArray(); }        // which way things fall, seen from inside the box
  qNow() { const [a, b] = this.lean; return a || b ? about(1, 0, 0, b).multiply(about(0, 0, 1, -a)).multiply(this.q) : this.q.clone(); }

  // ---- hints: always worked out from where the box is now --------------------------
  hint() {
    if (this.done) return; const s = this.save; this.S.$ = nearestDir(this.down()); const key = this.w.key(this.S), again = this.hintAt?.key === key; if (!again && !s.hl) return this.cap(`No hints left. A free one comes in about ${Math.max(1, Math.ceil((HINT_REFILL - (s.hc || 0)) / 60))} min.`, 'hint');
    const L = this.w.solve(); if (!L?.length) return this.cap('Nothing comes to mind. Try setting it down first.', 'hint'); const a = L[0]; if (!again) { s.hl--; s.hints = (s.hints || 0) + 1; this.spoiled = true; this.hintAt = { key, a }; this.ui.hints(s.hl); } sound.part(); this.ui.tip('hint'); this.point(a, again ? 2 : 1); this.persist();
  }
  point(a, level) {                                     // level 1 says where to look, level 2 shows the move
    const p = this.box.parts[a.id], n = a.id && this.name(a.id), v = this.v, more = level < 2 ? ' Tap Hint again to see how.' : ''; let t = '';
    if (a.id && a.do !== 'use' && a.do !== 'roll') { this.face(a.id); v.shine([a.id]); this.feelT = 4; } v.arrow.visible = v.arc.visible = false;
    if (a.do === 'move' || a.do === 'press') { t = level < 2 ? `Look at ${n}.${more}` : a.do === 'press' ? `Press ${n}.` : `${p.turn ? 'Turn' : 'Slide'} ${n} this way.`; if (level > 1) this.demo = { k: a.do === 'press' ? 'press' : p.turn ? 'turn' : 'slide', id: a.id, s: a.do === 'press' ? 1 : Math.sign(a.to - this.S[a.id]), t: 0 }; }
    else if (a.do === 'dial') { const want = p.reads?.(a.to); t = level < 2 ? `${p.clue || `Look at ${n}. Something else on the box says how to set it.`}${more}` : `Turn ${n}${want ? ' to ' + want : a.s ? ' one click this way' : ''}.`; if (level > 1 && !want) this.demo = { k: 'turn', id: a.id, s: a.s || 1, t: 0 }; }
    else if (a.do === 'take') t = `There’s something to pick up.${level > 1 ? ' Tap it.' : more}`; else if (a.do === 'use') { t = level < 2 ? `You’re holding what you need.${more}` : `Use it on ${this.name(p.fits)}.`; if (level > 1) { this.face(p.fits); v.shine([p.fits]); this.feelT = 4; } }
    else if (a.do === 'tip') { const w = { down: 'Set it down the right way up.', up: 'Turn it upside down.', left: 'Tip it onto its left side.', right: 'Tip it onto its right side.', back: 'Tip it onto its back.', front: 'Tip it forward, onto its front.' }[a.to]; t = level < 2 ? `Nothing needs sliding just now. Think about which way up it is.${more}` : w; if (level > 1) this.demo = { k: 'tip', d: DIRS[a.to], t: 0 }; }
    else if (a.do === 'spin') t = level < 2 ? `Something inside wants to be thrown outward.${more}` : 'Flick it sideways, hard, and let it spin like a top.'; else if (a.do === 'shake') t = level < 2 ? `Something inside is only just caught.${more}` : 'Shake it.';
    else if (a.do === 'roll') { const m = p.ball, L = this.w.solve().filter(q => q.do === 'roll' && q.id === a.id), d = m.u.map((q, k) => q * a.dir[0] + m.v[k] * a.dir[1]); t = level < 2 ? `The ball has ${L.length > 1 ? L.length + ' squares' : 'one square'} to go.${more}` : 'Roll it this way next.'; if (level > 1) { const at = m.place(m.xy(this.S[a.id])).map((q, k) => q + d[k] * .3); this.demo = { k: 'arrow', at, d, t: 0 }; } }
    this.cap(p?.hint?.(this.S, level) || t, 'hint'); v.dirty = true;
  }
  face(id) {                                            // turn the box, without tipping it, so a part is in view
    const f = this.box.parts[id].face; if (!f) return; const d = V(...f).applyQuaternion(this.want || this.q); if (Math.hypot(d.x, d.z) < .35) return; this.want = about(0, 1, 0, -Math.atan2(d.x, d.z) + .32).multiply(this.want || this.q);
  }

  // ---- every frame -------------------------------------------------------------
  poseAll(now) { for (const id of this.w.ids) { const p = this.box.parts[id]; if (p.ball) this.ballAt(id); else if (p.loose) this.v.pose(id, this.sim[id].x, this.S); else if (p.slide || p.turn) { if (now) this.v.P[id].v = this.S[id]; this.v.pose(id, this.v.P[id].v, this.S); } else if (p.press) this.v.pose(id, 0, this.S); } }
  ballAt(id) { const p = this.box.parts[id], s = this.sim[id], [x, y, z] = p.ball.place([s.x, s.y]), g = this.v.P[id].out; g.position.set(x, y, z); }
  turnIt() { const h = this.v.hand, q = this.qNow(); const [w, hh, d] = this.box.size, m = new THREE.Matrix4().makeRotationFromQuaternion(q).elements, y = (Math.abs(m[1]) * w + Math.abs(m[5]) * hh + Math.abs(m[9]) * d) / 2; h.quaternion.copy(q); h.position.set(0, y + this.lift, 0); if (this.shakeT > 0 && !this.reduced) { const k = Math.min(1, this.shakeT * 3), t = this.shakeT * 46; h.position.x += Math.sin(t) * .32 * k; h.position.y += Math.cos(t * 1.3) * .14 * k; h.rotateZ(Math.sin(t * .9) * .07 * k); } h.updateMatrixWorld(true); }
  frame(ts) {
    const dt = clamp((ts - this.last) / 1000, .001, .04), real = ts - this.last; this.last = ts; if (!this.running || document.hidden) return; const v = this.v, S = this.S, ease = 1 - Math.exp(-dt * 11); let on = false;
    if (!this.done && real < 1000) { this.elapsed += dt; const s = this.save; if (s.hl < 1) { s.hc = (s.hc || 0) + dt; if (s.hc > HINT_REFILL) { s.hc = 0; s.hl = 1; this.ui.hints(1); this.cap('A new hint, whenever you want it.', 'hint'); } } }
    if (this.quiet > 0) this.quiet -= dt;
    // the box in your hands
    if (this.spin) { this.q.premultiply(about(0, 1, 0, this.spin * dt)); const w = Math.abs(this.spin); if (w > 6 && !this.act) { this.whirlT = (this.whirlT || 0) + dt; if (this.whirlT > .5 && !this.whirled) { this.whirled = true; const n = this.w.whirl(S); if (n) { for (let i = 0; i < Math.min(n, 4); i++) setTimeout(() => sound.clink('metal', .8), i * 70); buzz([10, 20, 10]); this.cap(this.box.flew || 'As it spins, something inside is thrown outward.'); this.changed({ do: 'spin' }); } else if (this.w.ids.some(id => this.box.parts[id].flung)) this.changed({ do: 'spin' }); } } this.spin *= Math.exp(-dt * (w > 3 ? .55 : 1.8)); if (w < .35) { this.spin = 0; this.whirled = false; this.whirlT = 0; } on = true; }
    if (this.want) { this.q.slerp(this.want, 1 - Math.exp(-dt * 9)); if (this.q.angleTo(this.want) < .004) { this.q.copy(this.want); this.want = null; this.ui.tools(this); if (!this.held) { sound.drop(); } } on = true; }
    for (const i of [0, 1]) if (Math.abs(this.leanTo[i] - this.lean[i]) > .0005) { this.lean[i] += (this.leanTo[i] - this.lean[i]) * (1 - Math.exp(-dt * 13)); on = true; } else this.lean[i] = this.leanTo[i];
    const lift = this.held || this.lean[0] || this.lean[1] ? .55 : 0; if (Math.abs(lift - this.lift) > .002) { this.lift += (lift - this.lift) * ease; on = true; } if (this.shakeT > 0) { this.shakeT -= dt; on = true; } this.turnIt();
    // what is loose inside
    const down = this.down(); S.$ = nearestDir(down); let rolling = 0; for (const id in this.sim) { const p = this.box.parts[id], s = this.sim[id]; if (p.ball) { rolling = Math.max(rolling, this.roll(id, p, s, down, dt)); if (s.on) on = true; continue; }
      const by = p.by ?? 1, [lo, hi] = this.w.range(id), g = this.w.pull(p, down, S); if (Math.abs(S[id] - s.x) > .6) { s.x = S[id]; s.v = 0; on = true; } if (Math.abs(g) > .17 && (g > 0 ? s.x < hi : s.x > lo)) s.v += g * 26 / by * dt; else s.v *= Math.exp(-dt * 9); if (Math.abs(s.v) < .002 && Math.abs(s.x - Math.round(s.x)) < .002) { s.x = Math.round(s.x); continue; } const was = s.x; s.x += s.v * dt; if (Math.abs(g) <= .17 && Math.abs(s.v) < .5) s.x += (S[id] - s.x) * ease; on = true; const end = s.x >= hi ? hi : s.x <= lo ? lo : null; if (end != null) { const f = Math.abs(s.v) * by; s.x = end; s.v = -s.v * .22; if (Math.abs(s.v) * by < .5) s.v = 0; if (f > 1.1 && Math.abs(was - end) > .001) this.landed(id, p, end, f); }
      const n = clamp(Math.round(s.x), lo, hi); if (n !== S[id]) { S[id] = n; this.changed({ do: 'fell', id, to: n }); this.moves--; } v.pose(id, s.x, S); }
    sound.roll(rolling);
    // parts ease into their notches
    for (const id of this.w.ids) { const p = this.box.parts[id], q = v.P[id]; if (this.act?.mode === 'part' && this.act.id === id) continue; if (p.slide || p.turn) { const e = S[id] - q.v; if (Math.abs(e) > .0008) { v.pose(id, Math.abs(e) < .004 ? S[id] : q.v + e * (1 - Math.exp(-dt * (p.slow || 15))), S); on = true; } } else if (p.press && this.wob[id] > 0) { this.wob[id] = Math.max(0, this.wob[id] - dt * 4); v.pose(id, Math.sin(this.wob[id] * Math.PI), S); on = true; } }
    if (this.box.live?.(S, dt, v, this)) on = true;
    { const [a, b] = this.slideTo, s = v.side; if (Math.abs(a - s[0]) + Math.abs(b - s[1]) > .5) { s[0] += (a - s[0]) * (1 - Math.exp(-dt * 5)); s[1] += (b - s[1]) * (1 - Math.exp(-dt * 5)); v.aim(); on = true; } }      // make room for the finish panel
    // glows, arrows, ripples
    if (this.feelT > 0) { this.feelT -= dt; v.glowM.uniforms.uA.value = Math.max(0, Math.min(1, this.feelT * 2)) * (.62 + .38 * Math.sin(ts / 170)); if (this.feelT <= 0) v.shine([]); on = true; } if (this.ringT < 1) { this.ringT = Math.min(1, this.ringT + dt * 2.2); v.ring.scale.setScalar(.1 + this.ringT * this.ringS * 1.3); v.ringM.opacity = (1 - this.ringT) * .8; if (this.ringT >= 1) v.ring.visible = false; on = true; }
    if (this.demo) { this.demoStep(dt); on = true; } if (this.glareTo && this.glare < 1) { this.glare = Math.min(1, this.glare + dt * .9); on = true; } v.heart.intensity = this.done ? this.glare * 10 : 0; if (this.sparkT < 5) { this.sparkle(dt); on = true; }
    if (on) v.dirty = true; if (v.dirty) v.draw();
  }
  landed(id, p, end, f) { sound.clink(p.of || 'wood', clamp(f / 7, .15, 1)); if (this.quiet > 0 || this.shakeT > 0) return; buzz(6); const t = p.heard?.[end ? 1 : 0]; const now = performance.now(); if (now - (this.heardT || 0) < 700 && !t) return; this.heardT = now; this.cap(t || `Inside, ${typeof p.what === 'function' ? p.what(this.S) : p.what || 'something'} slides and stops.`); }
  roll(id, p, s, down, dt) {                            // a ball in a maze: gravity along the floor, and walls to stop it
    const m = p.ball, S = this.S, dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; let gx = dt3(m.u, down), gy = dt3(m.v, down); s.on = false; if (!this.w.rolls(id)) { const [x, y] = m.xy(S[id]); if (Math.hypot(x - s.x, y - s.y) > .004) { s.x += (x - s.x) * .2; s.y += (y - s.y) * .2; s.on = true; this.ballAt(id); } s.vx = s.vy = 0; return 0; }
    const flat = Math.hypot(gx, gy) < .035; if (flat) gx = gy = 0; if (flat && Math.hypot(s.vx, s.vy) < .05) { s.vx = s.vy = 0; return 0; } const k = 17; s.vx += gx * k * dt; s.vy += gy * k * dt; const dmp = Math.exp(-dt * (flat ? 3 : .9)); s.vx *= dmp; s.vy *= dmp; const sp = Math.hypot(s.vx, s.vy), n = Math.max(1, Math.ceil(sp * dt / .12)), R = .33; let hit = 0;
    for (let i = 0; i < n; i++) { s.x += s.vx * dt / n; s.y += s.vy * dt / n; for (const [a, b, c, d] of s.walls) { const ex = c - a, ey = d - b, t = clamp(((s.x - a) * ex + (s.y - b) * ey) / (ex * ex + ey * ey), 0, 1), dx = s.x - a - ex * t, dy = s.y - b - ey * t, l = Math.hypot(dx, dy); if (l < R && l > 1e-6) { const nx = dx / l, ny = dy / l, vn = s.vx * nx + s.vy * ny; s.x += nx * (R - l); s.y += ny * (R - l); if (vn < 0) { hit = Math.max(hit, -vn); s.vx -= nx * vn * 1.18; s.vy -= ny * vn * 1.18; } } } }
    s.on = true; if (hit > 1.4) { sound.clink(p.of || 'metal', clamp(hit / 9, .1, .8)); if (hit > 2.5) buzz(5); } const c = clamp(Math.floor(s.x), 0, m.W - 1) + clamp(Math.floor(s.y), 0, m.H - 1) * m.W; if (c !== S[id]) { S[id] = c; this.changed({ do: 'rolled', id, to: c }); this.moves--; const w = p.heard?.(S, m); if (w && this.quiet <= 0) this.cap(w); } this.ballAt(id); return sp / 6;
  }
  demoStep(dt) {
    const d = this.demo, v = this.v; d.t += dt; const k = (d.t % 1.3) / 1.3, fade = Math.min(1, k * 5, (1 - k) * 4); if (d.t > 5.2) { this.demo = null; v.arrow.visible = v.arc.visible = false; this.leanTo = [0, 0]; return; } v.arrowM.opacity = fade * .95;
    if (d.k === 'tip') { const w = V(...d.d).applyQuaternion(this.q), o = Math.sin(Math.min(1, d.t / 1.6) * Math.PI) * .5; this.leanTo = Math.hypot(w.x, w.z) < .3 ? [0, d.t < 1.6 ? -o : 0] : [clamp(w.x, -1, 1) * o, clamp(w.z, -1, 1) * o]; return; }
    const cam = v.root.worldToLocal(v.cam.position.clone()); if (d.k === 'turn') { const q = v.P[d.id], ax = V(...q.p.turn), A = v.arc; A.visible = true; A.position.copy(q.at || q.mid); if (cam.clone().sub(A.position).dot(ax) < 0) ax.negate(), A.scale.set(d.s, 1, 1); else A.scale.set(-d.s, 1, 1); const r = clamp(q.span * .42, .5, 2); A.scale.multiplyScalar(r); A.quaternion.setFromUnitVectors(V(0, 0, 1), ax); A.position.addScaledVector(ax, .3); return; }
    const ar = v.arrow; ar.visible = true; let at, dir; if (d.k === 'arrow') { at = V(...d.at); dir = V(...d.d); } else { const q = v.P[d.id], p = q.p; at = q.mid.clone().add(q.out.position); if (p.on) at = v.root.worldToLocal(q.m.parent.localToWorld(q.mid.clone())); dir = V(...(p.slide || p.press)).multiplyScalar(d.s); if (d.k === 'press') at.addScaledVector(dir, -.9); }
    const view = cam.clone().sub(at).normalize(); at.addScaledVector(view, .7).addScaledVector(dir, (k - .5) * .7); const z = view.clone().addScaledVector(dir, -view.dot(dir)).normalize(); if (z.lengthSq() < .5) z.set(0, 1, 0); const y = z.clone().cross(dir); ar.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, y, z)); ar.position.copy(at);
  }
  sparkle(dt) { const P = this.v.sparks, a = P.geometry.attributes.position; if (!this.sparkT) { const h = this.v.heart.getWorldPosition(V()); this.spk = []; for (let i = 0; i < this.v.dn; i++) { const t = Math.random() * TAU, r = Math.random() * 1.6; a.setXYZ(i, h.x + Math.cos(t) * r, h.y, h.z + Math.sin(t) * r * .8); this.spk.push([Math.cos(t) * .5, 1 + Math.random() * 1.8, Math.sin(t) * .5]); } P.visible = true; } this.sparkT += dt; for (let i = 0; i < this.v.dn; i++) { const s = this.spk[i]; a.setXYZ(i, a.getX(i) + s[0] * dt, a.getY(i) + s[1] * dt, a.getZ(i) + s[2] * dt); s[1] *= Math.exp(-dt * .5); } a.needsUpdate = true; P.material.uniforms.uA.value = Math.min(1, this.sparkT * 2) * Math.max(0, 1 - this.sparkT / 4.5); if (this.sparkT >= 4.6) P.visible = false; }

  // ---- fingers and mouse ----------------------------------------------------------
  input() {
    const el = this.el, xy = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      if (!this.running) return; sound.wake(); const [x, y] = xy(e); try { el.setPointerCapture(e.pointerId); } catch { } this.ptr.set(e.pointerId, [x, y]); this.spin = 0;
      if (this.ptr.size === 2) { this.drop(); const [a, b] = [...this.ptr.values()]; this.pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z: this.v.zoom }; return; }
      if (this.ptr.size > 2) return; const h = this.find(x, y, e.pointerType !== 'mouse'); this.act = { mode: null, h, x, y, x0: x, y0: y, at: performance.now(), tr: [], touch: e.pointerType !== 'mouse' }; if (h && this.box.parts[h.id]?.press) { this.v.pose(h.id, .5, this.S); this.v.dirty = true; }
    });
    el.addEventListener('pointermove', e => {
      if (!this.running || !this.ptr.has(e.pointerId)) return; const [x, y] = xy(e); this.ptr.set(e.pointerId, [x, y]);
      if (this.pin && this.ptr.size === 2) { const [a, b] = [...this.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let r = an - this.pin.a; r -= Math.round(r / TAU) * TAU; this.zoomAt(...m, d / this.pin.d); if (this.v.zoom > 1.05) { this.v.ox += m[0] - this.pin.m[0]; this.v.oy += m[1] - this.pin.m[1]; this.bound(); this.v.aim(); } else this.turnBy(m[0] - this.pin.m[0], m[1] - this.pin.m[1]); this.turnBy(0, 0, -r * .9); this.pin.d = d; this.pin.a = an; this.pin.m = m; return; }
      const a = this.act; if (!a) return; if (!a.mode) {
        const dx = x - a.x0, dy = y - a.y0, l = Math.hypot(dx, dy); if (l < (a.touch ? 8 : 4)) return; const p = a.h && !(this.tilt && this.box.steer?.(this.S)) && this.box.parts[a.h.id]; a.mode = this.tilt ? 'tilt' : 'turn';       // steer(S): Tilt is steering a ball, so a drag over a lid leans the box and doesn't move the lid
        if (p && (p.slide || p.turn)) { const g = this.grab(a.h, a.x0, a.y0); if (!g.d || p.turn || Math.abs(dx * g.d[0] + dy * g.d[1]) / l > .5) { Object.assign(a, g, { mode: 'part', h: a.h, x0: a.x0 }); this.ui.busy(true); sound.slip(p.of); this.ui.tip(p.turn ? 'twist' : 'slide'); } }
        if (a.mode === 'turn' && p?.press) this.v.pose(a.h.id, 0, this.S); a.lx = x; a.ly = y;
      }
      if (a.mode === 'part') this.pullTo(x, y); else if (a.mode === 'tilt') { this.leanTo = [clamp((x - a.x0) * .0058, -.62, .62), clamp((y - a.y0) * .0058, -.62, .62)]; this.ui.tip('tilt'); }
      else { const dx = x - a.lx, dy = y - a.ly; this.turnBy(dx, dy); this.ui.tip('turn'); a.tr.push([e.timeStamp, x, y]); if (a.tr.length > 14) a.tr.shift(); this.shaky(a, dx, dy); } a.lx = x; a.ly = y;
    });
    const up = e => {
      if (!this.ptr.delete(e.pointerId) || !this.running) return; if (this.pin) { if (this.ptr.size < 2) { this.pin = null; this.act = null; if (!this.ptr.size) this.rest(); } return; } const a = this.act; if (!a) return; this.act = null; this.ui.busy(false); if (e.type === 'pointercancel') { this.leanTo = [0, 0]; return this.rest(); }
      if (!a.mode) return this.tap(a); if (a.mode === 'tilt') { this.leanTo = [0, 0]; return; } if (a.mode === 'part') { if (Math.abs(this.v.P[a.id].v - this.S[a.id]) > .1) sound.slip(a.p.of); return; }
      const T = a.tr, n = e.timeStamp, old = q => n - q[0], f = T.find(q => old(q) < 130 && old(q) > 12) || [...T].reverse().find(q => old(q) > 12 && old(q) < 320); if (f) { const vx = (a.lx - f[1]) / (n - f[0]), vy = (a.ly - f[2]) / (n - f[0]); if (Math.abs(vx) > .95 && Math.abs(vx) > Math.abs(vy) * 1.7 && V(0, 1, 0).applyQuaternion(this.q).y > .75) { this.setDown(); this.want = null; const e2 = new THREE.Euler().setFromQuaternion(this.q, 'YXZ'); this.q = about(0, 1, 0, e2.y); this.spin = clamp(vx * 10, -20, 20); this.whirled = false; this.whirlT = 0; this.ui.tip('spin'); sound.turn(); this.ui.tools(this); return; } } this.rest();
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { if (!this.running) return; e.preventDefault(); const [x, y] = xy(e); this.zoomAt(x, y, Math.exp(-e.deltaY * .0014)); }, { passive: false });
    addEventListener('devicemotion', e => { if (!this.running || document.hidden) return; const a = e.acceleration, g = a && Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (g > 17) { const n = performance.now(); if (n - (this.jT || 0) < 450) this.shake(); this.jT = n; } });
  }
  drop() { const a = this.act; this.act = null; this.ui.busy(false); this.leanTo = [0, 0]; if (a?.h && this.box.parts[a.h.id]?.press) this.v.pose(a.h.id, 0, this.S); }
  shaky(a, dx, dy) { const s = Math.sign(Math.abs(dx) > Math.abs(dy) ? dx : dy); if (Math.hypot(dx, dy) < 5) return; if (a.sg && s !== a.sg) { const n = performance.now(); a.flips = (a.flips || []).filter(t => n - t < 700); a.flips.push(n); if (a.flips.length >= 4) { a.flips = []; this.shake(); } } a.sg = s; }
  bound() { const m = Math.max(0, this.v.zoom - 1) * Math.min(this.v.w, this.v.H) * .55; this.v.ox = clamp(this.v.ox, -m, m); this.v.oy = clamp(this.v.oy, -m, m); }
  zoomAt(x, y, k) { const v = this.v, z = clamp(v.zoom * k, 1, 3.4), f = z / v.zoom, cx = v.w / 2 + v.ox, cy = v.H / 2 + v.oy; v.ox += (x - cx) * (1 - f); v.oy += (y - cy) * (1 - f); v.zoom = z; if (z <= 1) v.ox = v.oy = 0; this.bound(); v.aim(); this.ui.tip('zoom'); }
  tap(a) {
    const h = a.h, x = a.x0, y = a.y0; if (this.sel) return this.use(this.sel, h || this.find(x, y, true)); if (!h) { this.ui.tapOut?.(); return; } const p = this.box.parts[h.id]; if (p?.press) return this.press(h.id); if (p?.item && this.S[h.id] === 0) { if (p.found(this.S)) return this.take(h.id); return this.cap(p.stuck?.(this.S) || 'You can see it, but you can’t reach it yet.', 'hand'); }
    if (p?.round && this.w.can(h.id, 1)) { this.S[h.id]++; return this.onNotch(h.id, 1); } this.knock(h);
  }
}
