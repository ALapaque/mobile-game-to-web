// Bruitages : voir sounds/CREDITS.md.
const VOL = { roule: .5, quille1: .7, quille2: .7, quille3: .7, releve: .4, aboie: .8, tic: .5, cloche: .7, depart: .6, surgit: .4, carton: .75, foule: .5, gagne: .75, touche: .4, joker: .6, bof: .6 }, buf = {}; let ac, on = true;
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
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = VOL[k]; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + after);
}
