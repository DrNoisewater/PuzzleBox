// 3D building puzzles: the same drawers, points and saves as the jigsaw, around a model you can spin.
import * as THREE from 'three';
import { View } from './view.js';
import { Game, clamp, buzz, TAU } from './game.js';
import { buildSolid, T } from './solid.js';
import { ALL } from './buildings/index.js';
import { rng } from './cut.js';
import { sound } from './sound.js';

const FOV = 24, HOVER = .3, V3 = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c);
export class SolidView extends View {
  constructor(canvas, mats, share) {
    super(canvas, mats, share); Object.assign(this.c, { z: 0, pitch: -.2, ppu: 30 }); this.U.uSolid.value = 1; this.SU.uDrop.value = 0;
    this.scene.fog = new THREE.Fog(0x2a1420, 10, 60); this.table.rotation.x = -Math.PI / 2; this.wrapB = new THREE.Group(); this.env.add(this.wrapB); this.ray3 = new THREE.Raycaster(); this.night = 0; this.nightT = 0;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.03, .5, 96), new THREE.MeshStandardMaterial({ map: this.wood, roughness: .4, envMapIntensity: 1.1 })); top.position.y = -.25; top.castShadow = top.receiveShadow = true; this.plinth = top; this.env.add(top); this.table.position.y = -.5;
    this.coreU = { uShow: { value: .2 }, uGlow: { value: 0 } }; this.guide = this.coreU.uShow;
    this.snowN = 700; const p = new Float32Array(this.snowN * 3), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3)); sg.boundingSphere = new THREE.Sphere(V3(), 1e5);
    this.snow = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPx: { value: 1 }, uA: { value: 0 } }, vertexShader: 'uniform float uPx; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=uPx*(.05+.05*fract(position.x*7.3)); }', fragmentShader: 'uniform float uA; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(1.,1.,1.,uA*smoothstep(1.,.2,d)); }' })); this.snow.visible = false; this.env.add(this.snow);
    const bg = new THREE.CylinderGeometry(.05, 1, 1, 40, 1, true); bg.rotateX(-Math.PI / 2); bg.translate(0, 0, .5); this.beam = new THREE.Group(); const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 } }, vertexShader: 'varying float z; varying vec3 n; varying vec3 e; void main(){ z=position.z; vec4 p=modelViewMatrix*vec4(position,1.); e=-p.xyz; n=normalMatrix*vec3(normal.xy,0.); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float z; varying vec3 n; varying vec3 e; uniform float uA; void main(){ float f=abs(dot(normalize(n),normalize(e))); gl_FragColor=vec4(vec3(1.,.84,.5)*uA*pow(1.-z,1.5)*f*.62,1.); }' }); for (const s of [1, -1]) { const m = new THREE.Mesh(bg, bm); m.scale.set(2.2, 2.2, 15 * s); this.beam.add(m); } this.beam.visible = false; this.env.add(this.beam); this.beamM = bm;
    this.up1 = new THREE.PointLight(0xffb469, 0, 0, 1.4); this.up2 = new THREE.PointLight(0x7fa8ff, 0, 0, 1.4); this.scene.add(this.up1, this.up2);
  }
  setPuzzle(S, art) {
    this.clearPuzzle(); this.cut = S; this.h = T; const n = S.n;
    this.data = new Float32Array(n * 12); this.qd = new Float32Array(n * 4); const tx = (d, w) => { const t = new THREE.DataTexture(d, w, n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }; this.U.tP.value = tx(this.data, 3); this.U.tQ.value = tx(this.qd, 1); this.geo = S.geo;
    const mk = scene => { const m = new THREE.Mesh(S.geo, this.mat); m.customDepthMaterial = this.dep; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }; this.pm = mk(this.scene); this.tm = mk(this.trayScene);
    const ct = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.r.capabilities.getMaxAnisotropy(); return t; }; this.imgTex = ct(S.sheet, true); this.depTex = ct(S.mat); this.U.tImg.value = this.imgTex; this.U.tDep.value = this.depTex; this.U.uTexel.value.set(1 / S.sheet.width, 1 / S.sheet.height); this.U.uSize.value.set(1, 1); this.U.uPaint.value = 1.1; this.U.uPar.value = 0;
    // the plain plaster model, faintly coloured, with the cut lines drawn on it
    const B = this.wrapB; B.clear(); const cm = this.coreM = new THREE.MeshStandardMaterial({ map: this.imgTex, roughness: .92, envMapIntensity: .85 }); cm.onBeforeCompile = s => { s.uniforms.uShow = this.coreU.uShow; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uShow;').replace('#include <map_fragment>', 'vec3 im=texture2D(map,vMapUv).rgb; diffuseColor.rgb=mix(vec3(.62,.56,.52),im,uShow);'); };
    this.cores = S.parts.map(p => { const m = new THREE.Mesh(p.core, cm); m.castShadow = m.receiveShadow = true; B.add(m); return m; });
    this.linesM = new THREE.LineBasicMaterial({ color: 0x3a1d2e, transparent: true, opacity: .33 }); this.lines = S.parts.map(p => { const m = new THREE.LineSegments(p.lines, this.linesM); B.add(m); return m; });
    this.probes = S.parts.map((p, i) => { const m = new THREE.Mesh(p.probe); m.userData.i = i; m.updateMatrixWorld(); p.probe.computeBoundingSphere(); return m; });
    this.decor = S.model.decor(); this.decor.scale.setScalar(S.k); this.decor.children.forEach(m => { m.userData.p = m.position.clone(); }); B.add(this.decor); this.tips = S.parts.map((p, i) => { if (!p.tip) return null; const g = S.model.topper(p.size || 1, p.group); g.scale.setScalar(S.k); g.position.set(p.tip[0] * S.k, p.tip[1] * S.k, p.tip[2] * S.k); g.userData = { x: g.position.x, z: g.position.z, y: g.position.y, on: 0, want: 0 }; g.visible = false; B.add(g); return g; });
    const R = this.rad = (S.model.base || S.model.wide * .6) * S.k, X = this.midX = (S.model.cx || 0) * S.k; this.plinth.scale.set(R, 1, R); this.plinth.position.x = X; const magic = S.model.night === 'magic'; this.snow.material.fragmentShader = this.snow.material.fragmentShader.replace(/vec4\(1\.,[\d.]+,[\d.]+/, magic ? 'vec4(1.,.8,.4' : S.model.night === 'petals' ? 'vec4(1.,.74,.82' : 'vec4(1.,1.,1.'); this.snow.material.needsUpdate = true; this.show = S.parts.map(() => 1); this.focus = null; this.setNight(0, true);
    for (let i = 0; i < this.snowN; i++) this.snow.geometry.attributes.position.setXYZ(i, (Math.random() - .5) * R * 3.4, Math.random() * S.BH * 1.25, (Math.random() - .5) * R * 3.4);
    // while you build, the parts of a crowded building stand apart; [sideways, up] goes from 1 (apart) to 0 (together)
    this.sp = S.model.groups.map((_, g) => { const o = S.model.spread?.(g) || [0, 0, 0]; return V3(...o).multiplyScalar(S.k); }); this.apart(1);
    const lamp = S.model.night === 'beam' ? 8.4 * S.k : 0; this.beam.position.set(0, lamp, 0); this.dirty = true;
  }
  clearPuzzle() { if (!this.cut) return; this.scene.remove(this.pm); this.trayScene.remove(this.tm); this.geo.dispose(); this.U.tP.value.dispose(); this.U.tQ.value.dispose(); this.imgTex.dispose(); this.depTex.dispose(); this.wrapB.traverse(o => { o.geometry?.dispose(); if (o.material?.map && o.material.map !== this.imgTex) o.material.map.dispose(); o.material?.dispose?.(); }); this.wrapB.clear(); this.hint(null); this.cut = null; }
  gild() { }
  setMat(hex) { super.setMat(hex); }
  setNight(v, now) { this.nightT = v; if (now) { this.night = v; this.nightApply(); } }
  nightApply() {
    const n = this.night, S = this.cut; this.U.uNight.value = n; this.light.intensity = 1.98 * (1 - n * .86); this.light.color.setRGB(1 - n * .45, .97 - n * .3, .93); this.scene.environmentIntensity = 1 - n * .72; this.bg = new THREE.Color(0x2a1420).lerp(new THREE.Color(0x0d0916), n); this.scene.fog.color.copy(this.bg); if (!S) return; const h = S.BH, R = this.rad;
    this.up1.position.set(-R * .9, h * .16, R * 1.0); this.up2.position.set(R * 1.0, h * .5, R * .7); this.up1.intensity = n * 15 * Math.pow(R / 3, 1.4); this.up2.intensity = n * 7 * Math.pow(R / 3, 1.4); this.snow.geometry.setDrawRange(0, S.model.night === 'magic' ? 150 : S.model.night === 'petals' ? 320 : this.snowN); this.snow.visible = n > .02 && S.model.night !== 'beam'; this.snow.material.uniforms.uA.value = n * .9; this.beam.visible = n > .02 && S.model.night === 'beam'; this.beamM.uniforms.uA.value = n; this.dirty = true;
  }
  stepFx(dt) {
    let on = super.stepFx(dt); if (!this.cut) return on;
    if (Math.abs(this.nightT - this.night) > .002) { this.night += (this.nightT - this.night) * (1 - Math.exp(-dt * 1.1)); this.nightApply(); on = true; }
    if (this.shut) { this.stepShut(dt); on = true; }
    for (const g of this.tips) if (g && g.userData.on !== g.userData.want) { const u = g.userData; u.on = Math.min(1, u.on + dt * 1.5); const t = u.on, b = t < .62 ? 1 - (t / .62) ** 2 : .09 * Math.sin((t - .62) / .38 * Math.PI); g.visible = this.shown(this.tips.indexOf(g)); g.position.y = u.y + this.offOf(this.tips.indexOf(g)).y + b * this.cut.BH * .28; on = true; }
    if (this.snow.visible) { const p = this.snow.geometry.attributes.position, h = this.cut.BH * 1.25; for (let i = 0; i < this.snowN; i++) { const sg = this.cut.model.night === 'magic' ? -.7 : 1; let y = p.getY(i) - sg * dt * (.35 + (i % 7) * .06); if (y < 0) y += h; if (y > h) y -= h; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(y * 1.7 + i) * dt * .12); } p.needsUpdate = true; on = true; }
    if (this.beam.visible) { this.beam.rotation.y += dt * .75; on = true; }
    if (on) this.dirty = true; return on;
  }
  shown(i) { return this.focus == null || this.cut.parts[i].group === this.focus; }
  offOf(i) { const g = this.cut.parts[i].group, o = this.sp[g], e = this.ge[g]; return V3(o.x * e[0], o.y * e[1], o.z * e[0]); }
  apart(v) { this.shut = null; this.ge = this.sp.map(() => [v, v]); this.wideE = v; this.place(); }
  place() {
    const S = this.cut, k = S.k; S.parts.forEach((_, i) => { const o = this.offOf(i); this.cores[i].position.copy(o); this.lines[i].position.copy(o); this.probes[i].position.copy(o); this.probes[i].updateMatrixWorld(); const t = this.tips[i]; if (t) { t.position.x = t.userData.x + o.x; t.position.z = t.userData.z + o.z; t.position.y = t.userData.y + o.y; } });
    for (const m of this.decor.children) if (m.userData.g != null) { const o = this.sp[m.userData.g], e = this.ge[m.userData.g], p = m.userData.p; m.position.set(p.x + o.x * e[0] / k, p.y + o.y * e[1] / k, p.z + o.z * e[0] / k); } this.dirty = true;
  }
  together(land) {                                      // slide everything home, one part after another; returns how long it takes
    const L = this.sp.map((o, g) => g).filter(g => this.sp[g].lengthSq() > 0 && this.ge[g][1] > 0), at = this.cut.model.order || (g => g); if (!L.length) return 0; L.sort((a, b) => at(a) - at(b)); this.shut = { t: 0, land, L: L.map((g, i) => ({ g, d: i * .15 + (i === L.length - 1 ? .45 : 0) })) }; return this.shut.end = this.shut.L.at(-1).d + .95;
  }
  stepShut(dt) {
    const H = this.shut; H.t += dt; for (const q of H.L) { const x = Math.min(1, Math.max(0, (H.t - q.d) / .95)), a = Math.min(1, x / .72), h = 1 - a * a * (3 - 2 * a), c = Math.max(0, (x - .5) / .5); this.ge[q.g] = [h, 1 - c * c]; if (x >= 1 && !q.on) { q.on = 1; H.land(q.g); } }
    this.wideE = 1 - Math.min(1, H.t / H.end); if (H.t >= H.end) this.shut = null; this.place();
  }
  setFocus(g) { this.focus = g; this.cores.forEach((m, i) => { m.visible = this.shown(i); }); this.lines.forEach((m, i) => { m.visible = this.shown(i); }); this.decor.visible = g == null; this.tips.forEach((t, i) => { if (t) t.visible = t.userData.want > 0 && this.shown(i); }); this.plinth.visible = true; this.dirty = true; }
  tip(i, now) { const g = this.tips[i]; if (!g || g.userData.want) return; g.userData.want = 1; if (now) { g.userData.on = 1; g.visible = true; } this.dirty = true; }
  aim() {
    const c = this.c, d = this.dist = this.H / (2 * Math.tan(FOV * Math.PI / 360) * c.ppu), cam = this.cam; cam.aspect = this.w / this.H; cam.near = Math.max(.3, d * .12); cam.far = d * 3 + 160; cam.setViewOffset(this.w, this.H, -c.ox, -c.oy, this.w, this.H); cam.up.set(0, 1, 0);
    cam.position.set(c.x + d * Math.sin(c.yaw) * Math.cos(c.pitch), c.y - d * Math.sin(c.pitch), (c.z || 0) + d * Math.cos(c.yaw) * Math.cos(c.pitch)); cam.lookAt(c.x, c.y, c.z || 0); cam.updateMatrixWorld();
    { const R = this.rad || 5; this.scene.fog.near = d + R * 1.1; this.scene.fog.far = d + R * 7 + 14; }
    // the light stays with you as you turn the model, so the side you look at is always lit
    const l = this.light, s = l.shadow.camera, sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), D = 30, dir = V3(-.55, .78, .8).normalize(), S = this.cut, R = S ? Math.min(Math.max(S.OH, S.OW) * .72 + 1, Math.hypot(this.w, this.H) / c.ppu * .6 + 1.5) : 10, t = 2 * R / l.shadow.mapSize.x;
    const cx = c.x, cy = S && R > S.BH * .6 ? S.BH * .45 : c.y, cz = c.z || 0; l.target.position.set(cx, cy, cz); l.position.set(cx + (dir.x * cs + dir.z * sn) * D, cy + dir.y * D, cz + (-dir.x * sn + dir.z * cs) * D); l.target.updateMatrixWorld(); s.left = s.bottom = -R; s.right = s.top = R; s.near = 1; s.far = D * 2 + 20; s.updateProjectionMatrix(); l.shadow.normalBias = .01 + t * .9; l.shadow.radius = Math.min(4, Math.max(1.2, .05 / t)); l.shadow.bias = -.0008;
    this.scene.environmentRotation.set(0, c.yaw, 0); this.dustU.uPx.value = c.ppu * this.dpr; this.snow.material.uniforms.uPx.value = c.ppu * this.dpr;
  }
  ndc(sx, sy) { return new THREE.Vector2(sx / this.w * 2 - 1, 1 - sy / this.H * 2); }
  pick(sx, sy) { if (!this.cut) return null; this.ray3.setFromCamera(this.ndc(sx, sy), this.cam); const h = this.ray3.intersectObjects(this.probes.filter((_, i) => this.shown(i)), false)[0]; if (!h) return null; const p = this.cut.parts[h.object.userData.i]; return { i: h.object.userData.i, part: p, u: h.uv.x * p.sf.W, v: h.uv.y * p.sf.H, d: h.distance }; }
  facing(sx, sy, near = 0) { const v = V3(sx / this.w * 2 - 1, 1 - sy / this.H * 2, .5).unproject(this.cam).sub(this.cam.position).normalize(), f = V3(); this.cam.getWorldDirection(f); return this.cam.position.clone().addScaledVector(v, (this.dist - near) / v.dot(f)); }
  burst(p, N, size, n = 22) {
    const h = this.halos[this.hi++ % 4]; h.visible = true; h.position.copy(p).addScaledVector(N, .06); h.quaternion.setFromUnitVectors(V3(0, 0, 1), N); h.scale.setScalar(size * 2.5); h.material.uniforms.uT.value = 0; const D = this.dust, A = V3(0, 1, 0).cross(N); if (A.lengthSq() < .01) A.set(1, 0, 0); A.normalize(); const B = N.clone().cross(A);
    for (let k = 0; k < n; k++) { const i = D.i++ % this.dn, a = Math.random() * TAU, s = (.8 + Math.random() * 2.2) * size, r = size * .45, d = A.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)), v = d.clone().multiplyScalar(s).addScaledVector(N, .8 + Math.random() * 1.6); D.p.set([p.x + d.x * r, p.y + d.y * r, p.z + d.z * r], i * 3); D.v.set([v.x, v.y + 1.2, v.z], i * 3); D.a.set([1, .045 + Math.random() * .08], i * 2); } D.live = 1.4; this.dustM.visible = true; this.dirty = true;
  }
  hint(ids, keep) {
    if (this.hintM) { this.scene.remove(this.hintM); this.hintM.geometry.dispose(); this.hintM = null; this.dirty = true; } if (ids == null) return; if (!Array.isArray(ids)) ids = [ids]; const V = [], I = [];
    for (const i of ids) { const p = this.cut.pieces[i], s = V.length / 3, n = p.ring3.length, k = .05, f = this.offOf(p.part), X = p.N[0] * k + f.x, Y = p.N[1] * k + f.y, Z = p.N[2] * k + f.z; p.ring3.forEach((a, j) => { const b = p.ringIn[j]; V.push(a[0] + X, a[1] + Y, a[2] + Z, b[0] + X, b[1] + Y, b[2] + Z); const q = (j + 1) % n; I.push(s + j * 2, s + q * 2, s + q * 2 + 1, s + j * 2, s + q * 2 + 1, s + j * 2 + 1); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); this.hintM = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffc25e, transparent: true, side: THREE.DoubleSide })); this.hintT = 0; this.hintEnd = keep || 0; this.scene.add(this.hintM); this.dirty = true;
  }
  draw() { if (this.U.tQ.value) this.U.tQ.value.needsUpdate = true; super.draw(); }
}

