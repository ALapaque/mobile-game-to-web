// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { touche: .5, choix: .5, avale: .8, crache: .55, plaf1: .9, plaf2: .9, plaf3: .9, roulement: .6, oh: .7, bravo: .55, fin: .7, rire: .6, surgit: .5, note: .4, page: .5 }, buf = {}; let ac, on = true;
export const enable = v => { on = v; if (!v) sleep(); };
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
export const plaf = (rate = 1, after = 0) => play('plaf' + (1 + Math.floor(Math.random() * 3)), rate, after);
