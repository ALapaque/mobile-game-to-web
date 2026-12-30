// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { carte: .45, tourne: .5, jeton: .5, ramasse: .55, toc: .5, passe: .35, melange: .45, tour: .45, surgit: .4, vent: .5, mot: .4, gagne: .65, perdu: .5, tapis: .6 }, buf = {};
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
