// Lecture des sons : enregistrements préparés par tools/sons.py, décodés une fois au chargement.
import { save } from './save.js';
import { SOUNDS, LOOPS } from './sounds.js';
// [volume, délai minimal entre deux (s), variation de hauteur]
const MIX = { click: [.5, .04, .02], no: [.4, .1, 0], cash: [.6, .1, 0], build: [.75, .1, 0], ring: [.5, .1, 0], star: [.55, .2, 0], power: [.5, .1, 0], place: [.5, .05, .04], level: [.55, .06, 0], go: [.6, .3, 0], eau: [.13, .07, .08], balle: [.15, .08, .06], jet: [.13, .09, .06], melon: [.24, .1, .06], fusee: [.24, .14, .05], crash: [.34, .05, .1], crashbig: [.7, .12, .05], boom: [.6, .12, .06], splat: [.5, .08, .08], tap: [.16, .06, .1], coin: [.26, .05, .03], gate: [.55, .1, 0], bad: [.45, .1, 0], open: [.65, .1, .04], plank: [.6, .1, .05], rush: [.45, .3, 0], hurt: [.42, .16, .08], parry: [.4, .1, .06], heal: [.5, .2, 0], down: [.7, .2, 0], horn: [.7, .3, 0], gel: [.6, .3, 0], wave: [.7, .3, 0], whistle: [.4, .3, 0], fanfare: [.6, .3, 0], shield: [.55, .3, 0], surgit: [.5, .1, 0], foule: [.45, 2, 0], roar: [.75, .4, .04], slam: [.7, .12, .06], ready: [.3, .15, 0], win: [.8, 1, 0], lost: [.7, 1, 0], firework: [.35, .3, .1] };
let ac, fx, tune, calm, want = 'menu', playing = 0; const vol = {}, buf = {}, off = {}, last = {}, turn = {};
const get = async n => {
  const data = await (await fetch(`sounds/${n}.mp3`)).arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = new O(1, 1, 44100);
  const b = await new Promise((ok, ko) => { const p = d.decodeAudioData(data, ok, ko); p?.catch?.(() => { }); }), x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .3) i++; off[n] = i / b.sampleRate; buf[n] = b;   // l'impulsion repère donne le début exact
};
get('effets').catch(() => { }).then(() => get('camping')).then(start).catch(() => { }).then(() => Promise.all(['route', 'theme', 'boss'].map(get))).then(start).catch(() => { });
export function wake() {
  if (!save.sound && !save.music) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .16; lim.connect(ac.destination);
      fx = ac.createGain(); fx.gain.value = .85; fx.connect(lim); tune = ac.createGain(); calm = ac.createBiquadFilter(); calm.type = 'lowpass'; calm.frequency.value = 5000; tune.connect(calm); calm.connect(lim);
      for (const n in LOOPS) { vol[n] = ac.createGain(); vol[n].gain.value = 0; vol[n].connect(tune); } start();
    } if (ac.state !== 'running') ac.resume().catch(() => { }); music();
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
const on = {};
// La route et son air partent ensemble, pour rester calés.
function start() { if (!ac) return; const at = ac.currentTime + .05; for (const L of [['camping'], ['route', 'theme'], ['boss']]) if (!on[L[0]] && L.every(n => buf[n])) for (const n of L) { const s = on[n] = ac.createBufferSource(), a = off[n] + .1; s.buffer = buf[n]; s.loop = true; s.loopStart = a; s.loopEnd = a + LOOPS[n]; s.connect(vol[n]); s.start(at, a); } music(); }
const to = (p, v, t) => { const n = ac.currentTime; p.cancelScheduledValues(n); p.setTargetAtTime(v, n, t); };
// [camping, route, air, boss, coupure des aigus] ; en pause, l'air en cours s'étouffe.
const MODES = { menu: [.55, 0, 0, 0, 9000], run: [0, .5, .45, 0, 15000], boss: [0, 0, 0, .6, 15000], off: [0, 0, 0, 0, 600] }; let air = 'menu';
export function music(mode) { if (mode) want = mode; if (want !== 'pause') air = want; if (!ac) return; const m = MODES[air], t = want === 'off' ? .08 : .25, k = !save.music ? 0 : want === 'pause' ? .5 : 1; ['camping', 'route', 'theme', 'boss'].forEach((n, i) => to(vol[n].gain, m[i] * k, t)); to(calm.frequency, want === 'pause' ? 500 : m[4], t); }
export function play(k, x = 0, rate = 1) {
  if (!ac || !save.sound || ac.state !== 'running' || !buf.effets) return; const L = SOUNDS[k], [loud, gap, vary] = MIX[k] || [.5, .05, 0], n = ac.currentTime; if (!L || n - (last[k] ?? -9) < gap || playing > 24) return; last[k] = n;
  const [at, d] = L[turn[k] = ((turn[k] ?? 0) + 1) % L.length], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf.effets; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = loud; s.connect(g);
  if (ac.createStereoPanner && x) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.6, Math.min(.6, x / 5)); g.connect(p); p.connect(fx); } else g.connect(fx); playing++; s.onended = () => { playing--; g.disconnect(); }; s.start(0, off.effets + at, d);
}
