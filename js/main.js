// Screens and controls: home, setup, table settings, and the bits of interface around the 3D table.
import { View } from './view.js';
import { Game, LEVELS } from './game.js';
import { makeCut, gridFor, strokeCut, rng } from './cut.js';
import { store, photos } from './store.js';
import { sound } from './sound.js';
import { SIZES, priceOf, setPictures, worth, worthBuild, stepBonus, FEATS, FEATS3, SECRET, SET_BONUS, piecesFound } from './points.js';
import { SolidView, SolidGame } from './build.js';
import { countOf, scaleFor } from './solid.js';
import { MODELS, ALL } from './buildings/index.js';
import { makeBoxScreen, boxOf, boxArt, boxLeft } from './boxscreen.js';

const $ = id => document.getElementById(id), P = store.prefs;
const COUNTS = SIZES, RANK = { relaxed: 0, classic: 1, expert: 2 };
const MATS = { plum: ['Mulberry', '#5b3350'], slate: ['Slate', '#43525f'], clay: ['Terracotta', '#9a5442'], moss: ['Moss', '#566245'], ink: ['Charcoal', '#2f2b33'] };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const icon = d => `<svg class="i" viewBox="0 0 24 24">${d}</svg>`, X = icon('<path d="M6 6l12 12M18 6L6 18"/>'), OK = icon('<path d="M5 12.500l4.500 4.500L19 7.500"/>');
const clock = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' h ' + m + ' min' : m ? m + ' min' : s + ' s'; };
let PICS = [], SETS = [], view, game, canvas, day, setup = null, mats, flat = {}, solid = null;     // flat: the jigsaw table; solid: the building table, made when first needed
function use(b) { if (b && !solid) { const v = new SolidView(canvas, mats, flat.view.r); solid = { view: v, game: new SolidGame(v, ui, $('stage')) }; } const t = b ? solid : flat; if (game?.running && t.game !== game) game.leave(); view = t.view; game = t.game; }     // both share one canvas, so only one may run
const modelOf = id => ALL.find(q => q.id === id), piecesIn = (id, step) => { const q = modelOf(id); return (q.n ||= [])[step] ||= countOf(q, scaleFor(q, q.sizes[step])); };

// ---- loading pictures -----------------------------------------------------
async function blobOf(url, kb, tick) {
  const r = await fetch(url); if (!r.ok) throw new Error(url);
  if (!tick || !r.body) return r.blob();
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; tick(Math.min(1, n / 1024 / kb)); }
  return new Blob(parts, { type: 'image/jpeg' });
}
async function imageOf(blob) { const u = URL.createObjectURL(blob), im = new Image(); im.src = u; await im.decode(); im.url = u; return im; }
const artCache = new Map();
function artOf(id, tick) {
  if (artCache.has(id)) return artCache.get(id);
  const p = PICS.find(q => q.id === id), job = (async () => { const [a, d] = await Promise.all([blobOf(`art/${id}.jpg`, p.kb, tick), blobOf(`art/${id}-d.jpg`)]); return { image: await imageOf(a), depth: await imageOf(d), paint: p.paint * 1.5 }; })();
  artCache.set(id, job); job.catch(() => artCache.delete(id)); if (artCache.size > 4) artCache.delete(artCache.keys().next().value); return job;
}
function guessDepth(im) {                               // photos have no depth map, so make a gentle one: low and central is near
  const w = 160, h = Math.max(20, Math.round(160 * im.height / im.width)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.filter = 'blur(5px)'; x.drawImage(im, 0, 0, w, h); x.filter = 'none';
  const d = x.getImageData(0, 0, w, h), q = d.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, l = (q[k] * .3 + q[k + 1] * .59 + q[k + 2] * .11) / 255, u = i / w - .5, v = j / h, b = Math.exp(-(u * u * 5 + (v - .62) ** 2 * 3.5)); const z = 255 * Math.min(1, .38 * v + .42 * b + .2 * (1 - l)); q[k] = q[k + 1] = q[k + 2] = z; } x.putImageData(d, 0, 0);
  return c;
}
async function artFor(save, tick) {
  if (save.pic.kind === 'build') return { image: { url: `art/build-${save.pic.id}.jpg` } };
  if (save.secret) { const image = await imageOf(await blobOf('art/secret.jpg', 1100, tick)), depth = document.createElement('canvas'); depth.width = depth.height = 4; return { image, depth, paint: .5 }; }
  if (save.pic.kind === 'art') return artOf(save.pic.id, tick);
  const b = await photos.get(save.pic.key); if (!b) throw new Error('photo'); const image = await imageOf(b); return { image, depth: guessDepth(image), paint: .12 };
}
const nameOf = s => s.pic.kind === 'box' ? { title: boxOf(s.pic.id).name, artist: '', year: '' } : s.pic.kind === 'build' ? { title: modelOf(s.pic.id).name, artist: '', year: '' } : s.secret ? { title: 'The secret picture', artist: '', year: '' } : s.pic.kind === 'art' ? PICS.find(p => p.id === s.pic.id) : { title: s.pic.title || 'Your photo', artist: '', year: '' };
const thumbOf = s => s.pic.kind === 'box' ? boxArt(s.pic.id) : s.pic.kind === 'build' ? `art/build-${s.pic.id}.jpg` : s.pic.kind === 'art' ? `art/${s.pic.id}-s.jpg` : s.pic.thumb;

