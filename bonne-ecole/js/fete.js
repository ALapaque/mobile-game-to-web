// Les sons et la fête. Tout est fabriqué sur place, sans fichier à télécharger.
import { contexte } from './voix.js';
import { S } from './save.js';
const AIRS = { bon: [[660, 0], [880, .09]], faux: [[260, 0], [208, .13]], touche: [[520, 0]], coquille: [[1180, 0], [1560, .05]], fini: [[523, 0], [659, .11], [784, .22], [1047, .35]], coffre: [[392, 0], [523, .1], [659, .2], [784, .3], [1047, .42], [1319, .55]] };
/** cran : plus haut à chaque bonne réponse d'affilée. */
export function son(nom, cran = 0) {
  const ac = contexte(); if (!S.sons || !ac || ac.state !== 'running') return; const t = ac.currentTime + .01, m = 2 ** (Math.min(cran, 8) / 12);
  for (const [f, d] of AIRS[nom]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = nom === 'faux' ? 'sine' : 'triangle'; o.frequency.value = f * m; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(nom === 'touche' ? .05 : .16, t + d + .012); g.gain.exponentialRampToValueAtTime(.001, t + d + (nom === 'fini' || nom === 'coffre' ? .5 : .24)); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + .55); }
}
const TEINTES = ['#ff6a3d', '#ffc61a', '#2f9bff', '#22b573', '#ff5c93', '#9a5cf0'];
/** Une pluie de confettis, qui se range toute seule. */
export function confettis(n = 46) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const b = document.createElement('div'); b.className = 'confettis'; b.ariaHidden = 'true'; document.body.append(b); let reste = n;
  for (let k = 0; k < n; k++) {
    const c = document.createElement('i'), r = Math.random; c.style.cssText = `left:${r() * 100}%;background:${TEINTES[k % 6]};width:${7 + r() * 6}px;height:${9 + r() * 9}px;border-radius:${k % 3 ? 2 : 9}px`; b.append(c);
    c.animate([{ transform: `translate(0,-20px) rotate(0)` }, { transform: `translate(${(r() - .5) * 140}px,${innerHeight + 40}px) rotate(${(r() - .5) * 1400}deg)` }], { duration: 1700 + r() * 1500, delay: r() * 500, easing: 'cubic-bezier(.2,.4,.6,1)', fill: 'both' }).onfinish = () => { if (!--reste) b.remove(); };
  }
}
