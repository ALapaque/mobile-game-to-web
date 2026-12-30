// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { prend: .4, pose: .6, glisse: .35, melange: .5, compte: .45, multi: .5, fois: .6, siffle: .4, boum: .75, gros: .9, crepite: .4, surgit: .5, caisse: .6, refus: .5, foule: .45, gagne: .7, perdu: .6 }, buf = {};
let ac, out, on = true, loading;
export const enable = v => { on = v; };
// Décodés avant le premier toucher, pour que la première pose s'entende déjà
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
// La mélodie du décompte monte à chaque carte
const SCALE = [0, 2, 4, 7, 9];
export const note = (step, k = 'compte', vol = 1) => { step = Math.min(step, 17); play(k, { rate: 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5) - 9) / 12), vary: 0, vol }); };