// ---- uncovering the next picture ------------------------------------------
const LOCK = icon('<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 018 0v2.500"/>');
const locked = () => PICS.filter(p => !store.owns(p.id));
function wish() { const L = locked(); let w = L.find(p => p.id === store.me.wish); if (!w && L.length) w = L.sort((a, b) => priceOf(a.id) - priceOf(b.id))[0]; return w || null; }
function settle() {                                     // enough points? then the picture is yours and the next one starts
  const won = []; for (let w = wish(); w && store.bal() >= priceOf(w.id); w = wish()) { store.me.own[w.id] = priceOf(w.id); store.me.wish = null; won.push(w); if (won.length > 30) break; } if (won.length) store.saveMe(); return won;
}
const thumbs = new Map(); const thumbImg = id => { if (!thumbs.has(id)) { const i = new Image(); i.src = `art/${id}-s.jpg`; thumbs.set(id, i.decode().then(() => i)); } return thumbs.get(id); };
async function cover(canvas, p, share, w) {             // draw a picture with only some of its pieces uncovered
  const im = await thumbImg(p.id), a = im.width / im.height, W = a > 1 ? w : w * a * 1.12, H = W / a, r = Math.min(3, devicePixelRatio || 1); canvas.width = W * r; canvas.height = H * r; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  const [c, q] = gridFor(40, a), cut = p.cut ||= makeCut(c, q, a, 77), R = rng(p.w + p.h), order = p.order ||= [...cut.pieces.keys()].map(i => [R(), i]).sort((x, y) => x[0] - y[0]).map(x => x[1]), k = share >= 1 ? cut.n : Math.min(cut.n - 1, Math.floor(share * cut.n));
  const x = canvas.getContext('2d'), sx = canvas.width / cut.BW, sy = canvas.height / cut.BH; x.drawImage(im, 0, 0, canvas.width, canvas.height);
  for (const i of order.slice(k)) { const p = cut.pieces[i]; x.beginPath(); p.out.forEach((o, j) => { const X = (p.x + o[0] + cut.BW / 2) * sx, Y = canvas.height - (p.y + o[1] + cut.BH / 2) * sy; j ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.fillStyle = (p.c + p.r) % 2 ? '#7a566b' : '#714e63'; x.fill(); x.lineWidth = 1.1 * r; x.strokeStyle = '#4a2f41'; x.stroke(); }
  x.lineWidth = .8 * r; x.strokeStyle = '#0005'; strokeCut(x, cut, canvas.width, canvas.height); return { k, n: cut.n };
}

// ---- the secret puzzle ----------------------------------------------------
const SEC_A = 1999 / 1963, secCut = () => secCut.c ||= makeCut(SECRET.cols, SECRET.rows, SEC_A, SECRET.seed);
const secFound = () => piecesFound(Object.keys(store.me.found), [...PICS.slice(0, 32).map(p => 'pic:' + p.id).sort(), ...FEATS.map(f => f[0])], SECRET.cols * SECRET.rows, 99, rng);
const sec3Found = () => piecesFound(Object.keys(store.me.found3), [...MODELS.slice(0, 2).flatMap(q => [0, 1, 2].flatMap(s => Array.from({ length: s + 2 }, (_, j) => `${q.id}:${s}:${j}`))), ...FEATS3.map(f => f[0])], piecesIn('secret3', 0), 41, rng);
function openSecret3() { const g = store.games.secret3 || { v: 1, id: 'secret3', secret: true, kind: 'build', pic: { kind: 'build', id: 'secret3' }, step: 0, cols: 1, rows: piecesIn('secret3', 0), aspect: 1, seed: 77, level: 'classic', guide: 0, t: 0, hints: 0, placed: 0, at: Date.now() }; g.found = sec3Found(); return play(g); }
function drawPiece(c, w) { const r = Math.min(3, devicePixelRatio || 1), x = c.getContext('2d'), p = secCut().pieces[17], s = w * r / 1.75; c.width = c.height = w * r; c.style.width = c.style.height = w + 'px'; for (const [o, k] of [[1.5, '#7a5316'], [0, '#f0bd55']]) { x.beginPath(); p.out.forEach((q, j) => { const X = c.width / 2 + q[0] * s + o * r, Y = c.height / 2 - q[1] * s + o * r; j ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.shadowColor = '#ffc862'; x.shadowBlur = o ? 12 * r : 0; x.fillStyle = k; x.fill(); } }
function openSecret() {
  const g = store.games.secret || { v: 1, id: 'secret', secret: true, kind: 'jigsaw', pic: { kind: 'secret' }, cols: SECRET.cols, rows: SECRET.rows, aspect: SEC_A, seed: SECRET.seed, level: 'classic', guide: 0, t: 0, hints: 0, placed: 0, at: Date.now() }; g.found = secFound(); return play(g);
}
async function drawSecret(c, w, only) {                 // only: one found piece on its own; otherwise the dark board with what you have placed
  const im = await (drawSecret.im ||= (async () => { const i = new Image(); i.src = 'art/secret-s.jpg'; await i.decode(); return i; })()), cut = secCut(), r = Math.min(3, devicePixelRatio || 1), x = c.getContext('2d');
  const path = (p, s, ox, oy) => { x.beginPath(); p.out.forEach((o, j) => { const X = ox + o[0] * s, Y = oy - o[1] * s; j ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); };
  if (only != null) { const s = w * r / 1.75, p = cut.pieces[only]; c.width = c.height = w * r; c.style.width = c.style.height = w + 'px'; x.save(); x.shadowColor = '#ffc862'; x.shadowBlur = 10 * r; path(p, s, c.width / 2, c.height / 2); x.fillStyle = '#ffc862'; x.fill(); x.restore(); x.save(); path(p, s, c.width / 2, c.height / 2); x.clip(); x.drawImage(im, c.width / 2 - (p.x + cut.BW / 2) * s, c.height / 2 - (cut.BH / 2 - p.y) * s, cut.BW * s, cut.BH * s); x.restore(); return; }
  const s = w * r / cut.BW; c.width = w * r; c.height = cut.BH * s; c.style.width = w + 'px'; c.style.height = c.height / r + 'px'; const set = new Set((store.games.secret?.state?.g || []).filter(G => G[3]).flatMap(G => G[4])); x.fillStyle = '#170a12'; x.fillRect(0, 0, c.width, c.height);
  for (const [i, p] of cut.pieces.entries()) { const X = (p.x + cut.BW / 2) * s, Y = (cut.BH / 2 - p.y) * s; if (set.has(i)) { x.save(); path(p, s, X, Y); x.clip(); x.drawImage(im, 0, 0, c.width, c.height); x.restore(); } path(p, s, X, Y); x.lineWidth = r; x.strokeStyle = '#ffc86233'; x.stroke(); }
}
// ---- sets of paintings ------------------------------------------------------
const doneSet = () => new Set(store.list().filter(g => g.done && g.pic.kind === 'art').map(g => g.pic.id));
function setDone(id) {                                  // did this finish complete a set? then it pays once
  const p = PICS.find(q => q.id === id), s = p && SETS.find(q => q.id === p.set); if (!s || store.me.bank['set:' + s.id]) return null; const D = doneSet(); if (!PICS.every(q => q.set !== s.id || D.has(q.id))) return null; store.me.bank['set:' + s.id] = SET_BONUS; return s;
}
function secretBand() {
  const n = secFound().length, all = SECRET.cols * SECRET.rows, g = store.games.secret, placed = g?.placed || 0, clue = FEATS.find(f => !store.me.found[f[0]]), wait = n - placed;
  $('secP').innerHTML = g?.done ? 'You found and placed all ' + all + '. Something in it only shows from the side.' : !n ? 'Finish a puzzle and you’ll find a piece of it. No one will tell you what it shows.' : `<b>${n} of ${all} pieces</b> found${wait > 0 ? `, ${wait} waiting to be placed` : ''}.${clue ? '<br>Clue: ' + clue[1] : ''}`;
  $('secGo').hidden = !n; $('secGo').textContent = g?.done ? 'Look at it' : wait > 0 ? 'Place your pieces' : 'Open it'; drawSecret($('secC'), innerWidth < 720 ? 104 : 180);
  const m3 = sec3Found().length, a3 = piecesIn('secret3', 0), g3 = store.games.secret3, p3 = g3?.placed || 0, c3 = FEATS3.find(f => !store.me.found3[f[0]]), w3 = m3 - p3, I = $('sec3I');
  $('sec3P').innerHTML = g3?.done ? 'You built it. It opens, but not yet.' : !m3 ? 'Finish a building and you’ll find the first pieces of something else.' : `<b>${m3} of ${a3} pieces</b> found${w3 > 0 ? `, ${w3} waiting to be placed` : ''}.${c3 ? '<br>Clue: ' + c3[1] : ''}`; $('sec3Go').hidden = !m3; $('sec3Go').textContent = g3?.done ? 'Look at it' : w3 > 0 ? 'Place your pieces' : 'Open it'; I.src = g3?.done ? 'art/build-secret3.jpg' : 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; I.className = g3?.done ? '' : 'q';
}
function buildBand() {
  const bd = new Set(store.list().filter(g => g.done && g.pic.kind === 'build').map(g => g.pic.id)).size; $('buildN').innerHTML = bd === MODELS.length ? `<b>All ${bd} finished</b>` : bd ? `${bd} of ${MODELS.length} finished` : `${MODELS.length} to build`;
  $('builds').innerHTML = MODELS.map(q => { const L = store.list().filter(g => g.pic.id === q.id), go = L.filter(g => !g.done && g.state).sort((a, b) => b.at - a.at)[0], dn = L.filter(g => g.done).sort((a, b) => b.step - a.step || RANK[b.level] - RANK[a.level])[0]; return `<button class="bd" data-b="${q.id}"${go ? ` data-id="${esc(go.id)}"` : ''}><img src="art/build-${q.id}.jpg" alt=""><span><b>${esc(q.name)}</b><span>${go ? nearly(go) : dn ? `<em>${dn.cols * dn.rows} pieces, ${LEVELS[dn.level].name}</em>` : esc(q.level) + ', ' + piecesIn(q.id, 0) + ' to ' + piecesIn(q.id, 2) + ' pieces'}</span></span></button>`; }).join('');
}

// ---- the interface the game talks to --------------------------------------
const TIPS = { pull: 'Slide a piece out of the drawer onto the table.', turn: 'Tap a piece to turn it.', snap: 'Line the shadow up with its spot and let go.', pick: 'The gold grid shows every piece. Sort them there, or choose what goes in each drawer.', zoom: 'Pinch to zoom. Drag the table to look around.' };
const MOUSE = { pull: 'Drag a piece from the cabinet onto the table.', turn: 'Click a piece to turn it, or press R while you hold it.', pick: 'Sort at the bottom of the cabinet, or choose what goes in each drawer.', zoom: 'Scroll to zoom. Drag the table to look around.' };
const TIPS3 = { pull: 'Slide a piece onto the building.', spin: 'Drag beside the building to turn it.', tower: 'Tap any part to bring it up close.', snap: 'Hold the piece over its spot and let go.', zoom: 'Pinch to zoom.' };
let sayT = 0, tipT = 0, tabR = [], gridR = null, missT = 0;
function say(t, ms = 3200) { const p = $('say').firstElementChild; p.textContent = t; p.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => p.classList.remove('on'), ms); }
function nextTip(wait = 900) {
  clearTimeout(tipT); if (!game.running || game.done) return; const S = game.solid, L = S ? TIPS3 : TIPS, key = k => (S ? '3' : '') + k, k = Object.keys(L).find(k => !P.tips[key(k)] && (k !== 'turn' || game.lv.rot)); if (!k) return;
  tipT = setTimeout(() => { if (game.running && !game.done) { ui.tipOn = k; say(S ? !matchMedia('(pointer:coarse)').matches && k === 'zoom' ? 'Scroll to zoom.' : TIPS3[k] : !matchMedia('(pointer:coarse)').matches && MOUSE[k] || TIPS[k], 6000); } }, wait);
}
let filling = null;
const ui = {
  top: () => view.w >= 900 && view.H >= 480 || view.w > view.H ? 0 : 54,
  store(s) { store.put(s); },
  hud(a, n) { ui.at = [a, n]; $('barI').style.width = a / n * 100 + '%'; },
  goal(q) { const s = $('goal').firstElementChild; if (!q) { s.textContent = ''; return; } if (q.secret != null) { s.innerHTML = `Secret puzzle, <b>${q.secret} of ${q.total} found</b>`; return; } s.innerHTML = `${esc(q.name)}, <b>${q.left} to go</b>`; $('goal').setAttribute('aria-label', `${q.name}, ${q.left} to go. ${ui.at?.join(' of ')} placed. Tap to see where.`); },
  hints(n) { $('hintN').textContent = n; $('hintN').style.display = n ? '' : 'none'; },
  float(t, x, y, hot) { const i = document.createElement('i'); i.textContent = t; if (hot) i.className = 'hot'; i.style.left = Math.max(30, Math.min(view.w - 60, x)) + 'px'; i.style.top = Math.max(70, y - 34) + 'px'; $('floats').append(i); setTimeout(() => i.remove(), 1050); },
  banner(name, pay, part) { const b = $('banner'); b.innerHTML = `<div><h2>${esc(name)}</h2><p>${[pay ? '+' + pay : 'Done', part ? 'and a hint' : ''].filter(Boolean).join(' ')}</p></div>`; clearTimeout(ui.bT); ui.bT = setTimeout(() => { b.innerHTML = ''; }, 2150); },
  busy(b) { $('game').classList.toggle('busy', b); if (b) $('look').hidden = true; },
  firstSize(s) { const k = s.size ?? s.cols * s.rows; if (store.me.sizes[k]) return false; store.me.sizes[k] = 1; store.saveMe(); return true; },
  keep(s) { if (s.pic.kind === 'art' && !store.owns(s.pic.id)) { store.me.own[s.pic.id] = 0; store.saveMe(); } },
  undo(b) { $('undo').disabled = !b; },
  toast: t => say(t),
  focus(name) { $('unfocus').hidden = !name; $('unfocus').querySelector('span').textContent = name || ''; },
  rest() { if (!P.tips.rest) { P.tips.rest = 1; store.savePrefs(); say('It waits here until you pick it up again.', 3200); } },
  miss() { if (!P.tips.rest) { P.tips.rest = 1; store.savePrefs(); missT = Date.now(); return say('Not that spot. The piece waits here until you want it.', 3600); } if (Date.now() - missT > 5000) { missT = Date.now(); say('Not that spot. Look for the same pattern.', 1900); } },
  shutNote() { if (P.tips.again) return; P.tips.again = 1; store.savePrefs(); setTimeout(() => { if (game.running && !game.done && game.open === -1 && !game.hold) say('Tap the drawer when you want another piece.', 4200); }, 1100); },
  tip(k) { const q = (game.solid ? '3' : '') + k; if (!P.tips[q]) { P.tips[q] = 1; store.savePrefs(); if (ui.tipOn === k) $('say').firstElementChild.classList.remove('on'); nextTip(2600); } },
  poke() { $('look').hidden = true; $('eye').setAttribute('aria-pressed', false); },
  tabs(g) {
    if (!$('allTab')) $('tabs').innerHTML = `<button id="allTab" aria-label="See every piece">${icon('<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>')}</button>` + [0, 1, 2, 3, 4].map(k => `<button class="tab" data-k="${k}"><span class="kn"></span><span class="ct"></span></button>`).join('');
    $('allTab').classList.toggle('open', g.open === 'all'); 
    document.querySelectorAll('.tab').forEach((b, k) => { const d = g.drawers[k], n = d.list.length; b.classList.toggle('open', g.open === k); b.classList.toggle('zero', !n); b.children[1].textContent = n; b.title = d.name; b.setAttribute('aria-label', d.name + ', ' + n + ' pieces'); const c = n && d.rule?.t === 'col' ? g.vivid(d.list) : null; c ? b.style.setProperty('--c', c) : b.style.removeProperty('--c'); });
    const cov = g.open === 'all' && g.small && !g.land; $('tools').style.opacity = cov ? 0 : ''; $('tools').style.pointerEvents = cov ? 'none' : ''; $('goal').style.visibility = g.land && g.open === 'all' ? 'hidden' : '';
    place(g); trayUI(g); requestAnimationFrame(measure);
  },
  tray(T, o, g) {
    const el = $('tray'); if (!T) { el.hidden = true; return; } el.hidden = false; const W = T.w * o;
    el.style.cssText = `top:${T.y}px;height:${T.h}px;width:${T.w}px;` + (g.left ? `left:${T.tw - (T.w - W)}px;clip-path:inset(0 0 0 ${T.w - W}px)` : `left:${T.x}px;clip-path:inset(0 ${T.w - W}px 0 -20px)`);
    $('secs').style.transform = `translateY(${-g.scroll}px)`;
  },
  tabAt(k) { const r = tabR[k]; return r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : { x: view.w, y: view.H / 2 }; },
  tabHit(x, y) { const L = game.left, hit = r => r && y > r.y - 3 && y < r.y + r.h + 3 && (L ? x < r.x + r.w + 8 : x > r.x - 8); if (hit(gridR)) return 9; for (let k = 0; k < tabR.length; k++) if (hit(tabR[k])) return k; return -1; },
  hot(k) { if (ui.h === k) return; ui.h = k; document.querySelectorAll('.tab').forEach((b, j) => b.classList.toggle('hot', j === k)); $('allTab')?.classList.toggle('hot', k === 9); if (k >= 0) sound.tick(); },
  bump(k) { const b = document.querySelectorAll('.tab')[k]; if (!b) return; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); },
  sel(n) { $('game').classList.toggle('picking', n > 0); trayUI(game); if (n === 1) say('Tap a drawer to move it there.'); },
  finishing() { $('game').classList.add('fin'); clearTimeout(tipT); $('look').hidden = true; $('say').firstElementChild.classList.remove('on'); },
  win(g, again) {
    if (g.save.secret) { const w = $('win'); w.innerHTML = '<div class="hd"><h2>' + (g.solid ? 'The secret build' : 'The secret picture') + '</h2></div><p class="sm">' + (g.solid ? 'Every piece found, every piece placed. There is a keyhole. You don’t have the key yet, so keep it safe.' : 'Every piece found, every piece placed. It isn’t finished showing you things yet. Drag it all the way round and look from the side.') + '</p><div class="row"><button class="go" id="wNext">Back to your puzzles</button></div>'; w.hidden = false; $('wNext').onclick = goHome; game.winH = w.offsetHeight; game.goal = game.showGoal(); return; }
    const s = g.save, m = nameOf(s), w = $('win'), before = again ? 0 : Math.max(0, store.bal() - s.pts), target = wish(), won = settle(), B = s.pic.kind === 'build', held = B ? sec3Found : secFound, old = new Set(held()); if (!again) B ? store.find3(s) : store.find(s); const sec = held().filter(i => !old.has(i)), whole = again ? null : setDone(s.pic.id); if (won.length || !again) store.saveMe(); const has = held().length, all = B ? piecesIn('secret3', 0) : SECRET.cols * SECRET.rows;
    const T = s.tally || {}, bits = Object.entries(T).filter(e => e[1]).map(([k, v]) => `${k.startsWith('First') ? 'New&nbsp;size' : k} <b>${v}</b>`).join(' &nbsp; '), size = B ? s.step : COUNTS.indexOf(s.size ?? s.cols * s.rows), up = B ? size < 2 && piecesIn(s.pic.id, size + 1) : size >= 0 && COUNTS[size + 1], news = up && !store.me.sizes[B ? s.pic.id + '-' + (size + 1) : up];
    const pr = target ? priceOf(target.id) : 0, now = target ? (won.includes(target) ? pr : Math.min(pr, store.bal())) : 0;
    w.innerHTML = `<div class="hd"><h2>${again ? esc(m.title) : 'Finished!'}</h2><span class="pts">+${again ? s.pts : 0}</span></div>
      <p class="sm">${g.n} pieces, ${clock(s.t)}, ${LEVELS[s.level].name}${s.hints ? '' : ', no hints'}${again || !bits ? '' : `<br>${bits}`}</p>
      ${target && !again ? `<div class="un"><canvas></canvas><div><b id="unT">${esc(target.title)}</b><p class="sm" id="unP"></p></div></div>` : `<p class="sm">${B ? 'Drag to walk around it.' : 'Drag the picture to look inside it.'}</p>`}
      ${whole ? `<div class="sd"><b>${esc(whole.name)}: every painting finished</b><span class="sm">+${SET_BONUS} points</span></div>` : ''}
      ${sec.length ? `<button class="sf" id="wSec"><canvas></canvas><span><b>${sec.length > 1 ? sec.length + ' secret pieces' : 'A secret piece'}</b><span class="sm">${has} of ${all} found. Tap to place ${sec.length > 1 ? 'them' : 'it'}.</span></span></button>` : ''}
      <div class="row"><button class="go" id="wNext">Next puzzle</button>${up ? `<button class="alt" id="wUp">Try ${up} pieces${news ? `<br><small style="color:var(--gold)">+${up} first time</small>` : ''}</button>` : `<button class="alt" id="wAgain">Play again</button>`}</div>`; w.hidden = false;
    if (sec.length) { B ? drawPiece(w.querySelector('.sf canvas'), 54) : drawSecret(w.querySelector('.sf canvas'), 54, sec[0]); $('wSec').onclick = () => { game.leave(); B ? openSecret3() : openSecret(); }; }
    const c = w.querySelector('.un canvas'), line = v => { const e = $('unP'); if (e) e.innerHTML = v >= pr ? '<b>It’s yours!</b>' + (won.length > 1 ? ' So is ' + esc(won[1].title) + '.' : '') : `<b>${pr - v} points</b> until it’s yours`; };
    requestAnimationFrame(() => { game.winH = w.offsetHeight; if (game.done) game.goal = game.showGoal(); setTimeout(() => { if (w.hidden || Math.abs(w.offsetHeight - game.winH) < 8) return; game.winH = w.offsetHeight; game.goal = game.showGoal(); }, 500); });
    if (!again) {                                       // count the points up while pieces lift off the next picture
      const el = w.querySelector('.pts'), t0 = performance.now(), dur = game.reduced ? 1 : Math.min(2600, 900 + s.pts * 3); let last = -1;
      const step = async t => { if (w.hidden) return; const f = Math.min(1, (t - t0) / dur), e = 1 - (1 - f) ** 2; el.textContent = '+' + Math.round(s.pts * e); if (target) { const v = Math.round(Math.min(before, pr) + (now - Math.min(before, pr)) * e); line(v); const r = await cover(c, target, v / pr, innerWidth < 720 ? 74 : 120); if (r.k !== last) { if (last >= 0) sound.coin(r.k); last = r.k; } } if (f < 1) requestAnimationFrame(step); else if (won.length) sound.open(); }; requestAnimationFrame(step);
    }
    $('wNext').onclick = () => { if (won.length) { const id = won[0].id; goHome(); return openSetup({ kind: 'art', id }); } if (B) { goHome(); const q = MODELS.find(q => !store.list().some(g => g.done && g.pic.id === q.id)); return q ? openSetup({ kind: 'build', id: q.id }) : null; } const go = store.list().filter(q => !q.done && q.state && q.placed && q.pic.kind !== 'box').sort((a, b) => b.at - a.at)[0]; if (go && !again) return jump(go.id); const mine = PICS.filter(p => store.owns(p.id) && p.id !== s.pic.id), fresh = mine.filter(p => !Object.values(store.games).some(q => q.pic.id === p.id)), L = fresh.length ? fresh : mine; goHome(); openSetup({ kind: 'art', id: L[Math.floor(Math.random() * L.length)].id }); };
    const more = () => { goHome(); openSetup(s.pic); }; if ($('wAgain')) $('wAgain').onclick = more; if ($('wUp')) $('wUp').onclick = () => { if (B) { goHome(); return openSetup(s.pic, null, size + 1); } P.count = size + 1; store.savePrefs(); if (s.pic.kind === 'photo') more(); else { goHome(); openSetup(s.pic); } };
  }
};
function place(g) {                                     // keep the goal over the open table, not over the cabinet
  const G = $('goal'), side = g.open !== -1 && g.T && !g.tucks || g.land && g.open !== -1 && g.T ? g.T.w + g.T.tw : 0, far = g.wide ? 14 : 8, near = g.wide ? 276 : 60, on = g.wide || g.land;
  G.style.left = on ? (g.left ? side + far : near) + 'px' : ''; G.style.right = on ? (g.left ? near : side + far) + 'px' : '';
}
function measure() { const g = $('stage').getBoundingClientRect(), box = b => { const r = b.getBoundingClientRect(); return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height }; }; tabR = [...document.querySelectorAll('.tab')].map(box); gridR = $('allTab') ? box($('allTab')) : null; }
let trayKey = '';
const FUNNEL = icon('<path d="M4 6h16l-6.200 7v5l-3.600 1.800V13z"/>');
function trayUI(g) {
  $('unfocus').classList.toggle('off', g.open === 'all' && !g.wide);
  const k = g.open === -1 ? g.lastOpen : g.open, all = k === 'all'; const key = [k, g.sel.size, filling?.k, g.drawers.map(d => d.name + d.list.length), g.T?.w, g.T?.unit].join(); if (key === trayKey) return; trayKey = key;
  $('trayTop').hidden = all; $('secs').hidden = !all; $('trayBot').hidden = !all && !filling; $('trayBot').className = filling ? 'wrap' : '';
  if (!all && g.drawers[k]) { const i = $('dname'); if (document.activeElement !== i) i.value = g.drawers[k].name; }
  if (all) $('secs').innerHTML = g.drawers.map((d, j) => `<h3 style="top:${g.sec?.[j] ?? 0}px">${esc(d.name)}<i>${d.list.length}</i><button data-f="${j}" aria-label="Choose what goes in ${esc(d.name)}">${FUNNEL}Fill</button></h3>`).join('');
  $('trayBot').innerHTML = filling ? `<b>Put in ${esc(g.drawers[filling.k].name)}</b>` + filling.rules.map((r, j) => `<button data-r="${j}">${r.col ? `<u style="background:${r.col}"></u>` : ''}${esc(r.label)}</button>`).join('') + `<button class="no" data-a="nofill">Cancel</button>`
    : g.sel.size ? `<b>${g.sel.size} picked</b>${g.solid ? '' : '<button class="pri" data-a="table">Put on table</button>'}<button data-a="clear">Clear</button>` : `<b>Sort</b>${g.solid ? '<button class="pri" data-s="parts">Parts</button><button data-s="colour">Color</button>' : '<button class="pri" data-s="edges">Edges</button><button data-s="colour">Color</button><button data-s="shape">Shape</button>'}<button class="no" data-s="mix">Mix</button>`;
}
function askFill(k) { filling = filling?.k === k ? null : { k, rules: game.rules() }; trayUI(game); }

// ---- home -----------------------------------------------------------------
const localDay = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const nearly = g => { if (g.pic.kind === 'box') return boxLeft(g); const n = g.cols * g.rows, left = n - (g.placed || 0); return !g.placed ? n + ' pieces, ' + LEVELS[g.level].name : left <= n * .25 ? 'Only ' + left + ' left' : g.placed + ' of ' + n + ' placed'; };
function home() {
  const n = localDay(); day = n < 20812 ? PICS[(n * 11 + 18) % 32] : PICS[(n * 11 + 5) % (n < 20818 ? 60 : PICS.length)]; const id = 'day' + n, s = store.games[id]; settle();
  $('dayLine').textContent = 'Today’s puzzle, ' + new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  $('dayTitle').textContent = day.title; $('dayBy').textContent = day.artist + ', ' + day.year;
  $('dayGo').textContent = s?.done ? 'See it finished' : s?.placed ? 'Keep going' : 'Play'; $('dayMore').hidden = !!s && !s.done; $('dayMore').textContent = s?.done ? 'Play again' : 'Choose pieces';
  const w = wish(); $('nextBand').hidden = !w;
  if (w) { const pr = priceOf(w.id), b = store.bal(); $('nextT').textContent = w.title; $('nextP').innerHTML = `Your next picture. <b>${pr - b} points</b> to go.`; cover($('nextC'), w, b / pr, innerWidth < 720 ? 150 : 230); }
  secretBand(); buildBand(); boxes.band(); const G = store.list().sort((a, b) => b.at - a.at), go = G.filter(g => !g.done && g.state), dn = G.filter(g => g.done);
  $('goingBand').hidden = !go.length;
  $('going').innerHTML = go.map(g => { const m = nameOf(g), t = g.cols * g.rows; return `<div class="card"><button data-id="${esc(g.id)}"><img src="${esc(thumbOf(g))}" alt=""><span style="color:inherit"><b>${esc(m.title)}</b><span>${nearly(g)}</span><div class="bar"><i style="width:${(g.placed || 0) / t * 100}%"></i></div></span></button><button class="rm" data-rm="${esc(g.id)}" aria-label="Remove">${X}</button></div>`; }).join('');
  const best = {}; for (const g of dn) if (g.pic.kind === 'art') { const b = best[g.pic.id], q = [RANK[g.level], g.cols * g.rows]; if (!b || q[0] > b.q[0] || q[0] === b.q[0] && q[1] > b.q[1]) best[g.pic.id] = { q, g }; }
  const solo = new Set(SETS.filter(s => new Set(PICS.filter(p => p.set === s.id).map(p => p.artist)).size === 1).map(s => s.id));      // one artist: show the year instead of the same name again
  const wall = p => { const b = best[p.id], own = store.owns(p.id); return `<button class="pic${own ? '' : ' locked'}${p === w ? ' want' : ''}" data-p="${p.id}"><span class="fr ${b ? b.g.level : ''}"><img loading="lazy" src="art/${p.id}-s.jpg" width="${Math.round(520 * Math.min(1, p.w / p.h))}" height="${Math.round(520 * Math.min(1, p.h / p.w))}" alt="">${own ? '' : `<span class="lk"><span>${p === w ? 'Next' : LOCK + priceOf(p.id)}</span></span>`}</span><span style="color:inherit"><b>${esc(p.title)}</b><span>${esc(solo.has(p.set) ? p.year : p.artist)}</span>${b ? `<span class="best">${b.q[1]} pieces, ${LEVELS[b.g.level].name}${b.g.hints ? '' : ', no hints'}</span>` : ''}</span></button>`; };
  const ph = dn.filter(g => g.pic.kind === 'photo').map(g => `<button class="pic" data-id="${esc(g.id)}"><span class="fr ${g.level}"><img src="${esc(g.pic.thumb)}" alt=""></span><span style="color:inherit"><b>Your photo</b><span class="best">${g.cols * g.rows} pieces, ${LEVELS[g.level].name}</span></span></button>`).join('');
  const rank = p => best[p.id] ? 1 : store.owns(p.id) ? 0 : p === w ? 2 : 3 + priceOf(p.id), shelf = (id, name, note, html) => `<section class="band shelf" id="set-${id}"><header><h2>${esc(name)}</h2><span>${note}</span><button data-go="-1" aria-label="Back">${icon('<path d="M15 5l-7 7 7 7"/>')}</button><button data-go="1" aria-label="More">${icon('<path d="M9 5l7 7-7 7"/>')}</button></header><div class="rail">${html}</div></section>`, keep = [...document.querySelectorAll('.shelf')].map(e => [e.id, e.querySelector('.rail').scrollLeft]);
  $('sets').innerHTML = (ph ? shelf('photos', 'Your photos', '', ph) : '') + SETS.map(s => { const L = PICS.filter(p => p.set === s.id).sort((a, b) => rank(a) - rank(b)), k = L.filter(p => best[p.id]).length; return shelf(s.id, s.name, k === L.length ? '<b>All ' + k + ' finished</b>' : k ? k + ' of ' + L.length + ' finished' : L.length + ' paintings', L.map(wall).join('')); }).join('');
  for (const [id, x] of keep) { const e = document.getElementById(id); if (e) e.querySelector('.rail').scrollLeft = x; } arrows();
  const po = store.photoOpen(); $('own').classList.toggle('lock', !po); $('ownP').textContent = po ? 'Pick any picture and cut it into pieces.' : 'Finish any one puzzle to open this. Even a 12-piece one counts.';
}
const arrows = () => document.querySelectorAll('.shelf').forEach(e => { const r = e.querySelector('.rail'); e.classList.toggle('more', r.scrollWidth > r.clientWidth + 8); });
addEventListener('resize', arrows);
// the picture of the day, half built, with a few pieces hovering over it
const poster = {
  on: false,
  async show() {
    const id = day.id, view = flat.view; $('hero').prepend(canvas); if (this.id !== id || !this.cut) { canvas.classList.remove('on'); const art = await artOf(id); if (!$('game').hidden) return; const [c, r] = gridFor(48, art.image.width / art.image.height), cut = this.cut = makeCut(c, r, art.image.width / art.image.height, 5); this.id = id; view.setPuzzle(cut, art); view.guide.value = .1;
      const R = rng(9), ids = [...cut.pieces.keys()].sort(() => R() - .5).slice(0, Math.round(cut.n * .2)); this.up = new Map(ids.map((i, k) => { const p = cut.pieces[i], away = k % 3 === 0; return [i, { z: .9 + R() * 2.4, a: (R() - .5) * 1.1, tx: (R() - .5) * .9, ty: (R() - .5) * .9, w: .5 + R() * .6, f: R() * 6, dx: away ? (R() - .5) * 1.6 : 0, dy: away ? R() * 1.2 : 0 }]; })); }
    this.on = true; this.size(); if (!this.raf) this.tick(0); canvas.classList.add('on');
  },
  size() { const h = $('hero'), view = flat.view; if (!this.on) return; const w = h.clientWidth, H = h.clientHeight, C = this.cut; view.size(w, H); const ppu = Math.min(w * 1.02 / (C.BW + 1), H * .74 / (C.BH + 1)) * (w > 700 ? 1.3 : 1.06); Object.assign(view.c, { x: w > 700 ? -w * .17 / ppu : 0, y: -(w > 700 ? .02 : .085) * H / ppu, ppu, ox: 0, oy: 0 }); },
  tick(ts) {
    poster.raf = requestAnimationFrame(poster.tick); const s = poster; if (!s.on || document.hidden || $('home').scrollTop > $('hero').clientHeight * .85) return; if (s.f = !s.f) return;
    const view = flat.view, t = game?.reduced ? 2 : ts / 1000, C = s.cut, D = view.data; view.c.yaw = Math.sin(t * .23) * .22; view.c.pitch = .52 + Math.sin(t * .31) * .05; view.aim();
    C.pieces.forEach((p, i) => { const u = s.up.get(i), q = i * 12; D.fill(0, q, q + 12); D[q] = p.x; D[q + 1] = p.y; D[q + 6] = 1; D[q + 8] = -1; if (u) { const b = Math.sin(t * u.w + u.f); D[q] += u.dx; D[q + 1] += u.dy; D[q + 2] = u.z + b * .22; D[q + 3] = u.a + b * .07; D[q + 4] = u.tx + b * .1; D[q + 5] = u.ty + Math.cos(t * u.w + u.f) * .1; } });
    view.holding = false; view.setTray(null); view.draw();
  },
  hide() { this.on = false; this.cut = null; }
};

// ---- setup ----------------------------------------------------------------
const SHAPES = { full: 'Whole', tall: 'Tall', square: 'Square', wide: 'Wide' };
async function openSetup(pic, img, step) {
  const B = pic.kind === 'build'; $('num').max = B ? 2 : 8;
  setup = { step, pic, img, shape: 'full', z: 1, ox: .5, oy: .5, seed: Math.floor(Math.random() * 2 ** 31) }; const m = nameOf({ pic });
  $('sTitle').textContent = m.title; $('sBy').textContent = m.artist ? m.artist + ', ' + m.year + (m.at ? '. ' + m.at : '') : ''; $('sBy').hidden = !m.artist; $('crop').hidden = !img; $('zoom').value = 1;
  const d = pic.kind !== 'photo' && Object.values(store.games).filter(g => g.done && g.pic.id === pic.id).sort((a, b) => b.at - a.at)[0]; $('seeDone').hidden = !d; $('seeDone').textContent = B ? 'Look at your finished one' : 'Look at the finished picture'; s_lock(pic); $('seeDone').onclick = () => { closeSheets(); play(d); };
  $('num').value = B ? step ?? (P.bstep?.[pic.id] ?? 0) : P.count ?? (innerWidth < 720 ? 2 : 3); if (B) { $('sBy').textContent = modelOf(pic.id).where; $('sBy').hidden = false; } $('setup').hidden = false;
  if (!img) { const im = new Image(); im.src = B ? `art/build-${pic.id}.jpg` : `art/${pic.id}-s.jpg`; try { await im.decode(); } catch { } if (setup?.pic !== pic) return; setup.img = im; if (!B) artOf(pic.id).catch(() => { }); }
  setupUI();
}
function s_lock(pic) {
  const own = pic.kind !== 'art' || store.owns(pic.id) || setup.day || pic.id === day?.id, st = $('start'); setup.locked = !own; for (const e of [$('num').parentNode, $('lev').parentNode]) e.hidden = !own;
  if (own) st.textContent = 'Start puzzle'; else { const w = wish(), pr = priceOf(pic.id), b = store.bal(); st.textContent = w?.id === pic.id ? pr - b + ' points to go' : 'Uncover this one next'; }
}
const L3 = { relaxed: 'The building shows soft colors to match, and pieces glow when they fit.', classic: 'The building shows faint colors to match.', expert: 'A plain white building with no lines to follow.' };
function setupBuild(s) {
  s.step = +$('num').value; const n = piecesIn(s.pic.id, s.step), key = s.pic.id + '-' + s.step, old = store.list().some(g => g.done && g.pic.id === s.pic.id && g.step >= s.step && RANK[g.level] >= RANK[P.level]); $('numV').textContent = n; $('lev').innerHTML = Object.entries(LEVELS).map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === P.level}">${v.name}</button>`).join(''); $('levT').textContent = L3[P.level];
  $('pay').innerHTML = old ? 'You’ve finished this one at this size, so it pays less. Go bigger or harder for full points.' : `Worth about <b>${worthBuild(n, P.level)}</b> points${store.me.sizes[key] ? '' : `, plus <b>${stepBonus(n)}</b> the first time`}.`; s.again = old;
  const c = $('pv'), h = Math.max(190, innerHeight * .4), w = h * .88, r = Math.min(3, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; c.style.borderRadius = '14px'; c.getContext('2d').drawImage(s.img, 0, 0, c.width, c.height);
}
function setupUI() {
  const s = setup; if (!s?.img) return; if (s.pic.kind === 'build') return setupBuild(s); $('pv').style.borderRadius = ''; const iw = s.img.width, ih = s.img.height, A = { full: Math.max(.5, Math.min(2, iw / ih)), tall: 3 / 4, square: 1, wide: 4 / 3 }[s.shape];
  s.aspect = s.pic.kind === 'art' ? PICS.find(p => p.id === s.pic.id).w / PICS.find(p => p.id === s.pic.id).h : A;
  [s.cols, s.rows] = gridFor(COUNTS[$('num').value], s.aspect); const n = s.cols * s.rows; $('numV').textContent = n;
  s.cut = makeCut(s.cols, s.rows, s.aspect, s.seed);
  $('shape').innerHTML = Object.entries(SHAPES).map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === s.shape}">${v}</button>`).join('');
  $('lev').innerHTML = Object.entries(LEVELS).map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === P.level}">${v.name}</button>`).join('');
  const px = Math.min((innerWidth - 80) / s.cols, (innerHeight - 140) / s.rows); $('levT').textContent = LEVELS[P.level].text + (px < 27 ? ' These pieces are small for this screen, so expect to zoom in.' : ''); payLine(s, n); if (s.locked) { const p = PICS.find(q => q.id === s.pic.id), sm = $('pv'); sm.style.borderRadius = '3px'; cover(sm, p, store.bal() / priceOf(p.id), Math.min(innerWidth - 36, 420, innerHeight * .46)); } else drawPv();
}
const again = (s, n) => s.pic.kind === 'art' && Object.values(store.games).some(g => g.done && g.pic.id === s.pic.id && g.cols * g.rows >= n && RANK[g.level] >= RANK[P.level]);
function payLine(s, n) {
  const first = !store.me.sizes[COUNTS[$('num').value]] ? ` plus <b>${stepBonus(n)}</b> for your first ${n}` : ''; $('pay').innerHTML = again(s, n) ? 'You’ve finished this one at this size, so it pays less. Go bigger or harder for full points.' : `Worth about <b>${worth(s.cols, s.rows, P.level)}</b> points${first}.`;
}
function cropRect(s) { const iw = s.img.width, ih = s.img.height; let w = iw, h = iw / s.aspect; if (h > ih) { h = ih; w = ih * s.aspect; } w /= s.z; h /= s.z; return [(iw - w) * s.ox, (ih - h) * s.oy, w, h]; }
function drawPv() {
  const s = setup, c = $('pv'), mw = Math.min(innerWidth, 560) - 36, mh = Math.max(170, innerHeight * (s.pic.kind === 'photo' ? .30 : .36)); let w = mw, h = w / s.aspect; if (h > mh) { h = mh; w = h * s.aspect; } const r = Math.min(3, devicePixelRatio || 1); c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px';
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.img, ...(s.pic.kind === 'photo' ? cropRect(s) : [0, 0, s.img.width, s.img.height]), 0, 0, c.width, c.height); const lw = Math.max(1, Math.min(2.2, w / s.cols / 22)) * r;
  x.lineJoin = 'round'; x.lineWidth = lw; x.save(); x.translate(lw * .6, lw * .6); x.strokeStyle = '#ffffff66'; strokeCut(x, s.cut, c.width, c.height); x.restore(); x.strokeStyle = '#1a0a12b0'; strokeCut(x, s.cut, c.width, c.height);
}
async function begin() {
  const s = setup; if (!s?.img) return; if (s.pic.kind === 'build') { closeSheets(); return play({ v: 1, id: 'b' + Date.now().toString(36), kind: 'build', pic: { ...s.pic }, step: s.step, cols: 1, rows: piecesIn(s.pic.id, s.step), aspect: 1, seed: s.seed, level: P.level, size: s.pic.id + '-' + s.step, day: 0, again: s.again, guide: P.level === 'expert' ? 0 : null, help: P.help, t: 0, hints: 0, placed: 0, at: Date.now() }); } if (s.locked) { store.me.wish = s.pic.id; store.saveMe(); closeSheets(); home(); $('nextBand').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } const id = s.day ? 'day' + s.day : 'g' + Date.now().toString(36), g = { v: 1, id, pic: { ...s.pic }, cols: s.cols, rows: s.rows, aspect: s.aspect, seed: s.seed, level: P.level, size: COUNTS[$('num').value], kind: 'jigsaw', day: s.day || 0, again: again(s, s.cols * s.rows), guide: P.level === 'expert' ? 0 : P.guide, help: P.help, t: 0, hints: 0, placed: 0, at: Date.now() };
  if (s.pic.kind === 'photo' && !s.pic.key) {
    const [x, y, w, h] = cropRect(s), k = Math.min(1, 2048 / Math.max(w, h)), mk = k => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s.img, x, y, w, h, 0, 0, c.width, c.height); return c; };
    const blob = await new Promise(r => mk(k).toBlob(r, 'image/jpeg', .93)); g.pic = { kind: 'photo', key: id, title: s.pic.title, thumb: mk(260 / Math.max(w, h)).toDataURL('image/jpeg', .8) }; await photos.put(id, blob);
  } else if (s.pic.kind === 'photo') { const b = await photos.get(s.pic.key); if (b) { g.pic.key = id; await photos.put(id, b); } }
  closeSheets(); play(g);
}

