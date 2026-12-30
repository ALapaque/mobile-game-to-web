// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { volet: .5, loquet: .5, miaou1: .7, miaou2: .7, miaou3: .7, feulement: .8, gagne: .7, perdu: .6, surgit: .4 }, buf = {}; let ac, on = true;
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
export function play(k, rate = 1, after = 0) {
  if (!on || !ac || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (.97 + Math.random() * .06); g.gain.value = VOL[k]; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + after);
}
