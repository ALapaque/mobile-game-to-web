// Bruitages : enregistrements CC0, voir sounds/CREDITS.md. L'enveloppe fait le même bruit pour tout le monde.
const VOL = { enveloppe: .6, creuse: .4, alarme: .55, tic: .5, tampon: .8, lampe: .6, surgit: .5, roulement: .7, gagne: .7, rate: .6, touche: .5, pop: .35, debut: .6 }, buf = {}; let ac, on = true;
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