// ---- moving between screens -----------------------------------------------
let loadT;
function veil(on, text, f) { const l = $('load'); if (on) { clearTimeout(loadT); l.classList.remove('off'); $('loadT').textContent = text; $('loadB').style.width = (f ?? .06) * 100 + '%'; } else { $('loadB').style.width = '100%'; l.classList.add('off'); } }
async function play(save) {
  if (save.pic.kind === 'box') return playBox(save); boxes.hide();
  sound.wake(); const slow = setTimeout(() => veil(true, 'Cutting the pieces'), 120);
  try {
    const art = await artFor(save, f => { $('loadB').style.width = 6 + f * 80 + '%'; }); veil(true, 'Cutting the pieces', .9); await new Promise(r => setTimeout(r, 30));
    poster.hide(); use(save.pic.kind === 'build'); $('home').hidden = true; $('game').hidden = false; $('win').hidden = true; $('peek').hidden = true; $('game').classList.remove('fin', 'busy', 'picking'); $('game').classList.toggle('sec', !!save.secret); { const b = save.pic.kind === 'build'; $('game').classList.toggle('solid', b); $('look').querySelector('label span').textContent = b ? 'Colors underneath' : 'Picture underneath'; $('whole').textContent = b ? 'Show it finished' : 'Show the whole picture'; $('whole').hidden = !!save.secret && b; } ui.focus(null); filling = null; $('look').hidden = true; $('stage').append(canvas); canvas.classList.add('on'); trayKey = ''; ui.undo(false);
    view.size($('stage').clientWidth, $('stage').clientHeight); view.setMat(MATS[P.mat][1]); shape(); game.left = P.left; game.reopen = P.reopen; $('game').classList.toggle('left', P.left); if (game.solid !== undefined || save.pic.kind === 'build') { veil(true, 'Cutting the building', .92); await new Promise(r => setTimeout(r, 30)); } game.load(save, art); ui.hints(save.hl); $('peek').firstElementChild.src = art.image.url || art.image.src; $('peek').firstElementChild.alt = nameOf(save).title;
    measure(); if (!save.done) { game.persist(); if (game.wide || !game.placed()) setTimeout(() => { if (game.running && game.open === -1 && !game.done && game.drawers.some(d => d.list.length)) game.toggle(game.wide ? 'all' : game.drawers.findIndex(d => d.list.length)); }, 500); nextTip(1700); }
  } catch (e) { console.error(e); alertSay(save.pic.kind === 'photo' ? 'That photo is saved on another device, so it can’t be opened here.' : 'That picture did not load. Check your connection and try again.'); goHome(); }
  clearTimeout(slow); veil(false);
}
function alertSay(t, ms = 4600) { $('home').append($('say')); $('say').style.position = 'fixed'; say(t, ms); clearTimeout(ui.aT); ui.aT = setTimeout(() => { $('game').append($('say')); $('say').style.position = ''; }, ms + 400); }
const jump = id => { const g = store.games[id]; if (!g || g === game.save) return closeSheets(); closeSheets(); game.leave(); play(g); };
function shape() { const w = view.w, h = view.H, wide = w >= 900 && h >= 480; $('game').classList.toggle('wide', wide); $('game').classList.toggle('land', !wide && w > h); }
function goHome() { const was = game.running && !game.done && game.save; game.leave(); if (was) alertSay('Saved. ' + (was.pic.kind === 'box' ? 'The box stays just as you left it.' : was.placed ? was.placed + ' of ' + was.cols * was.rows + ' placed.' : 'It’s under Keep going.'), 2200); use(false); boxes.hide(); $('game').hidden = true; $('home').hidden = false; home(); poster.show().catch(() => { }); }
function closeSheets() { $('setup').hidden = $('prefs').hidden = true; }

