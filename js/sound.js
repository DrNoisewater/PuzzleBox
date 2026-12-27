// All sounds are made in the browser; there are no audio files.
let ac, out, noise, on = true;
export const sound = {
  set on(v) { on = v; }, get on() { return on; },
  wake() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch { ac = null; }
  },
  pick() { hiss(2600, 1.2, .05, .035); },
  drop() { tone(118, .09, .20, 'sine', 70); hiss(700, .8, .05, .06); },
  turn() { hiss(1500, 1.4, .09, .04, 3000); },
  drawer(open) { hiss(open ? 420 : 620, 1.1, .2, .07, open ? 900 : 380); tone(open ? 150 : 110, .08, .10, 'sine', 80, .16); },
  tick() { hiss(3200, 3, .02, .03); },
  snap(step) {                                          // cardboard press, then a soft wooden note that climbs with your streak
    hiss(2300, 1.6, .022, .30); hiss(900, 1, .05, .16, 500, .008); tone(172, .10, .34, 'sine', 88);
    const s = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], f = 392 * 2 ** (s[Math.min(step, s.length - 1)] / 12);
    bell(f, .16, .03); if (step > 3) bell(f * 1.5, .05, .09);
  },
  part(big) { (big ? [0, 4, 7, 12] : [0, 7, 12]).forEach((n, i) => bell(440 * 2 ** (n / 12), .13, i * .07, 1)); },
  coin(k) { bell(880 * 2 ** (Math.min(k, 18) / 24), .05, 0, .16); },
  open() { [0, 5, 9, 12, 17].forEach((n, i) => bell(330 * 2 ** (n / 12), .14, i * .08, 1.4)); },
  // puzzle boxes: v is how hard, 0 to 1
  knock(hollow) { if (hollow) { tone(210, .22, .34, 'sine', 150); tone(415, .12, .10, 'sine', 330); hiss(620, 2.2, .09, .16); } else { tone(104, .07, .34, 'sine', 74); hiss(1500, 1.2, .025, .14); } },
  seat(of) { if (of === 'metal') { hiss(4200, 4, .03, .12); tone(1240, .07, .05, 'triangle', 900); tone(190, .05, .16, 'sine', 120); } else { hiss(900, 1.1, .05, .15, 520); tone(150, .07, .24, 'sine', 92); } },
  slip(of) { of === 'metal' ? hiss(2600, 3, .07, .025) : hiss(760, 1.2, .1, .045, 980); },
  stuck() { tone(82, .08, .26, 'sine', 60); hiss(420, 1, .04, .07); },
  clink(of, v = .5) { const k = .25 + v * .75; if (of === 'glass') { bell(1870 + Math.random() * 160, .09 * k, 0, .22); hiss(3400, 3, .02, .1 * k); } else if (of === 'metal') { bell(1130 + Math.random() * 90, .1 * k, 0, .3); hiss(5200, 5, .02, .1 * k); } else { tone(330 + Math.random() * 40, .05, .22 * k, 'sine', 240); hiss(1300, 2, .025, .12 * k); } },
  tock(soft) { soft ? (tone(300, .05, .12, 'sine', 210), hiss(1200, 2, .02, .05)) : (hiss(2900, 4, .016, .10), tone(760, .02, .05, 'triangle', 600)); },
  lock() { hiss(2100, 2, .03, .2); tone(240, .08, .26, 'sine', 120); hiss(1500, 2, .04, .22, 900, .09); tone(130, .12, .32, 'sine', 70, .09); },
  chime(L, gap = .16, len = 1.5) { L.forEach((n, i) => bell(523.25 * 2 ** (n / 12), .12, i * gap, len)); },
  song(n = 0) {                                         // a small mechanical bird: quick chirps, a trill, and a falling note
    const L = [[2500, 3300, .09], [2700, 3500, .09], [3300, 2500, .16], [3000, 3700, .05], [3700, 3000, .05], [3000, 3700, .05], [3700, 3000, .05], [3400, 2200, .3]]; let t = 0; L.forEach(([a, b, d], i) => { const k = 1 + ((n * 7 + i * 3) % 5 - 2) * .035; tone(a * k, d, .055, 'sine', b * k, t); t += d + (i === 2 ? .12 : .035); }); return t;
  },
  roll(v) {                                             // a ball rolling: one sound that follows its speed
    if (!ac) return; if (!this.rn) { if (!v) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = 1.6; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); this.rn = { b, g }; }
    const t = ac.currentTime, k = on ? Math.min(1, v) : 0; this.rn.g.gain.setTargetAtTime(k * .11, t, .04); this.rn.b.frequency.setTargetAtTime(260 + k * 520, t, .05);
  },
  win() { [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => bell(392 * 2 ** (n / 12), .15, i * .11, 1.6)); }
};
function env(g, v, t, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
function hiss(f, q, d, v, f2, at = 0) {
  if (!ac || !on) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; env(g, v * 1.6, t, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5, d + .05);
}
function tone(f, d, v, type, f2, at = 0) {
  if (!ac || !on) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, v, t, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
}
function bell(f, v, at = 0, len = .7) { tone(f, len, v, 'sine', 0, at); tone(f * 3.93, len * .22, v * .35, 'sine', 0, at); tone(f * 9.2, .05, v * .12, 'sine', 0, at); }
