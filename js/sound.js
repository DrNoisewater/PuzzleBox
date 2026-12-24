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
