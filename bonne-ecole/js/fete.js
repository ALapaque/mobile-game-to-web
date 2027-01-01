// Les sons, les vibrations et la fête. Tout est fabriqué sur place, sans fichier à télécharger.
import { contexte } from './voix.js';
import { S } from './save.js';
// Chaque son : des notes [fréquence, départ, durée, force, timbre, fréquence d'arrivée]. Timbres : bois (marimba), cloche, bulle (glisse vers le haut), doux, page (du papier).
const AIRS = {
  bouton: [[310, 0, .07, .16, 'bois']], touche: [[420, 0, .08, .13, 'bulle', 760]], page: [[900, 0, .2, .07, 'page', 2600]], coquille: [[1319, 0, .22, .09, 'cloche'], [1760, .06, .3, .09, 'cloche']],
  bon: [[659, 0, .3, .2, 'bois'], [988, .09, .45, .2, 'bois'], [1976, .09, .4, .03, 'cloche']], faux: [[247, 0, .22, .17, 'doux', 233], [196, .15, .34, .17, 'doux', 180]], suite: [[1319, .2, .25, .07, 'cloche'], [1568, .27, .25, .07, 'cloche'], [1976, .34, .5, .08, 'cloche']],
  fini: [[523, 0, .3, .18, 'bois'], [659, .1, .3, .18, 'bois'], [784, .2, .3, .18, 'bois'], [1047, .32, .8, .2, 'bois'], [1319, .32, .8, .06, 'cloche']],
  coffre: [[196, 0, .1, .2, 'bois'], [196, .12, .1, .2, 'bois'], [523, .3, .3, .18, 'bois'], [659, .39, .3, .18, 'bois'], [784, .48, .3, .18, 'bois'], [1047, .6, 1, .2, 'bois'], [1319, .6, 1, .07, 'cloche'], [1568, .74, .6, .06, 'cloche'], [2093, .86, .9, .06, 'cloche']],
};
const PARTIELS = { bois: [[1, 1, 1], [3.93, .22, .25]], cloche: [[1, 1, 1], [2.76, .35, .5]], bulle: [[1, 1, 1]], doux: [[1, 1, 1], [2, .25, .7]] };
// Ce que la main sent, en millièmes de seconde : vibre, pause, vibre…
const MAIN = { bouton: 8, touche: 8, page: 8, coquille: 12, bon: [14, 50, 28], faux: [45, 60, 45], suite: 0, fini: [20, 70, 20, 70, 60], coffre: [30, 60, 30, 130, 25, 60, 25, 60, 110] };
let joue = -1, bruit;
/** cran : plus haut à chaque bonne réponse d'affilée. apres : secondes d'attente. */
export function son(nom, cran = 0, apres = 0) {
  joue = performance.now(); if (!S.sons) return; if (!apres) vibre(MAIN[nom]);
  const ac = contexte(); if (!ac) return; if (ac.state === 'running') return lance(ac, nom, cran, apres);
  const t = Date.now(); ac.resume().then(() => { if (Date.now() - t < 300) lance(ac, nom, cran, apres); }, () => { });   // le tout premier toucher : le son s'ouvre à peine
}
function lance(ac, nom, cran, apres) {
  const t0 = ac.currentTime + .005 + apres, m = 2 ** (Math.min(cran, 8) / 12);
  for (const [f, d, dur, v, timbre, vers] of AIRS[nom]) for (const [k, part, tient] of PARTIELS[timbre] || [[1, 1, 1]]) {
    const t = t0 + d, fin = t + dur * tient, g = ac.createGain(); let o, h;
    if (timbre === 'page') { if (!bruit) { bruit = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const x = bruit.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } o = ac.createBufferSource(); o.buffer = bruit; const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.Q.value = .9; h = q.frequency; o.connect(q).connect(g); }
    else { o = ac.createOscillator(); h = o.frequency; o.connect(g); }
    h.setValueAtTime(f * k * m, t); if (vers) h.exponentialRampToValueAtTime(vers * k * m, fin);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * part, t + (timbre === 'doux' || timbre === 'page' ? .03 : .004)); g.gain.exponentialRampToValueAtTime(.0005, fin); g.connect(ac.destination); o.start(t); o.stop(fin + .02);
  }
}
// Un bouton ou un lien qui n'a pas son propre son fait un petit toc
addEventListener('click', e => { if (joue < e.timeStamp - 60 && e.target.closest?.('button,a,select,label') && !e.target.closest('.mot,.lire,[data-ecoute],#voix')) son('bouton'); });

/* L'iPhone n'a pas de vibration pour les sites : seul un interrupteur d'iOS que l'on bascule fait vibrer. Jusqu'à iOS 26.4, un script peut le basculer ;
   ensuite il faut que le doigt touche l'interrupteur lui-même, d'où ceux, invisibles, posés sur les gros boutons (inter). */
const IOS = /iPhone|iPod/.test(navigator.userAgent), bascule = () => { const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; i.ariaHidden = 'true'; return i; };
let cache;
export function vibre(p) {
  if (!p) return; if (navigator.vibrate) { try { navigator.vibrate(p); } catch { } return; } if (!IOS) return;
  if (!cache) { cache = document.createElement('label'); cache.ariaHidden = 'true'; cache.style.display = 'none'; cache.append(bascule()); cache.addEventListener('click', e => e.stopPropagation()); document.head.append(cache); }
  let t = 0; [p].flat().forEach((d, i) => { if (i % 2 === 0) t ? setTimeout(() => cache.click(), t) : cache.click(); t += d; });
}
export function inter(boutons) { if (IOS && S.sons && !navigator.vibrate) for (const b of boutons) if (!b.querySelector('.inter')) { const i = bascule(); i.className = 'inter'; b.append(i); } }

const TEINTES = ['#ff6a3d', '#ffc61a', '#2f9bff', '#22b573', '#ff5c93', '#9a5cf0'];
/** Une pluie de confettis, qui se range toute seule. */
export function confettis(n = 46) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const b = document.createElement('div'); b.className = 'confettis'; b.ariaHidden = 'true'; document.body.append(b); let reste = n;
  for (let k = 0; k < n; k++) {
    const c = document.createElement('i'), r = Math.random; c.style.cssText = `left:${r() * 100}%;background:${TEINTES[k % 6]};width:${7 + r() * 6}px;height:${9 + r() * 9}px;border-radius:${k % 3 ? 2 : 9}px`; b.append(c);
    c.animate([{ transform: `translate(0,-20px) rotate(0)` }, { transform: `translate(${(r() - .5) * 140}px,${innerHeight + 40}px) rotate(${(r() - .5) * 1400}deg)` }], { duration: 1700 + r() * 1500, delay: r() * 500, easing: 'cubic-bezier(.2,.4,.6,1)', fill: 'both' }).onfinish = () => { if (!--reste) b.remove(); };
  }
}
