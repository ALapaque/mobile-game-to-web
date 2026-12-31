// Bruitages : voir sounds/CREDITS.md.
const VOL = { tic: .75, toc: .75, boum: 1, flac: .8, allume: .7, meche: .22, siffle: .45, couic: .5, pop: .4, touche: .45, surgit: .5, debut: .6, gagne: .7 }, buf = {};
let ac, out, on = true, boucle;
export const enable = v => { on = v; if (!v) { brule(false); sleep(); } };
export function wake() {
  if (!on) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 6; out.attack.value = .003; out.release.value = .15; out.connect(ac.destination);
      for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; }).catch(() => { });
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
export function play(k, rate = 1, after = 0, vol = 1) {
  if (!on || !ac || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = VOL[k] * vol; s.connect(g); g.connect(out); s.start(ac.currentTime + after); return [s, g];
}
// Le grésillement de la mèche, en boucle tant que la patate est allumée.
export function brule(oui) {
  if (!oui) { try { boucle?.[0].stop(); } catch { /* déjà arrêtée */ } boucle = null; return; }
  if (boucle) return; boucle = play('meche'); if (boucle) Object.assign(boucle[0], { loop: true, loopStart: .06, loopEnd: buf.meche.duration - .06 });
}
export const chauffe = c => { if (boucle) { boucle[0].playbackRate.value = 1 + c * .13; boucle[1].gain.value = VOL.meche * (1 + c * .5); } };
