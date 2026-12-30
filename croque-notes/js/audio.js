// L'orchestre : une seule bande de notes enregistrées (tools/sons.py), jouées à la hauteur voulue et à l'instant voulu.
import { save } from './save.js';
import { SONS } from './sons.js';
const BANK = {}; for (const k in SONS) { const m = /^([a-z]+?)(\d\d)$/.exec(k); if (m) (BANK[m[1]] ||= []).push(+m[2]); }
let ac, out, band, buf, zero = 0, drift = null;
const loaded = (async () => {
  const data = await (await fetch('sounds/orchestre.mp3')).arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = new O(1, 1, 44100);
  const b = await new Promise((ok, ko) => { d.decodeAudioData(data, ok, ko)?.catch?.(() => { }); }), x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .4) i++; zero = i / b.sampleRate; buf = b;
})().catch(() => { });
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
  if (!ac || !buf || ac.state !== 'running') return null; const [a, d] = SONS[key], s = ac.createBufferSource(), g = ac.createGain(), t = Math.max(ac.currentTime, when ?? 0); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
  if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(to); } else g.connect(to);
  s.start(t, zero + a, d); const stop = (at, k = tail) => { try { g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(vol, at); g.gain.setTargetAtTime(0, at, k); s.stop(at + k * 6); } catch { /* déjà finie */ } }; if (dur && dur < d / rate) stop(t + dur); s.onended = () => g.disconnect();
  return () => stop(ac.currentTime, .06);
}
export function note(inst, p, { vol = 1, when, dur, tail = .07, solo = false, pan = 0 } = {}) { const L = BANK[inst], n = L.reduce((a, b) => Math.abs(b - p) < Math.abs(a - p) ? b : a); return start(inst + n, 2 ** ((p - n) / 12), vol, when, dur, tail, solo ? out : band, pan); }
export const drum = (k, vol, when) => start(k, 1, vol, when, 0, .05, band, .15);
export const play = (k, vol = 1, rate = 1, after = 0) => { if (ac) start(k, rate, vol, ac.currentTime + after, 0, .05, out, 0); };
