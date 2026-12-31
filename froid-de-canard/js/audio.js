// Lecture des sons : enregistrements préparés par tools/sons.py, décodés une fois au chargement.
import { save } from './save.js';
import { SOUNDS, LOOP } from './sounds.js';
// [volume, délai minimal entre deux (s), variation de hauteur]
const MIX = { pas: [.2, .1, .1], bois: [.5, .05, .08], glace: [.42, .05, .08], pierre: [.5, .05, .06], metal: [.36, .05, .06], tissu: [.5, .05, .08], cassebois: [.6, .06, .06], casseglace: [.6, .06, .05], cassepierre: [.75, .06, .05], cassemetal: [.55, .06, .05], prend: [.36, .045, 0], verse: [.34, .04, 0], tinte: [.4, .3, .03], bati: [.75, .2, 0], surgit: [.5, .1, 0], coin: [.42, .25, .05], aie: [.6, .2, .05], touche: [.55, .05, .08], fond: [.55, .05, .08], marron: [.42, .05, .08], dard: [.36, .08, .06], boum: [.85, .1, .04], general: [.9, 1, 0], alerte: [.5, 1, 0], blizzard: [.5, 3, .05], feu: [.7, .3, 0], charge: [.4, .05, .06], soupe: [.7, .5, 0], train: [.55, 1, 0], vapeur: [.45, .12, .05], etape: [.6, .3, 0], sauve: [.8, .3, 0], victoire: [.95, 1, 0], tombe: [.75, 1, 0], draisine: [.65, .5, 0], clic: [.5, .04, .02], non: [.4, .2, 0], coffre: [.7, .1, 0] };
const PISTES = ['doux', 'theme', 'general'];
let ac, fx, tune, calm, want = 'menu', playing = 0, started = false; const buf = {}, off = {}, last = {}, turn = {}, vol = {};
const get = async n => {
  const data = await (await fetch(`sounds/${n}.mp3`)).arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = new O(1, 1, 44100);
  const b = await new Promise((ok, ko) => { const p = d.decodeAudioData(data, ok, ko); p?.catch?.(() => { }); }), x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .3) i++; off[n] = i / b.sampleRate; buf[n] = b;   // l'impulsion repère donne le début exact
};
get('effets').catch(() => { }).then(() => Promise.all(PISTES.map(get))).then(start).catch(() => { });
export function wake() {
  if (!save.sound && !save.music) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .16; lim.connect(ac.destination);
      fx = ac.createGain(); fx.gain.value = .85; fx.connect(lim); tune = ac.createGain(); calm = ac.createBiquadFilter(); calm.type = 'lowpass'; calm.frequency.value = 6000; tune.connect(calm); calm.connect(lim); for (const p of PISTES) { vol[p] = ac.createGain(); vol[p].gain.value = 0; vol[p].connect(tune); } start();
    } if (ac.state !== 'running') ac.resume().catch(() => { }); music();
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
function start() { if (!ac || started || PISTES.some(p => !buf[p])) return; started = true; const at = ac.currentTime + .05; for (const n of PISTES) { const s = ac.createBufferSource(), a = off[n] + .1; s.buffer = buf[n]; s.loop = true; s.loopStart = a; s.loopEnd = a + LOOP[n]; s.connect(vol[n]); s.start(at, a); } music(); }
const to = (p, v, t) => { const n = ac.currentTime; p.cancelScheduledValues(n); p.setTargetAtTime(v, n, t); };
// Au chaud, le célesta seul ; dehors, le hautbois entre ; face au Général, la marche.
export function music(mode) { if (mode) { if (mode === want) return; want = mode; } if (!ac) return; const on = save.music ? 1 : 0, [a, b, c, f] = { menu: [.5, .1, 0, 6000], gare: [.46, .14, 0, 9000], dehors: [.34, .44, 0, 14000], froid: [.34, .4, 0, 1300], general: [0, 0, .55, 14000], pause: [.22, 0, 0, 700], fin: [.45, .5, 0, 16000], off: [0, 0, 0, 600] }[want]; to(vol.doux.gain, a * on, .6); to(vol.theme.gain, b * on, .6); to(vol.general.gain, c * on, .4); to(calm.frequency, f, .5); }
export function play(k, x = 0, rate = 1) {
  if (!ac || !save.sound || ac.state !== 'running' || !buf.effets) return; const L = SOUNDS[k], [v, gap, vary] = MIX[k] || [.5, .05, 0], n = ac.currentTime; if (!L || n - (last[k] ?? -9) < gap || playing > 24) return; last[k] = n;
  const [at, d] = L[turn[k] = ((turn[k] ?? 0) + 1) % L.length], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf.effets; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = v; s.connect(g);
  if (ac.createStereoPanner && x) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.6, Math.min(.6, x / 9)); g.connect(p); p.connect(fx); } else g.connect(fx); playing++; s.onended = () => { playing--; g.disconnect(); }; s.start(0, off.effets + at, d);
}
