// L'orchestre et le groupe : deux bandes de notes (tools/sons.py et tools/electrique.py), jouées à la hauteur voulue et à l'instant voulu.
import { save } from './save.js';
import { SONS as CLASSIQUE } from './sons.js';
import { SONS as ELECTRIQUE } from './sons-electrique.js';
const BANDES = [{ file: 'orchestre', table: CLASSIQUE }, { file: 'electrique', table: ELECTRIQUE }], SONS = {}; for (const b of BANDES) for (const k in b.table) SONS[k] = [...b.table[k], b];
const BANK = {}; for (const k in SONS) { const m = /^([a-z]+?)(\d\d)$/.exec(k); if (m) (BANK[m[1]] ||= []).push(+m[2]); }
let ac, out, band, drift = null;
const load = async bande => {
  const data = await (await fetch(`sounds/${bande.file}.mp3`)).arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = new O(1, 1, 44100);
  const b = await new Promise((ok, ko) => { d.decodeAudioData(data, ok, ko)?.catch?.(() => { }); }), x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .4) i++; bande.zero = i / b.sampleRate; bande.buf = b;
};
const loaded = Promise.all(BANDES.map(b => load(b).catch(() => { })));
export const ready = () => loaded;
export function wake() {
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .18; lim.connect(ac.destination); out = ac.createGain(); out.connect(lim); fresh(); volume(); }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const volume = () => { if (out) out.gain.value = save.sound ? 1 : 0; };
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
function fresh() { band = ac.createGain(); band.gain.value = .52; band.connect(out); }
/** Coupe l'accompagnement déjà programmé. */
export function hush() { if (!ac) return; const old = band; old.gain.setTargetAtTime(0, ac.currentTime, .04); setTimeout(() => old.disconnect(), 400); fresh(); drift = null; }
/** Retard entre le son programmé et le son entendu (écouteurs sans fil surtout) : l'image attend d'autant. */
export const lag = () => ac ? Math.min(.3, ac.outputLatency || ac.baseLatency || 0) : 0;
/** Heure du son qui correspond à performance.now(), lissée car l'horloge audio avance par à-coups. */
export function clock() { if (!ac || ac.state !== 'running') { drift = null; return null; } const n = performance.now() / 1000, d = ac.currentTime - n; drift = drift == null || Math.abs(d - drift) > .08 ? d : drift + (d - drift) * .05; return n + drift; }
function start(key, rate, vol, when, dur, tail, to, pan) {
  if (!ac || ac.state !== 'running') return null; const [a, d, { buf, zero }] = SONS[key]; if (!buf) return null; const s = ac.createBufferSource(), g = ac.createGain(), t = Math.max(ac.currentTime, when ?? 0); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
  if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(to); } else g.connect(to);
  s.start(t, zero + a, d); const stop = (at, k = tail) => { try { g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(vol, at); g.gain.setTargetAtTime(0, at, k); s.stop(at + k * 6); } catch { /* déjà finie */ } }; if (dur && dur < d / rate) stop(t + dur); s.onended = () => g.disconnect();
  return () => stop(ac.currentTime, .06);
}
/** Accord de guitare : la même prise deux fois, à gauche et à droite, à peine décalée. */
function wall(p, o) { const l = one('mur', p, { ...o, pan: -.75 }), r = one('mur', p + .06, { ...o, when: (o.when ?? ac?.currentTime ?? 0) + .013, pan: .75 }); return l && (() => { l(); r?.(); }); }
export const note = (inst, p, o = {}) => inst === 'mur' ? wall(p, o) : one(inst, p, o);
function one(inst, p, { vol = 1, when, dur, tail = .07, solo = false, pan = 0 } = {}) { const L = BANK[inst], n = L.reduce((a, b) => Math.abs(b - p) < Math.abs(a - p) ? b : a); return start(inst + n, 2 ** ((p - n) / 12), vol, when, dur, tail, solo ? out : band, pan); }
export const drum = (k, vol, when) => start(k, 1, vol, when, 0, .05, band, { ferme: .3, ouvert: .3, tom1: -.3, tom2: .3, chine: -.4 }[k] || 0);
export const play = (k, vol = 1, rate = 1, after = 0) => { if (ac) start(k, rate, vol, ac.currentTime + after, 0, .05, out, 0); };
