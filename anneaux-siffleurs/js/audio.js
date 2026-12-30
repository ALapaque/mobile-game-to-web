// Bruitages : enregistrements CC0 et sons calculés, voir sounds/CREDITS.md.
const VOL = { cran: .22, ouvre: .7, note: .45, file: .5, pousse: .45, eclot: .6, siffle: .75, bute: .5, coupe: .75, reveil: .45, gagne: .75, perdu: .6 }, buf = {}; let ac, on = true;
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