export class SolidGame extends Game {
  build(save) { const m = ALL.find(q => q.id === save.pic.id); this.solid = true; this.lv = { ...this.lv, rot: false }; const S = buildSolid(m, m.sizes[save.step], save.seed); return S; }
  load(save, art) { this.focus = null; this.moves = new Map(); this.bench = new Map(); super.load(save, art); if (save.done) this.v.apart(0); this.syncTips(true); this.v.linesM.opacity = save.level === 'expert' && !save.secret ? 0 : .33; }
  cols() {                                              // average colour of each piece, read off the painted sheet
    const S = this.cut, c = document.createElement('canvas'), w = c.width = S.sheet.width / 8, h = c.height = S.sheet.height / 8, x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(S.sheet, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data;
    this.rgb = S.pieces.map(p => { const [[u, v], pu, pv] = p.sheet, s = [0, 0, 0]; let n = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const X = clamp(Math.floor((u + i * .17 * pu) * w), 0, w - 1), Y = clamp(Math.floor((1 - v + j * .17 * pv) * h), 0, h - 1), q = (Y * w + X) * 4; s[0] += d[q]; s[1] += d[q + 1]; s[2] += d[q + 2]; n++; } return s.map(a => a / n); });
  }
  scoring() { const s = this.save; super.scoring(); if (s.secret) { this.goals = null; this.parts = []; return; } const G = this.cut.model.groups, P = this.cut.pieces, parts = this.cut.parts; this.goals = G.map((name, k) => { const ids = P.map((p, i) => parts[p.part].group === k ? i : -1).filter(i => i >= 0); return { id: 'p:' + name, name, ids, pay: ids.length, part: true, k }; }); this.goalQ = null; s.got = s.got.filter(id => this.goals.some(q => q.id === id)); this.parts = this.goals; }
  syncTips(now) { this.cut.parts.forEach((p, i) => { if (p.tip && this.cut.pieces.every((q, j) => this.cut.parts[q.part].group !== p.group || this.g[j]?.locked)) this.v.tip(i, now); }); }
  stackAll() { }
  // ---- pieces resting beside the building ----------------------------------
  // A piece you drop off the building, or in the wrong place, waits on the screen where you can pick it up again.
  // They keep to the screen, not the table, so turning the building never hides one. bench: piece -> [x, y] as a share of the screen
  capture() { return { ...super.capture(), b: [...this.bench].map(([i, p]) => [i, ...p.map(v => Math.round(v * 1000) / 1000)]) }; }
  restore(s, anim) { this.bench = new Map((s.b || []).map(([i, x, y]) => [i, [x, y]])); super.restore(s, anim); if (!this.save.secret) for (let i = 0; i < this.n; i++) if (this.dr[i] < 0 && !this.g[i] && !this.bench.has(i)) { this.dr[i] = 0; this.drawers[0].list.push(i); } }
  get restS() { return clamp(this.v.c.ppu, 32, 58); }
  restAt(i) { const p = this.bench.get(i); return [p[0] * this.v.w, p[1] * this.v.H]; }
  hit(x, y) { let b = null, bd = Math.max(30, this.restS * .8); for (const i of this.bench.keys()) { const [a, c] = this.restAt(i), d = Math.hypot(a - x, c - y); if (d < bd) { bd = d; b = i; } } return b == null ? null : { G: { m: [b] }, i: b }; }
  rotate() { }
  room(x, y) {                                          // the nearest free place to put a piece down, clear of the building, the buttons and other pieces
    const W = this.v.w, H = this.v.H, r = this.restS * .62, tw = this.tabsW() + (!this.tucks && this.open !== -1 ? this.T.w : 0), L = (this.left ? tw : 0) + (this.land ? 54 : 0) + r, R = W - (this.left ? 0 : tw) - r, T = (this.land ? 36 : 60) + r, B = H - (this.wide ? 20 : this.land ? 8 : 68) - r, took = [...this.bench.keys()].map(i => this.restAt(i)); x = clamp(x, L, R); y = clamp(y, T, B); if (took.length >= 14) return null;
    const free = (a, b) => took.every(([c, d]) => Math.hypot(a - c, b - d) > r * 1.9), off = (a, b) => !this.v.pick(a, b) && !this.v.pick(a - r * .8, b) && !this.v.pick(a + r * .8, b) && !this.v.pick(a, b - r * .8) && !this.v.pick(a, b + r * .8); if (free(x, y) && off(x, y)) return [x / W, y / H];
    const C = []; for (let a = L; a <= R + 1; a += r * .7) for (let b = T; b <= B + 1; b += r * .7) if (free(a, b)) C.push([Math.hypot(a - x, (b - y) * .8), a, b]); C.sort((p, q) => p[0] - q[0]); const h = C.find(c => off(c[1], c[2])) || C.sort((p, q) => q[2] - p[2])[0]; return h ? [h[1] / W, h[2] / H] : null;
  }
  grab(G, i, p) { const [x, y] = this.restAt(i); this.bench.delete(i); this.hold = { i, p, k: null, at: 0, raise: 0, from: null, pos: this.v.facing(x, y, 1.5), q: this.v.cam.quaternion.clone(), sc: this.restS / this.v.c.ppu, G: { m: [i] }, near: 0 }; this.ui.busy(true); this.v.holding = true; sound.pick(); buzz(6); if (this.hinted >= 0 && i !== this.hinted) this.clearHint(); this.ui.tabs(this); }
  tidy() { if (!this.bench.size) return; this.mark(); for (const i of [...this.bench.keys()]) { const w = this.where(i), k = this.autoDrawer(i); this.bench.delete(i); this.drawers[k].list.push(i); this.dr[i] = k; this.fly.set(i, { t: 0, from: w, k, ang: 0 }); } this.layout(); sound.drop(); this.changed(); }

