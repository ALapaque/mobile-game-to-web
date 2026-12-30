// Bruitages, pluie et musique : voir sounds/CREDITS.md.
const VOL = { saut: .5, pose: .5, note: .5, surgit: .45, klaxon1: .3, klaxon2: .3, freine: .25, arrose: .9, caquete: .7, caquete2: .5, content: .7, parapluie: .7, grains: .6, gagne: .7, barriere: .5, essuie: .5, tonnerre: .5, touche: .35, pluie: 0, musique: .26 }, buf = {}, last = {}, BOUCLES = { musique: 0, pluie: 0 }, joue = {};
let ac, out, on = true, song = true, loading, averse = .2;
export function enable(sound, music) { on = sound; song = music; boucles(); }
export function load() {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (loading || !O) return; loading = true;
  for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = new O(1, 1, 44100).decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; if (k in BOUCLES) boucles(); }).catch(() => { });
}
export function wake() {
  if (!on && !song) return;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 8; out.attack.value = .003; out.release.value = .15; out.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume().then(boucles).catch(() => { }); else boucles();
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
/** Force de la pluie, de 0 à 1 */
export function pleut(v) { averse = v; if (joue.pluie) joue.pluie.g.gain.setTargetAtTime(v, ac.currentTime, .4); }
// Les deux boucles sont montées avec 0,1 s de marge de chaque côté, car le MP3 ajoute un blanc
const FIN = { musique: 38.5, pluie: 8.1 };
function boucles() {
  for (const k in BOUCLES) {
    const veut = k === 'musique' ? song : on;
    if (!veut) { try { joue[k]?.s.stop(); } catch { /* déjà arrêtée */ } delete joue[k]; continue; }
    if (joue[k] || !ac || ac.state !== 'running' || !buf[k]) continue;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = true; s.loopStart = .1; s.loopEnd = FIN[k]; g.gain.value = k === 'pluie' ? averse : VOL[k]; s.connect(g); g.connect(out); s.start(0, .1); joue[k] = { s, g };
  }
}
export function play(k, { rate = 1, after = 0, vol = 1, vary = .1, min = 0 } = {}) {
  if (!on || !ac || ac.state !== 'running' || !buf[k]) return; const t = ac.currentTime; if (min && t - (last[k] ?? -9) < min) return; last[k] = t;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * vary); g.gain.value = VOL[k] * Math.min(1, vol); s.connect(g); g.connect(out); s.onended = () => g.disconnect(); s.start(t + after);
}
const SCALE = [0, 2, 4, 7, 9];
export const note = (step, after) => play('note', { rate: 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5) - 5) / 12), after, vary: 0 });
