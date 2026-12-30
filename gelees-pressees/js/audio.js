// Bruitages : enregistrements CC0 et marimba calculé, voir sounds/CREDITS.md.
const VOL = { prend: .35, choc: .4, sort: .75, note: .5, craque: .7, surgit: .45, miam: .8, tic: .35, gagne: .75, perdu: .6 }, buf = {}; let ac, on = true;
export const enable = v => { on = v; };
export function wake() {
  if (!on) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; }).catch(() => { });
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
export function play(k, rate = 1, after = 0, vol = 1) {
  if (!on || !ac || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = VOL[k] * vol; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + after);
}