  // ---- looking around -----------------------------------------------------
  get dimW() { const S = this.cut; return S.BW + (S.OW - S.BW) * this.v.wideE; }
  get dimH() { const S = this.cut; return S.BH + (S.OH - S.BH) * this.v.wideE; }
  whole() { const S = this.cut, W = this.v.w, H = this.v.H, dock = !this.tucks && this.open !== -1 ? this.T.w : 0, side = this.tabsW() + dock, lead = this.land ? 54 : 0, top = this.wide ? 66 : this.land ? 34 : 58, bot = this.wide ? 26 : this.land ? 10 : 66, fw = W - side - lead - 20, fh = H - top - bot; return { S, W, H, side, lead, top, bot, fw, fh, cx: (this.left ? side : lead) + (W - side - lead) / 2, cy: top + fh / 2 }; }
  fit(now) {
    const { S, W, H, fw, fh, cx, cy } = this.whole(), F = this.box(this.focus), ppu = Math.min(fw / (F.w + .6), fh / (F.h + .5)); this.fitP = Math.min(fw / (this.dimW + .8), fh / (this.tall(this.dimH, Math.max(this.v.rad, this.dimW / 2)).h + .5));
    this.goal = { x: F.x, y: F.y, z: F.z, ppu, ox: cx - W / 2, oy: cy - H / 2, yaw: this.v.c.yaw, pitch: now ? -.2 : this.v.c.pitch }; if (F.yaw != null) this.goal.yaw = this.near(F.yaw); if (now) { Object.assign(this.v.c, this.goal, { yaw: -.35 }); this.goal = null; this.v.aim(); } this.free = false; this.v.dirty = true;
  }
  near(a) { let d = (a - this.v.c.yaw) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return this.v.c.yaw + d; }
  box(k) {                                              // size and centre of one part group, or of everything
    const S = this.cut; if (k == null) return { x: this.v.midX, ...this.tall(this.dimH, Math.max(this.v.rad, this.dimW / 2)), z: 0, w: this.dimW }; let x = 0, z = 0, n = 0, y0 = 1e9, y1 = 0, r = 0; const L = S.parts.filter(p => p.group === k); for (const p of L) { const pts = p.probe.attributes.position; for (let i = 0; i < pts.count; i++) { y0 = Math.min(y0, pts.getY(i)); y1 = Math.max(y1, pts.getY(i)); } x += (p.at?.[0] || 0) * S.k; z += (p.at?.[1] || 0) * S.k; n++; } x /= n; z /= n; const o = this.v.offOf(S.parts.indexOf(L[0])); for (const p of L) { const pts = p.probe.attributes.position; for (let i = 0; i < pts.count; i++) r = Math.max(r, Math.hypot(pts.getX(i) - x, pts.getZ(i) - z)); }
    x += o.x; z += o.z; y0 += o.y; y1 += o.y; return { x, y: (y0 + y1) / 2, z, w: r * 2, h: y1 - y0 + (L.some(p => p.tip) ? .8 * S.k : 0), yaw: Math.hypot(x, z) > .5 && !this.stay ? Math.atan2(x, z) : null };
  }
  tall(h, r, a = .2) { return { h: h * Math.cos(a) + r * .92 * Math.sin(a), y: h / 2 - r * .92 * Math.tan(a) / 2 }; }   // how much screen it takes seen from a little above, stand included
  look1(k) { this.focus = k === this.focus ? null : k; this.v.setFocus(this.focus); this.stay = false; this.fit(); this.goal.pitch = this.focus == null ? -.2 : -.12; sound.turn(); this.ui.focus(this.focus == null ? null : this.cut.model.groups[this.focus]); }
  tapTable(p) { const h = this.v.pick(p.x, p.y); if (h && this.focus == null) { if (this.cut.model.groups.length > 1) { this.look1(h.part.group); this.ui.tip('tower'); } } else if (!h && this.focus != null) this.look1(this.focus); }
  spin(dx, dy) { const c = this.v.c; this.goal = null; c.yaw -= dx * .0085; c.pitch = clamp(c.pitch - dy * .006, -1.1, .12); this.v.aim(); this.ui.tip('spin'); }
  panMove(p, x, y) { this.spin(x - p.px, y - p.py); }
  coast(dt) { const c = this.v.c; c.yaw -= this.pv[0] * dt * .0085; const f = Math.exp(-dt * 3.2); this.pv[0] *= f; this.pv[1] = 0; if (Math.abs(this.pv[0]) < 6) this.pv = null; this.v.aim(); }
  bound() { }
  edgePan(dt) { const h = this.hold, x = h.p.x, L = this.left ? this.tabsW() : 0, R = this.v.w - (this.left ? 0 : this.tabsW()), E = 30; if (this.overTray(x, h.p.y)) return; let d = 0; if (x > L && x < L + E) d = -1; if (x < R && x > R - E) d = 1; if (d) { this.v.c.yaw += d * dt * 1.5; this.v.aim(); } }   // hold a piece at the side to turn the model
  maxP() { return Math.max(this.fitP * 6, 120); }
  zoomAt(x, y, k) { const c = this.v.c; this.goal = null; c.ppu = clamp(c.ppu * k, this.fitP * .6, this.maxP()); this.v.aim(); this.free = true; this.v.dirty = true; this.ui.tip('zoom'); }
  pinch() { const [a, b] = [...this.ptr.values()].filter(q => q.mode === 'pinch'); if (!b) return; const d = Math.hypot(a.x - b.x, a.y - b.y), m = [(a.x + b.x) / 2, (a.y + b.y) / 2], z = this.pz; this.pz = { d, m }; if (!z) return; const c = this.v.c; this.goal = null; c.ppu = clamp(c.ppu * d / z.d, this.fitP * .6, this.maxP()); c.y = clamp(c.y + (m[1] - z.m[1]) / c.ppu, 0, this.dimH); c.yaw -= (m[0] - z.m[0]) * .006; this.v.aim(); this.free = true; this.v.dirty = true; this.ui.tip('zoom'); }