function prefsUI() {
  $('mats').innerHTML = Object.entries(MATS).map(([k, [n, c]]) => `<button data-k="${k}" aria-label="${n}" aria-pressed="${k === P.mat}" style="background:${c} url(tex/felt.jpg) center/200px;background-blend-mode:multiply"></button>`).join('');
  const inG = !$('game').hidden; $('jumpW').hidden = !inG; $('inGame').style.display = inG ? 'grid' : 'none'; $('prefH').textContent = inG ? 'Your puzzles' : 'Your table';
  if (inG) { const L = store.list().filter(g => !g.done && g.state).sort((a, b) => (b === game.save) - (a === game.save) || b.at - a.at); $('jump').innerHTML = L.map(g => `<button data-j="${esc(g.id)}" class="${g === game.save ? 'now' : ''}"><img src="${esc(thumbOf(g))}" alt="">${esc(nameOf(g).title)}<span>${g === game.save ? 'On the table' : nearly(g)}</span></button>`).join('') + '<button data-j="new"><div class="new">New puzzle</div></button>'; $('savedL').textContent = 'Everything saves by itself after each move. Tap a puzzle to switch to it.'; }
  $('pSound').setAttribute('aria-pressed', P.sound); $('pLeft').setAttribute('aria-pressed', P.left); $('pOpen').setAttribute('aria-pressed', !!P.reopen);
}

