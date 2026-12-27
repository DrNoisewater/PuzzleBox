// Saves live in this browser at once, and in the artifact's private per-person storage when it is available,
// so a puzzle started on a phone can be finished on a computer. Photos stay on the device they were added on.
import { priceOf, worth, feats, feats3, WELCOME, PHOTO_AFTER } from './points.js';
const KEY = 'snug1:';
const mem = {};
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { } },
  del(k) { delete mem[k]; try { localStorage.removeItem(KEY + k); } catch { } }
};
let idb;
const db = () => idb ||= new Promise((ok, no) => { const r = indexedDB.open('snug1', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const photoMem = {};
export const photos = {
  async put(k, blob) { photoMem[k] = blob; try { const d = await db(); await new Promise((ok, no) => { const t = d.transaction('photos', 'readwrite'); t.objectStore('photos').put(blob, k); t.oncomplete = ok; t.onerror = no; }); } catch { } },
  async get(k) { if (photoMem[k]) return photoMem[k]; try { const d = await db(); return await new Promise((ok, no) => { const r = d.transaction('photos').objectStore('photos').get(k); r.onsuccess = () => ok(r.result || null); r.onerror = no; }); } catch { return null; } },
  async del(k) { delete photoMem[k]; try { const d = await db(); d.transaction('photos', 'readwrite').objectStore('photos').delete(k); } catch { } }
};

let cloud = null, base = '', onChange = () => { };
const queue = new Map(); let timer = 0;
export const store = {
  prefs: Object.assign({ sound: true, mat: 'plum', left: false, guide: null, help: null, tips: {}, count: null, level: 'classic' }, ls.get('prefs') || {}),
  savePrefs() { ls.set('prefs', this.prefs); },
  games: ls.get('games') || {},                         // id -> saved puzzle
  // Points are never stored as one number. They are added up from every puzzle, so two devices can't count one twice.
  me: Object.assign({ bank: {}, own: {}, sizes: {}, found: {}, found3: {}, wish: null }, ls.get('me') || {}),
  saveMe() { ls.set('me', this.me); pushMe(); },
  earned() { const all = { ...this.me.bank }; for (const g of Object.values(this.games)) all[g.id] = Math.max(all[g.id] || 0, g.pts || 0); return WELCOME + Object.values(all).reduce((a, b) => a + b, 0); },
  bal() { return Math.max(0, this.earned() - Object.values(this.me.own).reduce((a, b) => a + b, 0)); },
  owns(id) { return !priceOf(id) || id in this.me.own; },
  list() { return Object.values(this.games).filter(g => !g.secret); },
  find3(g) { const L = feats3(g, this.list()).filter(k => !this.me.found3[k]); L.forEach(k => this.me.found3[k] = 1); return L; },
  find(g) { if (g.pic.kind === 'build' || g.pic.kind === 'box') return []; const d = this.list().filter(q => q.done && (q.day || q.id.startsWith('day'))).length, L = feats(g, d).filter(k => !this.me.found[k]); L.forEach(k => this.me.found[k] = 1); return L; },
  finished() { return this.list().filter(g => g.done).length + (this.me.gone || 0); },
  photoOpen() { return this.finished() >= PHOTO_AFTER || Object.values(this.games).some(g => g.pic.kind === 'photo'); },
  catchUp() {                                           // puzzles from before points: finished ones are paid, and started ones stay yours
    for (const g of this.list()) { if (g.pic.kind === 'box') continue; if (g.done) g.pic.kind === 'build' ? this.find3(g) : this.find(g); if (g.done && !g.tally) { g.pts = worth(g.cols, g.rows, g.level); g.tally = { Finish: g.pts }; } if (g.pic.kind === 'art' && !(g.pic.id in this.me.own) && (g.done || !g.day && !g.id.startsWith('day'))) this.me.own[g.pic.id] = 0; if (g.done) this.me.sizes[g.size ?? g.cols * g.rows] = 1; }
    ls.set('games', this.games); ls.set('me', this.me);
  },
  put(g) { this.games[g.id] = g; ls.set('games', this.games); if (g.pic.kind !== 'photo') push(g); },
  drop(id) { const g = this.games[id]; if (g?.pts) this.me.bank[id] = Math.max(this.me.bank[id] || 0, g.pts); if (g?.done) this.me.gone = (this.me.gone || 0) + 1; this.saveMe(); delete this.games[id]; ls.set('games', this.games); if (g?.pic.kind === 'photo') photos.del(g.pic.key); if (cloud) cloud.doc(base + '/' + id).delete().catch(() => { }); },
  flush() { if (queue.size) send(); },
  async connect(cb) {
    onChange = cb;
    try {
      const [d, u] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); if (!d || !u) return;
      const id = await u.id(); if (!id) return; cloud = d; base = 'data/users/' + id;
      const snap = await d.collection(base).get(); let ch = false; const seen = new Set();
      for (const s of snap.docs) {
        if (s.id === 'me') { try { const r = JSON.parse(s.data().json), m = this.me; for (const [k, v] of Object.entries(r.bank || {})) m.bank[k] = Math.max(m.bank[k] || 0, v); m.own = { ...r.own, ...m.own }; m.sizes = { ...r.sizes, ...m.sizes }; m.found = { ...r.found, ...m.found }; m.found3 = { ...r.found3, ...m.found3 }; m.wish ||= r.wish; m.gone = Math.max(m.gone || 0, r.gone || 0); ch = true; } catch { } continue; }
        let g; try { g = JSON.parse(s.data().json); } catch { continue; } if (!g?.id) continue; seen.add(g.id);
        const mine = this.games[g.id]; if (!mine || mine.at < g.at) { this.games[g.id] = g; ch = true; } else if (mine.at > g.at) push(mine);
      }
      for (const g of Object.values(this.games)) if (!seen.has(g.id) && g.pic.kind !== 'photo') push(g);
      this.catchUp(); pushMe(); if (ch) { ls.set('games', this.games); onChange(); }
    } catch { }
  }
};
function pushMe() { if (cloud) push({ id: 'me', at: Date.now(), ...store.me }); }
function push(g) { if (!cloud) return; queue.set(g.id, g); clearTimeout(timer); timer = setTimeout(send, 3500); }
let busy = false;
async function send() {
  if (busy) { timer = setTimeout(send, 1500); return; } busy = true;
  const all = [...queue.values()]; queue.clear();
  for (const g of all) { try { await cloud.doc(base + '/' + g.id).set({ json: JSON.stringify(g), at: g.at }); } catch { } }
  busy = false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) store.flush(); });