  // ---- pieces -------------------------------------------------------------
  homeOf(i) { const p = this.cut.pieces[i]; return V3(...p.org).add(this.v.offOf(p.part)); }
  where(i) { const f = this.fly.get(i); if (f?.now) return { ...f.now }; if (this.g[i]) { const q = this.homeOf(i).project(this.v.cam); return { x: (q.x + 1) / 2 * this.v.w, y: (1 - q.y) / 2 * this.v.H, s: this.v.c.ppu, a: 0 }; } if (this.hold?.i === i) return { x: this.hold.p.x, y: this.hold.p.y - this.hold.raise, s: this.v.c.ppu, a: 0 }; if (this.bench.has(i)) { const [x, y] = this.restAt(i); return { x, y, s: this.restS, a: 0 }; } return super.where(i); }
  easeFrom(was, st) { const w = was.map((q, i) => this.g[i] || this.bench.has(i) ? null : q); super.easeFrom(w, st); }
  pull(i, p) {
    this.mark(); const s = this.where(i), k = this.dr[i], L = this.drawers[k].list, at = L.indexOf(i), was = this.snapDisp(); p.fromTray = this.open; L.splice(at, 1); this.dr[i] = -1; this.sel.clear(); this.glowSel(); const all = this.open === 'all'; this.layout(); was[i] = null; this.easeFrom(was);
    this.ui.busy(true); this.hold = { i, p, k, at, raise: 0, from: p.fromTray, pos: this.v.facing(s.x, s.y, 2), q: this.v.cam.quaternion.clone(), sc: s.s / this.v.c.ppu, G: { m: [i] }, near: false }; this.v.holding = true; sound.pick(); buzz(6); if (this.hinted >= 0 && i !== this.hinted) this.clearHint(); this.ui.tip('pull'); this.ui.tabs(this); if (all && !this.wide) this.shut(true);
  }
  follow(dt) {
    const h = this.hold, px = this.v.c.ppu; h.raise += ((h.p.touch ? clamp(28 + px * .3, 34, 60) : 0) - h.raise) * (1 - Math.exp(-dt * 16)); const sx = h.p.x, sy = h.p.y - h.raise, hit = this.overTray(h.p.x, h.p.y) ? null : this.v.pick(sx, sy); h.hit = hit; let P, Q;
    if (hit) { const { sf } = hit.part, f = sf.frame(hit.u, hit.v), s = sf.S(hit.u, hit.v), N = V3(...f.n), X = V3(...f.u); P = V3(...s).addScaledVector(N, HOVER - T).add(this.v.offOf(hit.i)); Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, N.clone().cross(X), N)); } else { P = this.v.facing(sx, sy, 1.5); Q = this.v.cam.quaternion; }
    const k = 1 - Math.exp(-dt * 26), q = 1 - Math.exp(-dt * 14); h.pos.lerp(P, k); h.q.slerp(Q, q); h.sc += (1 - h.sc) * k;
  }
  fits(i, hit) {                                        // is this the right spot? generous: the nearest empty space counts
    if (!hit) return false; const S = this.cut, P = S.pieces[i], p = S.parts[P.part]; if (hit.i !== P.part) return false; const W = p.sf.W, D = (u, v) => { let d = Math.abs(u - hit.u) % W; d = Math.min(d, W - d); return Math.hypot(d, v - hit.v); }, mine = D(P.u0, P.v0); if (mine < .5 * this.lv.reach) return true; if (mine > 1.5 * this.lv.reach) return false;
    for (let j = p.first; j < p.first + p.n; j++) if (j !== i && !this.g[j] && D(S.pieces[j].u0, S.pieces[j].v0) < mine) return false; return true;
  }
  sense(dt) {
    const h = this.hold; this.ui.hot(this.ui.tabHit(h.p.x, h.p.y)); if (h.from != null && this.tucks && this.open !== -1 && (!this.overTray(h.p.x, h.p.y) || Math.hypot(h.p.x - h.p.x0, h.p.y - h.p.y0) > 40)) { this.open = -1; this.oT = 0; this.ui.tabs(this); }
    h.st = (h.st || 0) + dt; if (h.st < .05) return; h.st = 0; if (!this.help) return; const g = i => this.cut.parts[i].group, n = this.fits(h.i, h.hit) ? 2 : h.hit && g(h.hit.i) === g(this.cut.pieces[h.i].part) ? 1 : 0; if (n !== h.near) { h.near = n; this.glow[h.i] = [0, .3, .95][n]; if (n === 2) { buzz(4); sound.tick(); } }     // a little warmer on the right part, bright on the right spot
  }
  release() {
    const h = this.hold; if (!h) return; const i = h.i, p = h.p, tab = this.ui.tabHit(p.x, p.y), over = this.overTray(p.x, p.y), ok = tab < 0 && !over && this.fits(i, h.hit), w = this.where(i); this.hold = null; this.ui.busy(false); this.ui.hot(-1); this.glow[i] = 0;
    if (ok) {
      let B = this.groups[0]; if (!B) { B = { x: 0, y: 0, r: 0, locked: true, m: [], z: 0, ord: 0, spin: 0, px: 0, py: 0 }; this.groups.push(B); } B.m.push(i); this.g[i] = B; const o = this.homeOf(i), P = this.cut.pieces[i]; this.moves.set(i, { t: 0, pos: h.pos, q: h.q, sc: h.sc }); this.pay([i], [w.x, w.y]);
      this.later(.12, () => { sound.snap(this.roll - 1); buzz([14, 18, 8]); this.fx[i] = 0; this.fxW[i] = 0; this.R.vz[i] = 3; this.R.wob[i] = 1; this.active.add(i); if (!this.reduced) { this.v.burst(o, V3(...P.N), 1, 24); for (const j of P.nb) if (this.g[j]) this.kicks.push([.06, j, 1.7]); } }); if (i === this.hinted) this.clearHint(); this.ui.tip('snap'); this.milestones(); if (this.placed() === this.n) this.finish();
    } else {
      const miss = tab < 0 && !over, at = miss ? this.room(p.x, p.y - h.raise) : null; this.roll = 0; sound.drop();
      if (at) { this.bench.set(i, at); this.moves.set(i, { t: 0, pos: h.pos, q: h.q, sc: h.sc }); }
      else { const k = tab === 9 ? this.autoDrawer(i) : tab >= 0 ? tab : over && this.open !== 'all' ? this.open : h.k ?? this.autoDrawer(i), L = this.drawers[k].list; k === h.k ? L.splice(Math.min(h.at, L.length), 0, i) : L.push(i); this.dr[i] = k; this.layout(); this.fly.set(i, { t: 0, from: w, k, ang: 0 }); }
      if (miss && h.hit) { this.save.miss = (this.save.miss || 0) + 1; this.ui.miss(); } else if (at) this.ui.rest();
    }
    this.v.holding = this.fly.size > 0 || this.moves.size > 0;
    if (h.from != null && this.open === -1 && !this.done && !this.reopen) this.ui.shutNote();
    if (this.reopen && typeof h.from === 'number' && this.tucks && this.open === -1 && !this.done && this.drawers[h.from].list.length) { const k = h.from; this.later(ok ? .95 : .25, () => { if (this.hold || this.done || this.open !== -1 || !this.drawers[k].list.length || this.ptr.size) return; this.open = this.lastOpen = k; this.layout(); this.oT = 1; this.ui.tabs(this); }); }
    this.changed();
  }
  cheer(q) {
    sound.part(1); buzz([10, 40, 14]); this.cut.parts.forEach((p, i) => { if (p.group === q.k && p.tip) this.later(.5, () => { this.v.tip(i); this.later(.42, () => { sound.snap(9); this.v.burst(V3(p.tip[0], p.tip[1], p.tip[2]).multiplyScalar(this.cut.k).add(this.v.offOf(i)), V3(0, 1, 0), 1.3, 40); }); }); }); if (this.reduced) return; const P = this.cut.pieces, ys = q.ids.map(i => P[i].y), y0 = Math.min(...ys); for (const i of q.ids) { const d = (P[i].y - y0) * .1; this.fx[i] = 0; this.fxW[i] = d; this.kicks.push([d, i, 2.4]); }
    if (this.focus != null) this.later(2.3, () => { if (!this.hold && this.focus === q.k && !this.done) this.look1(this.focus); });
  }
  showGoalSpot() { if (this.save.secret) return; const q = this.goalQ; if (!q || this.done) return; if (this.focus !== q.k) { if (this.focus != null) this.focus = null; this.look1(q.k); } this.clearHint(); this.v.hint(q.ids.filter(i => !this.g[i]), 2.6); sound.tick(); }
  hint() {
    if (this.done || this.hold || this.save.secret) return; const S = this.save; if (S.hl <= 0) return this.ui.toast('Out of hints. Finish a part to earn one, or wait a little for a free one.'); const P = this.cut.pieces, L = [...this.drawers.flatMap(d => d.list), ...this.bench.keys()]; if (!L.length) return; S.hl--; this.clearHint();
    const pg = i => this.cut.parts[P[i].part].group, sc = i => P[i].nb.filter(j => this.g[j]).length * 2 + (this.focus != null && pg(i) === this.focus ? 9 : 0) + (this.goalQ && pg(i) === this.goalQ.k ? 3 : 0) + (this.shown(i) && this.open !== -1 ? 1 : 0) + Math.random() * .5, i = L.sort((a, b) => sc(b) - sc(a))[0], k = this.dr[i]; if (k >= 0 && this.open !== k && (this.open !== 'all' || !this.wide)) this.toggle(k); if (k >= 0) this.scroll = clamp(-this.slot[i][1] * this.T.unit - this.T.h * .4, 0, Math.max(0, this.T.full - this.T.h));
    { const p = [...S.paid]; p[i] = '1'; S.paid = p.join(''); } this.hinted = i; this.glow[i] = 2; this.hT = 14; S.hints = (S.hints || 0) + 1; this.active.add(i); if (this.focus !== pg(i)) { this.focus = null; this.look1(pg(i)); } this.stay = true; if (this.goal) this.goal.yaw = this.near(Math.atan2(P[i].N[0], P[i].N[2])); this.stay = false; this.v.hint(i); sound.tick(); this.ui.hints(S.hl); this.changed();
  }
  rules() { if (!this.goals) return []; const all = new Set(this.drawers.flatMap(d => d.list)), L = this.goals.map(q => ({ label: q.name.replace(/^The /, '').replace(/^./, c => c.toUpperCase()), ids: q.ids.filter(i => all.has(i)), rule: { t: 'part', k: q.k }, col: null })).filter(r => r.ids.length); L.forEach(r => { r.col = this.vivid(r.ids); }); return L; }
  partNames(ks) { return ks.map(k => this.goals.find(q => q.k === k).name.replace(/^The /, '').replace(/^./, c => c.toUpperCase())).join(', '); }
  partSets(all) {                                       // one drawer per part, or two neighbours to a drawer when there are more parts than drawers
    const L = this.rules(), n = Math.ceil(L.length / 5), D = Array.from({ length: 5 }, (_, j) => L.slice(j * n, j * n + n)); return [D.map(d => d.flatMap(r => r.ids)), D.map(d => d.length ? d.map(r => r.label).join(', ') : 'Empty'), D.map(d => d.length ? { t: 'part', ks: d.map(r => r.rule.k) } : null)];
  }
  autoDrawer(i) { const k = this.cut.parts[this.cut.pieces[i].part].group, j = this.drawers.findIndex(d => d.rule?.t === 'part' && (d.rule.ks || [d.rule.k]).includes(k)); return j >= 0 ? j : super.autoDrawer(i); }

  // ---- the finish ---------------------------------------------------------
  showGoal() { const S = this.cut, W = this.v.w, H = this.v.H, sm = this.small && !this.land, bot = sm ? (this.winH || 330) + 8 : 20, tp = sm ? 40 : 16, side = sm ? 0 : this.land ? 310 : 360, t = this.tall(S.BH, this.v.rad, .13), ppu = Math.min((W - side - 16) / (S.BW + .6), (H - bot - tp) / (t.h + .5)); return { x: this.v.midX, y: t.y, z: 0, ppu, ox: (this.left && !sm ? 1 : -1) * side / 2, oy: (tp - bot) / 2 }; }
  finish(again) {
    this.done = true; this.look = { t: 0, on: false, user: 0 }; this.clearHint(); this.sel.clear(); this.open = -1; this.oT = 0; if (this.focus != null) { this.focus = null; this.v.setFocus(null); this.ui.focus(null); } this.ui.tabs(this); this.ui.finishing(); if (!again) { if (this.save.secret) { this.save.done = Date.now(); this.persist(); } else this.payFinish(); } const P = this.cut.pieces, h = this.cut.BH; let w = 0;
    if (!again && !this.reduced) { this.fit(); this.goal.yaw = this.v.c.yaw; this.goal.pitch = -.3; let n = 0; const pt = this.cut.parts; w = this.v.sp.some(o => o.lengthSq()) ? 2.75 : 0; if (w) this.later(.75, () => { this.v.together(g => { sound.snap(n++); buzz(g === 8 ? 18 : 8); const p = pt.find(p => p.group === g), k = this.cut.k, y = p.prof[0].at(-1) * k; for (let a = 0; a < 5; a++) { const t = a / 5 * TAU, r = 1.1 * k; this.v.burst(V3((p.at?.[0] || 0) * k + Math.sin(t) * r, y + .15, (p.at?.[1] || 0) * k + Math.cos(t) * r), V3(0, 1, 0), .5, 6); } P.forEach((q, i) => { if (pt[q.part].group === g) this.kicks.push([0, i, 1.5]); }); }); }); } else this.v.apart(0);
    this.later(again ? 0 : 1.3 + w, () => { this.syncTips(again); this.look.on = true; this.goal = this.showGoal(); }); this.later(again ? .1 : 1.9 + w, () => { sound.win(); if (!this.reduced) P.forEach((p, i) => { const d = p.y / h * 1.5; this.kicks.push([d, i, 2.6]); this.fx[i] = 0; this.fxW[i] = d; }); }); this.later(again ? .5 : 3.9 + w, () => this.v.setNight(1)); this.later(again ? .7 : 4.6 + w, () => this.ui.win(this, again));
  }
  lookStep(dt) { const L = this.look, c = this.v.c; L.t += dt; L.user = Math.max(0, L.user - dt); if (!this.ptr.size && L.user <= 0) { if (!this.reduced) c.yaw += dt * .2; c.pitch += (-.13 - c.pitch) * (1 - Math.exp(-dt * .8)); } this.v.aim(); }
  compose(ts) {
    const D = this.v.data, Q = this.v.qd, o = [0, 0, 0, 0, 0, 0, 1, 0], pulse = .55 + .45 * Math.sin(ts / 170), cq = this.v.cam.quaternion, S = this.cut, R = this.R, v = V3(), q = new THREE.Quaternion(), offs = S.parts.map((_, i) => this.v.offOf(i)), tilt = cq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.28, .22, 0)));
    for (let i = 0; i < this.n; i++) {
      const a = i * 12, b = i * 4, f = this.fly.get(i), P = S.pieces[i], m = this.moves.get(i); let pos, rot = null, sc = 1, lay = 0;
      if (this.hold?.i === i) { pos = this.hold.pos; rot = this.hold.q; sc = this.hold.sc; lay = 2; }
      else if (f?.now) { pos = this.v.facing(f.now.x, f.now.y, 1.5); rot = cq; sc = f.now.s / this.v.c.ppu; lay = 2; }
      else if (this.bench.has(i)) { const [x, y] = this.restAt(i), T = this.T, under = this.o > .02 && T && (this.left ? x < T.x + T.w + 14 : x > T.x - 14) && y > T.y - 14; pos = this.v.facing(x, y, 1.5); rot = tilt; sc = this.restS / this.v.c.ppu; lay = under ? 3 : 4; if (m) { const e = 1 - (1 - m.t) ** 3; pos = m.pos.clone().lerp(pos, e); rot = q.copy(m.q).slerp(tilt, e); sc = m.sc + (sc - m.sc) * e; } }
      else if (this.g[i]) { v.set(P.org[0] + P.N[0] * R.z[i], P.org[1] + P.N[1] * R.z[i], P.org[2] + P.N[2] * R.z[i]).add(offs[P.part]); pos = v; rot = P.quat; if (m) { const e = 1 - (1 - m.t) ** 3; pos = m.pos.clone().lerp(v, e); rot = q.copy(m.q).slerp(P.quat, e); } lay = this.v.shown(P.part) ? 0 : 3; }
      if (pos) { D[a] = pos.x; D[a + 1] = pos.y; D[a + 2] = pos.z; D[a + 3] = 0; D[a + 4] = D[a + 5] = 0; D[a + 6] = sc; D[a + 7] = lay; Q[b] = rot.x; Q[b + 1] = rot.y; Q[b + 2] = rot.z; Q[b + 3] = rot.w; }
      else { this.disp(i, o); for (let k = 0; k < 8; k++) D[a + k] = o[k]; Q[b] = -.09; Q[b + 1] = .0; Q[b + 2] = 0; Q[b + 3] = .996; }
      D[a + 8] = this.fxW[i] > 0 ? -1 : this.fx[i]; D[a + 9] = this.glow[i] === 2 ? pulse : this.glow[i]; D[a + 10] = D[a + 11] = 0;
    }
  }
  frame(ts) { if (this.running && this.bench?.size) this.v.resting = true; else this.v.resting = false; if (this.running && this.moves?.size) { const dt = Math.min(.04, Math.max(.001, (ts - this.last) / 1000)); for (const [i, m] of this.moves) { m.t += dt / .2; if (m.t >= 1) this.moves.delete(i); } this.v.dirty = true; if (!this.moves.size) this.v.holding = !!this.hold || this.fly.size > 0; } super.frame(ts); }
}
