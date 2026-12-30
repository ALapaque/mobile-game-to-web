// Lecture des sons : enregistrements préparés par tools/sons.py, décodés une fois au chargement.
import { save } from './save.js';
import { SOUNDS, LOOP } from './sounds.js';
// [volume, délai minimal entre deux (s), variation de hauteur]
const MIX = { kick: [.95, .05, .05], air: [.3, .1, .08], bounce: [.45, .06, .08], net: [.7, .2, .04], post: [.85, .2, .03], save: [.9, .2, .04], wall: [.85, .2, .06], hay: [.8, .2, .05], tarp: [.8, .2, .05], corn: [.5, .05, 0], pass: [.6, .1, 0], surgit: [.34, .1, 0], goal: [.9, .5, 0], ooh: [.6, .5, 0], start: [.32, .3, 0], end: [.32, .5, 0], cluck: [.4, .3, .08], click: [.5, .04, .02], no: [.4, .1, 0], cash: [.6, .1, 0], wear: [.6, .1, 0], win: [.9, 1, 0], lost: [.8, 1, 0] }, CRY = [.42, .4, .08];
let ac, fx, tune, calm, low, high, want = 'menu', playing = 0, started = false; const buf = {}, off = {}, last = {}, turn = {};
const get = async n => {
  const data = await (await fetch(`sounds/${n}.mp3`)).arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = new O(1, 1, 44100);
  const b = await new Promise((ok, ko) => { const p = d.decodeAudioData(data, ok, ko); p?.catch?.(() => { }); }), x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .3) i++; off[n] = i / b.sampleRate; buf[n] = b;   // l'impulsion repère donne le début exact
};
get('effets').catch(() => { }).then(() => Promise.all([get('marche'), get('theme')])).then(start).catch(() => { });
export function wake() {
  if (!save.sound && !save.music) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .16; lim.connect(ac.destination);
      fx = ac.createGain(); fx.gain.value = .85; fx.connect(lim); tune = ac.createGain(); calm = ac.createBiquadFilter(); calm.type = 'lowpass'; calm.frequency.value = 5000; tune.connect(calm); calm.connect(lim);
      low = ac.createGain(); high = ac.createGain(); low.gain.value = high.gain.value = 0; low.connect(tune); high.connect(tune); start();
    } if (ac.state !== 'running') ac.resume().catch(() => { }); music();
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
function start() { if (!ac || started || !buf.marche || !buf.theme) return; started = true; const at = ac.currentTime + .05; for (const [n, g] of [['marche', low], ['theme', high]]) { const s = ac.createBufferSource(), a = off[n] + .1; s.buffer = buf[n]; s.loop = true; s.loopStart = a; s.loopEnd = a + LOOP; s.connect(g); s.start(at, a); } music(); }
const to = (p, v, t) => { const n = ac.currentTime; p.cancelScheduledValues(n); p.setTargetAtTime(v, n, t); };
// Au menu toute la fanfare ; en match la marche seule, en sourdine, puis la trompette quand les poules mènent.
export function music(mode) { if (mode) want = mode; if (!ac) return; const on = save.music ? 1 : 0, [a, b, f] = { menu: [.42, .4, 9000], match: [.24, 0, 1600], chaud: [.3, .2, 7000], off: [0, 0, 600] }[want]; to(low.gain, a * on, want === 'off' ? .08 : .3); to(high.gain, b * on, want === 'off' ? .08 : .3); to(calm.frequency, f, .3); }
export function play(k, x = 0, rate = 1) {
  if (!ac || !save.sound || ac.state !== 'running' || !buf.effets) return; const L = SOUNDS[k], [vol, gap, vary] = MIX[k] || CRY, n = ac.currentTime; if (!L || n - (last[k] ?? -9) < gap || playing > 24) return; last[k] = n;
  const [at, d] = L[turn[k] = ((turn[k] ?? 0) + 1) % L.length], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf.effets; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = vol; s.connect(g);
  if (ac.createStereoPanner && x) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.6, Math.min(.6, x / 5)); g.connect(p); p.connect(fx); } else g.connect(fx); playing++; s.onended = () => { playing--; g.disconnect(); }; s.start(0, off.effets + at, d);
}