async function boot(state) {
  const url = async u => imageOf(await blobOf(u)); const [pics, sets, felt, wood] = await Promise.all([fetch('art/pictures.json').then(r => r.json()), fetch('art/sets.json').then(r => r.json()), url('tex/felt.jpg'), url('tex/walnut.jpg')]); PICS = pics; SETS = sets; setPictures(pics); $('loadB').style.width = '40%';
  canvas = document.createElement('canvas'); $('hero').prepend(canvas); mats = { felt, wood }; view = flat.view = new View(canvas, mats); view.setMat(MATS[P.mat][1]); sound.on = P.sound; game = flat.game = new Game(view, ui, $('stage')); window.snugReady = true; window.snug = { piecesIn, get game() { return game; }, get view() { return view; }, openSecret, openSecret3, secFound, boxes, store, ui, play, wish, settle, home };
  store.catchUp(); home(); store.connect(() => { if ($('game').hidden && $('bx').hidden) home(); });
  new ResizeObserver(() => { if (!$('game').hidden) { view.w = $('stage').clientWidth; view.H = $('stage').clientHeight; shape(); game.resize($('stage').clientWidth, $('stage').clientHeight); measure(); } else if (!$('bx').hidden) boxes.resize(); else poster.size(); }).observe(document.body);
  if (state?.open && store.games[state.open]) { await play(store.games[state.open]); return; }
  await poster.show().catch(e => console.error(e)); veil(false);
}

