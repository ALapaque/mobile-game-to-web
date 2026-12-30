// Bruitages et musique : voir sounds/CREDITS.md.
const VOL = { tend: .5, lache: .7, bois: .7, bois2: .7, pierre: .7, verre: .55, sol: .6, boum: .9, rat: .5, ouste: .7, coupe: .7, fonce: .7, surgit: .6, note: .5, saute: .5, gagne: .8, perdu: .6, musique: .22 }, buf = {}, last = {};
let ac, out, tune, on = true, song = true, loading;
export function enable(sound, music) { on = sound; song = music; music && ac ? start() : stop(); }
export function load() {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (loading || !O) return; loading = true;
  for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = new O(1, 1, 44100).decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; if (k === 'musique') start(); }).catch(() => { });
}
export function wake() {
  if (!on && !song) return;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 8; out.attack.value = .003; out.release.value = .15; out.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume().then(start).catch(() => { }); else start();
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
function start() { if (tune || !song || !ac || ac.state !== 'running' || !buf.musique) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf.musique; s.loop = true; s.loopStart = .1; s.loopEnd = 45.8143; g.gain.value = VOL.musique; s.connect(g); g.connect(out); s.start(0, .1); tune = s; }
function stop() { try { tune?.stop(); } catch { /* déjà arrêtée */ } tune = null; }
export function play(k, { rate = 1, after = 0, vol = 1, vary = .1, min = 0 } = {}) {
  if (!on || !ac || ac.state !== 'running' || !buf[k]) return; const t = ac.currentTime; if (min && t - (last[k] || -9) < min) return; last[k] = t;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * vary); g.gain.value = VOL[k] * Math.min(1, vol); s.connect(g); g.connect(out); s.onended = () => g.disconnect(); s.start(t + after);
}
const SCALE = [0, 2, 4, 7, 9];
export const note = (step, after) => play('note', { rate: 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5) - 5) / 12), after, vary: 0 });
