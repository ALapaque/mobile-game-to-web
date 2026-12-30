// La fête de village : une baraque se lève à chaque bonne réponse. Le ciel passe du jour à la nuit pendant la minute.
import { scene, village, boule, chien, TOUT } from './dessins.js';
import { play } from './audio.js';
export { TOUT };
export const calme = matchMedia('(prefers-reduced-motion: reduce)');
const decor = document.getElementById('decor');
decor.innerHTML = `<div class="ciel"></div><i class="soleil"></i><div class="nuit"></div><div class="sol">${village}<div class="stands">${scene()}</div><div class="terre"></div></div>`;
const els = [...decor.querySelectorAll('.stand')], nuit = decor.querySelector('.nuit'), soleil = decor.querySelector('.soleil');
const hasard = (a, b) => a + Math.random() * (b - a);
let leves = 0;
/** Pose l'horizon à y pixels du haut, avec des baraques à l'échelle e. */
export function horizon(y, e) { decor.style.setProperty('--y', Math.round(y) + 'px'); decor.style.setProperty('--e', e.toFixed(3)); }
export function leve(n) {
  n = Math.max(0, Math.min(TOUT, n));
  els.forEach((e, i) => { const la = i < n; if (la === e.classList.contains('la')) return; e.style.transitionDelay = la ? Math.max(0, i - leves) * .07 + 's' : ''; e.classList.toggle('la', la); });
  if (n > leves) play('surgit', 1 + n * .04, .12); leves = n;
}
export function danse() { if (calme.matches) return; els.forEach((e, i) => { if (!e.classList.contains('la')) return; const s = e.firstElementChild; s.getAnimations().forEach(a => a.id === 'd' && a.cancel()); s.animate([{ transform: 'none' }, { transform: 'scale(1.12,.82)', offset: .25 }, { transform: 'translateY(-14%) scale(.94,1.1) rotate(3deg)', offset: .55 }, { transform: 'scale(1.05,.94)', offset: .8 }, { transform: 'none' }], { id: 'd', duration: 620, delay: i * 50, easing: 'ease-in-out' }); }); }
// Le jour baisse : t va de 0 (plein jour) à 1 (nuit). « ms » : temps qui reste pour finir le trajet, 0 pour figer.
let av = [];
export function jour(t, ms = 0) {
  av.forEach(a => a.cancel()); av = [];
  const pose = x => ({ n: { opacity: Math.max(0, (x - .25) / .75) }, s: { transform: `translateY(calc(var(--y) * ${(x * .95).toFixed(3)}))` } });
  const a = pose(t); nuit.style.opacity = a.n.opacity; soleil.style.transform = a.s.transform;
  if (ms > 0) { const k = [0, .25, .5, .75, 1].map(u => pose(t + (1 - t) * u)); av = [nuit.animate(k.map(x => x.n), { duration: ms, fill: 'forwards' }), soleil.animate(k.map(x => x.s), { duration: ms, fill: 'forwards' })]; }
}
export const fige = () => av.forEach(a => a.pause());

const COULEURS = ['#ffc21a', '#e63323', '#0fa596', '#fff3d6', '#d92a7c', '#1f62e0'];
export function eclats(x, y, n = 8, force = 1, couleurs = COULEURS) {
  if (calme.matches) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = force > 1 ? hasard(0, Math.PI * 2) : -hasard(.1, .9) * Math.PI, d = hasard(26, 74) * force, t = hasard(6, 12), dx = Math.cos(a) * d, dy = Math.sin(a) * d; p.className = 'eclat'; p.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t * (i % 2 ? .5 : 1)}px;background:${couleurs[i % couleurs.length]}`; document.body.append(p);
    p.animate([{ transform: 'translate(-50%,-50%) scale(.3)', easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${dx}px,${dy}px) rotate(${hasard(-200, 200)}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${dx * 1.2}px,${dy + 90}px) rotate(${hasard(-400, 400)}deg) scale(.6)`, opacity: 0 }], { duration: hasard(700, 1200), fill: 'forwards' }).onfinish = () => p.remove();
  }
}
/** Une salve de confettis tombe sur tout l'écran. */
export function confettis(n = 46) {
  if (calme.matches) return;
  for (let i = 0; i < n; i++) { const p = document.createElement('i'), t = hasard(8, 15); p.className = 'eclat'; p.style.cssText = `left:${hasard(0, 100)}%;top:-24px;width:${t}px;height:${t * hasard(.4, 1)}px;background:${COULEURS[i % 6]}`; document.body.append(p); p.animate([{ transform: 'none' }, { transform: `translate(${hasard(-90, 90)}px,${innerHeight + 60}px) rotate(${hasard(-900, 900)}deg)` }], { duration: hasard(1700, 3400), delay: hasard(0, 900), easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'forwards' }).onfinish = () => p.remove(); }
}
let feu = 0;
export function feux(n = 6) { const v = ++feu, u = () => { if (v !== feu || !n--) return; eclats(hasard(.15, .85) * innerWidth, hasard(.1, .34) * innerHeight, 16, 1.5); setTimeout(u, hasard(380, 700)); }; u(); }
export const stop = () => { feu++; };

/** La boule roule jusqu'à la quille, puis « fini » la fait tomber. */
export function roule(cible, fini) {
  if (calme.matches) return fini();
  const r = cible.getBoundingClientRect(), b = document.createElement('i'), x1 = r.left + r.width / 2, y1 = r.bottom - 16, x0 = innerWidth / 2 + (x1 < innerWidth / 2 ? 50 : -50), y0 = innerHeight + 30; b.className = 'boule'; b.innerHTML = boule; document.body.append(b);
  b.animate([{ transform: `translate(${x0}px,${y0}px) scale(1.5) rotate(0)` }, { transform: `translate(${x1}px,${y1}px) scale(.8) rotate(-620deg)`, offset: .72 }, { transform: `translate(${x1 + (x1 - x0) * .12}px,${y1 - 40}px) scale(.6) rotate(-760deg)`, opacity: 0 }], { duration: 330, easing: 'cubic-bezier(.3,.3,.6,1)', fill: 'forwards' }).onfinish = () => b.remove();
  setTimeout(fini, 225);
}
/** Cornichon traverse l'écran au galop. */
export function galope(y) {
  play('aboie'); play('aboie', 1.12, .22); play('aboie', .95, .5); if (calme.matches) return;
  const c = document.createElement('i'); c.className = 'galop'; c.innerHTML = chien(); c.style.top = y - 70 + 'px'; document.body.append(c); const w = innerWidth, k = [];
  for (let i = 0; i <= 8; i++) k.push({ transform: `translate(${-150 + (w + 300) * i / 8}px,${i % 2 ? -26 : 0}px) rotate(${i % 2 ? -7 : 6}deg)`, easing: i % 2 ? 'ease-in' : 'ease-out' });
  c.animate(k, { duration: 1150, fill: 'forwards' }).onfinish = () => c.remove();
}
