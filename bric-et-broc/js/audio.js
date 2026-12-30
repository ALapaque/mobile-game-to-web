// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { prend: .4, pose: .5, sort: .6, note: .4, fusion: .7, carton: .7, vend: .6, refus: .5, ailes: .35, cui: .4, merci: .45, surgit: .45, gagne: .8, rideau: .5, colle: .5 }, buf = {};
let ac, out, on = true, loading;
export const enable = v => { on = v; };
// Décodés avant le premier toucher, pour que le premier objet s'entende déjà
export function load() {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (loading || !O) return; loading = true;
  for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = new O(1, 1, 44100).decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; }).catch(() => { });
}
export function wake() {
  if (!on) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 10; out.attack.value = .003; out.release.value = .15; out.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
export function play(k, { rate = 1, after = 0, vol = 1, vary = .04 } = {}) {
  if (!on || !ac || ac.state !== 'running' || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * vary); g.gain.value = VOL[k] * vol; s.connect(g); g.connect(out); s.onended = () => g.disconnect(); s.start(ac.currentTime + after);
}
// Gamme pentatonique : la mélodie monte avec la série
const SCALE = [0, 2, 4, 7, 9];
export const note = (step, after) => play('note', { rate: 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5) - 5) / 12), after, vary: 0 });