// ---- puzzle boxes ---------------------------------------------------------
const boxes = makeBoxScreen({ esc, clock, wish, settle, cover, priceOf, play: s => play(s), goHome: () => goHome() });
async function playBox(save) {
  sound.wake(); const slow = setTimeout(() => veil(true, 'Fetching the box'), 120);
  try { poster.hide(); if (game?.running) game.leave(); $('home').hidden = true; $('game').hidden = true; const b = await boxes.show(save, canvas, flat); view = b.view; game = b.game; view.setMat(MATS[P.mat][1]); await new Promise(r => setTimeout(r, 30)); boxes.start(save); } catch (e) { console.error(e); goHome(); alertSay('That box did not load. Check your connection and try again.'); }
  clearTimeout(slow); veil(false);
}

// ---- wiring ---------------------------------------------------------------
$('dayGo').onclick = () => { const id = 'day' + localDay(), s = store.games[id]; if (s) return play(s); const a = day.w / day.h, [c, r] = gridFor(COUNTS[P.count ?? (innerWidth < 720 ? 2 : 3)], a); play({ v: 1, id, pic: { kind: 'art', id: day.id }, cols: c, rows: r, aspect: a, seed: localDay(), level: P.level, size: COUNTS[P.count ?? (innerWidth < 720 ? 2 : 3)], kind: 'jigsaw', day: localDay(), guide: P.level === 'expert' ? 0 : P.guide, help: P.help, t: 0, hints: 0, placed: 0, at: Date.now() }); };
$('dayMore').onclick = () => openSetup({ kind: 'art', id: day.id }).then(() => { if (setup) setup.day = localDay(); });
$('home').addEventListener('click', e => {
  const a = e.target.closest('[data-go]'); if (a) { const r = a.closest('.shelf').querySelector('.rail'); return r.scrollBy({ left: a.dataset.go * r.clientWidth * .8, behavior: 'smooth' }); }
  const r = e.target.closest('[data-rm]'); if (r) { if (r.classList.contains('sure')) { store.drop(r.dataset.rm); home(); } else { r.classList.add('sure'); r.textContent = 'Remove?'; setTimeout(() => { if (r.isConnected) { r.classList.remove('sure'); r.innerHTML = X; } }, 2600); } return; }
  const g = e.target.closest('[data-id]'); if (g) return play(store.games[g.dataset.id]); const q = e.target.closest('[data-b]'); if (q) return openSetup({ kind: 'build', id: q.dataset.b }); const p = e.target.closest('[data-p]'); if (p) openSetup({ kind: 'art', id: p.dataset.p });
});
async function usePhoto(f) {
  if (!f || !store.photoOpen()) return; try { const im = await imageOf(f); if (im.width < 80 || im.height < 80) throw 0; const k = Math.min(1, 2600 / Math.max(im.width, im.height)); let src = im; if (k < 1) { src = document.createElement('canvas'); src.width = im.width * k; src.height = im.height * k; const x = src.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, src.width, src.height); }
    openSetup({ kind: 'photo', title: 'Your photo' }, src); } catch { alertSay('That file can’t be opened as a picture. Try a JPEG or PNG.'); }
}
$('own').onclick = () => store.photoOpen() ? $('file').click() : alertSay('Finish any one puzzle first, then your own photos open up.'); $('file').onchange = e => { usePhoto(e.target.files[0]); e.target.value = ''; };
addEventListener('dragover', e => { e.preventDefault(); $('own').classList.add('over'); }); addEventListener('dragleave', () => $('own').classList.remove('over'));
addEventListener('drop', e => { e.preventDefault(); $('own').classList.remove('over'); if (!$('home').hidden) usePhoto([...e.dataTransfer.files].find(f => f.type.startsWith('image/'))); });
addEventListener('paste', e => { if (!$('home').hidden) usePhoto([...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/'))); });
$('num').oninput = () => { if (setup?.pic.kind === 'build') (P.bstep ||= {})[setup.pic.id] = +$('num').value; else P.count = +$('num').value; store.savePrefs(); setupUI(); };
$('lev').onclick = e => { const b = e.target.closest('button'); if (b) { P.level = b.dataset.k; store.savePrefs(); setupUI(); } };
$('shape').onclick = e => { const b = e.target.closest('button'); if (b) { setup.shape = b.dataset.k; setupUI(); } }; $('zoom').oninput = () => { setup.z = +$('zoom').value; drawPv(); };
{ let p = null; const c = $('pv'); c.onpointerdown = e => { if (setup?.pic.kind !== 'photo') return; p = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!p) return; const s = setup, [, , w, h] = cropRect(s), k = w / c.clientWidth, fx = s.img.width - w, fy = s.img.height - h; if (fx > 1) s.ox = Math.max(0, Math.min(1, s.ox - (e.clientX - p[0]) * k / fx)); if (fy > 1) s.oy = Math.max(0, Math.min(1, s.oy - (e.clientY - p[1]) * k / fy)); p = [e.clientX, e.clientY]; drawPv(); }; c.onpointerup = c.onpointercancel = () => { p = null; }; }
$('start').onclick = begin;
document.querySelectorAll('.sheet').forEach(s => s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-x]')) closeSheets(); }));
$('homeMenu').onclick = $('more').onclick = () => { prefsUI(); $('prefs').hidden = false; };
$('mats').onclick = e => { const b = e.target.closest('button'); if (b) { P.mat = b.dataset.k; store.savePrefs(); view.setMat(MATS[P.mat][1]); prefsUI(); } };
$('eye').onclick = () => { const o = $('look').hidden; $('look').hidden = !o; $('eye').setAttribute('aria-pressed', o); $('under').value = Math.round(view.guide.value * 100); $('glowT').setAttribute('aria-pressed', !!game.help); };
$('under').oninput = () => { const v = +$('under').value / 100; view.guide.value = game.save.guide = P.guide = v; view.dirty = true; clearTimeout(ui.gT); ui.gT = setTimeout(() => { store.savePrefs(); game.changed(); }, 300); };
$('glowT').onclick = () => { game.help = game.save.help = P.help = !game.help; $('glowT').setAttribute('aria-pressed', game.help); store.savePrefs(); game.changed(); };
$('whole').onclick = () => { ui.poke(); $('peek').hidden = false; }; $('goal').onclick = () => { game.showGoalSpot(); say(ui.at[0] + ' of ' + ui.at[1] + ' placed', 1800); };
$('jump').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; if (b.dataset.j === 'new') { closeSheets(); goHome(); } else jump(b.dataset.j); };
$('secGo').onclick = openSecret; $('sec3Go').onclick = openSecret3; $('unfocus').onclick = () => { if (game.focus != null) game.look1(game.focus); }; $('nextPick').onclick = () => $('sets').scrollIntoView({ behavior: 'smooth' }); $('fillB').onclick = () => askFill(game.open === -1 ? game.lastOpen : game.open); $('secs').onclick = e => { const b = e.target.closest('[data-f]'); if (b) askFill(+b.dataset.f); };
$('pSound').onclick = () => { P.sound = !P.sound; sound.on = P.sound; store.savePrefs(); prefsUI(); }; $('pOpen').onclick = () => { P.reopen = game.reopen = !P.reopen; store.savePrefs(); prefsUI(); }; $('pLeft').onclick = () => { P.left = !P.left; store.savePrefs(); $('game').classList.toggle('left', P.left); game.setLeft(P.left); prefsUI(); setTimeout(measure, 450); };
$('tidy').onclick = () => { closeSheets(); game.tidy(); }; $('refit').onclick = () => { closeSheets(); game.fit(); };
$('back').onclick = goHome; $('undo').onclick = () => game.undo(); $('hint').onclick = () => game.hint(); $('peek').onclick = () => { $('peek').hidden = true; };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; filling = null; if (b.id === 'allTab') { game.toggle('all'); ui.tip('pick'); } else game.toggle(+b.dataset.k); }; $('shut').onclick = () => game.shut();
$('dname').onchange = e => { const k = typeof game.open === 'number' && game.open >= 0 ? game.open : game.lastOpen; if (game.drawers[k]) { game.drawers[k].name = e.target.value.trim() || 'Drawer ' + (k + 1); game.changed(); } }; $('dname').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); e.stopPropagation(); };
$('trayBot').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r) { const f = filling; filling = null; game.fill(f.k, f.rules[b.dataset.r]); } else if (b.dataset.a === 'nofill') { filling = null; trayUI(game); } else if (b.dataset.s) game.sort(b.dataset.s); else if (b.dataset.a === 'table') game.selToTable(); else { game.sel.clear(); game.glowSel(); } };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('setup').hidden || !$('prefs').hidden) closeSheets(); else if (!$('peek').hidden) $('peek').hidden = true; else if (game?.running && !game.box3d) game.shut(); return; } if (!game?.running || game.box3d || game.done || !$('prefs').hidden) return; const k = e.key.toLowerCase();
  if (k === 'r') { if (game.hold) game.rotate(game.hold.G, game.hold.i); else if (mouse) { const [x, y] = mouse; if (game.overTray(x, y)) { const i = game.trayHit(x, y); if (i != null) game.rotTray(i); } else { const h = game.hit(x, y); if (h) game.rotate(h.G, h.i); } } } else if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); game.undo(); } else if (k === 'h') game.hint(); else if (k === 'f') game.fit(); else if (k === ' ') { e.preventDefault(); $('peek').hidden = !$('peek').hidden; } else if (k >= '1' && k <= '5') game.toggle(+k - 1); else if (k === '0' || k === 'a') game.toggle('all'); else if (k === '+' || k === '=') game.zoomAt(view.w / 2, view.H / 2, 1.25); else if (k === '-') game.zoomAt(view.w / 2, view.H / 2, .8);
});
let mouse = null; $('stage').addEventListener('pointermove', e => { if (!game?.running) return; const r = $('stage').getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; const T = !game.ptr.size && e.pointerType === 'mouse'; if (T && !game.done && game.running) game.hover(game.overTray(...mouse) ? game.trayHit(...mouse) : game.hit(...mouse)?.i ?? null); if (T) $('stage').style.cursor = game.done ? 'grab' : (game.overTray(...mouse) ? game.trayHit(...mouse) != null : game.hit(...mouse)) ? 'grab' : 'default'; else if (game.hold) $('stage').style.cursor = 'grabbing'; });

const hot = window.claude?.hot; hot?.snapshot?.(() => { if (game?.running) game.persist(); return { open: game?.running ? game.save.id : null }; });
const start = s => boot(s || {}).catch(e => { console.error(e); $('loadT').textContent = 'The game could not start here. Check your connection, then reload.'; });
if (hot?.ready) hot.ready(start); else start(hot?.data);
