// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { bele1: .6, bele2: .6, bele3: .6, loup: .8, roulement: .7, oiseaux: .35, grillons: .35, tambour: .8, cloche: .7, pop: .35, ciseaux: .5, laine: .6, gagne: .7, debut: .6, rate: .6, renard: .7, touche: .5, surgit: .55, note: .35, pepie: .45 }, buf = {}; let ac, on = true;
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
export const bele = (rate = 1, after = 0) => play('bele' + (1 + Math.floor(Math.random() * 3)), rate, after);
