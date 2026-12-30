// Le pré vivant : un oiseau sème, et un morceau de la ferme pousse à chaque étape de la partie.
// Le nombre d'éléments ne dépend que de ce que tout le monde sait déjà (joueurs passés, tours, votes), jamais d'un rôle ni d'un mot.
import { play } from './audio.js';
const E = '#231942', C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, T = (d, f, plus = '') => `<path d="${d}" fill="${f}" ${plus}/>`;
const trait = (d, c, l, plus = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
const M = 'var(--mur)', M2 = 'var(--mur2)', R = 'var(--toit)', R2 = 'var(--toit2)', F = 'var(--feuille)', F2 = 'var(--feuille2)', B = 'var(--bois)', P = 'var(--paille)', P2 = 'var(--paille2)', L = 'var(--lampe)';
const fleur = (x, y, h, r) => trait(`M${x} 100Q${x - 5} ${y + h / 2} ${x} ${y}`, F2, 4.5) + T(`M${x - 2} ${y + h * .6}q-17-3-19-17 17 0 19 17M${x - 2} ${y + h * .7}q15-6 15-18-15 3-15 18`, F2) + `<g transform="translate(${x} ${y})">${[0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<ellipse cy="${-r}" rx="${r * .4}" ry="${r * .62}" fill="${P}" transform="rotate(${a})"/>`).join('')}${C(0, 0, r * .72, B)}</g>`;
const ART = {
  ferme: ['0 0 130 100', T('M12 42H118V104H12Z', R) + T('M80 42H118V104H80Z', R2) + T('M4 46L24 16H106L126 46Z', M2) + T('M4 46L24 16H56L38 46Z', M) + T('M44 104V62H76V104Z', M) + trait('M46 64L74 102M74 64L46 102M46 64H74', R2, 3.5) + T('M90 58H108V76H90Z', L) + trait('M99 58V76M90 67H108', M, 3) + T('M20 58H34V72H20Z', L) + T('M56 26a9 9 0 0 1 18 0v8H56Z', L)],
  moulin: ['0 0 120 150', T('M42 62H78L88 154H32Z', M) + T('M64 62H78L88 154H64Z', M2) + T('M36 66Q38 38 60 36 82 38 84 66Z', R) + T('M60 36Q82 38 84 66H66Q68 48 60 36Z', R2) + T('M50 154V130a10 10 0 0 1 20 0V154Z', B) + T('M53 84h14v16H53Z', L) + `<g class="ailes">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 60 58)">${trait('M60 58V6', B, 3.5)}${T('M61 10H77V46H61Z', M)}${trait('M61 22H77M61 34H77', B, 2)}</g>`).join('')}</g>` + C(60, 58, 5.5, E)],
  tournesols: ['0 0 100 100', `<g class="brise">${fleur(24, 46, 54, 14)}${fleur(52, 24, 76, 17)}${fleur(80, 54, 46, 13)}</g>`],
  barriere: ['0 0 130 70', trait('M4 32L126 26M4 52L126 48', B, 8) + [16, 48, 80, 112].map((x, i) => T(`M${x - 7} 74V${16 - i}l7-10 7 10V74Z`, M) + T(`M${x} ${6 - i}l7 10V74H${x}Z`, M2)).join('')],
  ballon: ['0 0 100 140', T('M50 4C18 4 4 28 8 52 12 74 34 90 40 104H60C66 90 88 74 92 52 96 28 82 4 50 4Z', R) + T('M50 4C34 4 26 28 28 52 30 74 42 90 45 104H55C58 90 70 74 72 52 74 28 66 4 50 4Z', M) + T('M50 4C46 20 44 80 48 104H52C56 80 54 20 50 4Z', R2) + trait('M40 104L42 118M60 104L58 118', B, 2) + C(44, 115, 6, M) + C(56, 115, 6, M) + C(50, 112, 7, M) + `<ellipse cx="50" cy="116" rx="4.500" ry="5.500" fill="${E}"/>` + T('M38 118H62L59 136H41Z', B) + trait('M39 125H61', P2, 2.5)],
  pommier: ['0 0 110 120', T('M48 124Q52 90 46 70H64Q60 90 66 124Z', B) + trait('M54 88L36 66M58 84L74 64', B, 6) + `<g class="brise">` + C(30, 56, 25, F2) + C(80, 56, 25, F2) + C(55, 34, 31, F2) + C(28, 52, 22, F) + C(76, 51, 22, F) + C(54, 30, 28, F) + C(52, 56, 22, F) + [[28, 44], [50, 22], [74, 40], [42, 60], [66, 62], [86, 58]].map(([x, y]) => C(x, y, 5.5, R)).join('') + '</g>'],
  meule: ['0 0 100 74', C(50, 40, 36, P2) + C(46, 40, 34, P) + trait('M46 40c4-7 14-2 11 7-4 11-23 9-25-5-2-17 18-25 31-14 14 12 7 35-13 38-16 2-29-8-31-22', P2, 3.5) + trait('M18 72l-6-9M30 75l-3-8M66 75l5-9M80 71l8-8', P, 4)],
  epouvantail: ['0 0 100 140', trait('M50 144V60M12 66H88', B, 6) + `<g class="brise">` + T('M26 58H74L70 106H30Z', R) + T('M52 58H74L70 106H52Z', R2) + T('M26 58L8 60V76L28 74ZM74 58L92 60V76L72 74Z', R) + trait('M8 62l-7-4M8 68H0M8 74l-6 5M92 62l7-4M92 68h8M92 74l6 5M34 106v8M44 106v10M56 106v10M66 106v8', P, 3.5) + T('M54 82h12v12H54Z', P) + C(50, 40, 18, M) + C(44, 38, 2.6, E) + C(57, 38, 2.6, E) + trait('M42 46Q50 53 58 46', E, 2.5) + T('M24 28H76L72 22H64L58 4H42L36 22H28Z', B) + T('M36 22H64L63 17H37Z', P) + '</g>'],
  champignons: ['0 0 90 70', T('M24 74Q28 54 26 42H42Q40 54 46 74Z', M) + T('M6 44Q8 14 34 14 60 14 62 44 34 52 6 44Z', R) + C(22, 32, 5, M) + C(38, 24, 5.5, M) + C(50, 36, 4, M) + T('M62 74Q64 62 63 54H74Q73 62 77 74Z', M) + T('M48 56Q50 34 68 34 86 34 88 56 68 62 48 56Z', R2) + C(62, 46, 3.5, M) + C(75, 44, 4, M)],
};
// Crêtes des trois collines (mêmes courbes que le dessin), pour planter chaque élément sur l'herbe
const CRETES = [[[0, 90], [70, 20], [150, 30], [220, 80], [290, 130], [350, 110], [400, 50]], [[0, 150], [90, 90], [190, 130], [260, 160], [330, 190], [360, 150], [400, 120]], [[0, 220], [110, 170], [260, 180], [400, 215]]];
function crete(k, x) {
  const c = CRETES[k], d = x > c[3][0] ? 3 : 0, b = (t, a) => (1 - t) ** 3 * c[d][a] + 3 * (1 - t) ** 2 * t * c[d + 1][a] + 3 * (1 - t) * t * t * c[d + 2][a] + t ** 3 * c[d + 3][a];
  let u = 0, v = 1; for (let i = 0; i < 20; i++) { const m = (u + v) / 2; b(m, 0) < x ? u = m : v = m; } return (300 - b(u, 1)) / 300 * 64;
}
// Dessin, colline (-1 : dans le ciel), x en %, hauteur en % de l'écran. Dans l'ordre où ils poussent.
const PLAN = [['ferme', 0, 15, 10.5], ['moulin', 0, 87, 20], ['tournesols', 2, 8, 9.5], ['barriere', 2, 89, 5], ['ballon', -1, 13, 12.5], ['pommier', 0, 53, 12], ['meule', 1, 11, 5.5], ['epouvantail', 1, 92, 12], ['champignons', 2, 70, 4.6]];
export const TOUT = PLAN.length;
const decor = document.getElementById('decor');
// Page d'une version précédente encore en cache (réseau lent) : on y remet les collines, pour que le jeu démarre quand même.
if (!decor.querySelector('.ciel')) {
  decor.querySelector('svg')?.remove();
  decor.insertAdjacentHTML('beforeend', '<div class="ciel"></div>' + CRETES.map((c, i) => `<svg class="colline" viewBox="0 0 400 300" preserveAspectRatio="none"><path class="c${i + 1}" d="M${c[0]}C${c.slice(1).join(' ')}V300H0Z"/></svg>`).join(''));
}
const ciel = decor.querySelector('.ciel'), calme = matchMedia('(prefers-reduced-motion: reduce)'), els = [];
const plans = decor.querySelectorAll('.colline');
PLAN.forEach(([n, k, x, h], i) => {
  const e = document.createElement('span'); e.className = 'pousse' + (k < 0 ? ' vole' : ''); e.innerHTML = `<svg viewBox="${ART[n][0]}">${ART[n][1]}</svg>`;
  e.style.cssText = `left:${x}%;height:${h}%;${k < 0 ? 'top:19%' : `bottom:${crete(k, x * 4) - .7}%`};--t:${-i * .83}s`;
  // Derrière sa colline, sauf la dernière, devant
  k < 0 ? ciel.append(e) : plans[k].before(e); els.push(e); e.x = x; e.sol = k;
});
els.forEach(e => { if (e.sol >= 0) e.style.bottom = parseFloat(e.style.bottom) - .5 + '%'; });

let leves = 0, gen = 0, vols = 0, attente = [];
const hasard = (a, b) => a + Math.random() * (b - a);
const pied = e => { const r = decor.getBoundingClientRect(), h = parseFloat(e.style.height) / 100 * r.height; return e.sol < 0 ? [e.x / 100 * r.width, r.height * .19 + h / 2] : [e.x / 100 * r.width, r.height * (1 - parseFloat(e.style.bottom) / 100)]; };
const COULEURS = ['#fff6e4', '#ffd54a', '#8fc93f', '#ff63a8', '#fff6e4', '#38bdf2'];
// Éclats : pétales et brins, animés par transform et opacity seulement
export function eclats(x, y, n = 9, force = 1, hote = decor) {
  if (calme.matches) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = -Math.PI * (force > 1 ? hasard(-1, 1) : hasard(.08, .92)), d = hasard(34, 88) * force, t = hasard(7, 14), dx = Math.cos(a) * d, dy = Math.sin(a) * d; p.className = 'petale'; p.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t * (i % 2 ? 1 : .6)}px;background:${COULEURS[i % 6]}`; hote.append(p);
    p.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${dx}px,${dy}px) rotate(${hasard(-200, 200)}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${dx * 1.25}px,${dy + 70}px) rotate(${hasard(-400, 400)}deg) scale(.6)`, opacity: 0 }], { duration: hasard(800, 1300) }).onfinish = () => p.remove();
  }
}
const OISEAU = `<svg viewBox="0 0 60 44"><path d="M12 26L0 18 3 32Z" fill="#1c5fc0"/><ellipse cx="29" cy="26" rx="19" ry="13" fill="#2f7de8"/><path d="M20 34Q30 42 42 33 38 24 28 26Z" fill="#ffd54a"/><circle cx="44" cy="17" r="10" fill="#2f7de8"/><circle cx="46" cy="19" r="6" fill="#fff6e4"/><circle cx="47" cy="16" r="2.200" fill="${E}"/><path d="M53 16L60 19 53 22Z" fill="#ff7a1a"/><g class="aile"><path d="M32 24Q16 20 14 2 32 4 38 20Z" fill="#1c5fc0"/></g></svg>`;
function oiseau(x0, y0, x1, y1, arrive) {
  const o = document.createElement('i'), l = decor.clientWidth, s = x1 < x0 ? -1 : 1, haut = Math.min(y0, y1) - 70; o.className = 'oiseau'; o.innerHTML = OISEAU; document.body.append(o); vols++;
  const e = (x, y, c = s, r = 0) => `translate(${x}px,${y}px) scaleX(${c}) rotate(${r}deg)`, sortie = x1 < l / 2 ? -80 : l + 80, s2 = sortie < x1 ? -1 : 1, n = 14, pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, q = (a, b, c) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c; pts.push({ transform: e(q(x0, (x0 + x1) / 2, x1), q(y0, haut, y1 - 26), s, (t - .5) * 34), opacity: t < .08 ? 0 : 1 }); }
  o.animate(pts, { duration: 620, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { arrive(); o.animate([{ transform: e(x1, y1 - 26, s2) }, { transform: e((x1 + sortie) / 2, y1 - 90, s2, -18), offset: .5 }, { transform: e(sortie, y1 - 190, s2, -24) }], { duration: 800, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { o.remove(); vols--; }; };
}
function leve(e, petales = true) { if (e.classList.contains('la')) return; e.classList.add('la'); if (petales) { const [x, y] = pied(e); eclats(x, y); } }
// Fait pousser le pré jusqu'à n éléments. depart : point touché, d'où l'oiseau s'envole ; fete : tout le décor danse.
export function pousse(n, depart, fete = false) {
  const g = ++gen; attente.forEach(clearTimeout); attente = []; const plus = (ms, f) => attente.push(setTimeout(() => { if (g === gen) f(); }, ms));
  els.forEach((e, i) => { if (i >= n) e.classList.remove('la', 'danse'); else if (i < leves) leve(e, false); });
  const neufs = els.slice(leves, n); leves = n; decor.classList.toggle('fete', fete);
  if (!neufs.length) return;
  if (depart && !calme.matches && !vols) {
    const [x, y] = pied(neufs[0]); play('pepie'); oiseau(depart[0], depart[1], x, y, () => { if (g !== gen) return; neufs.forEach((e, i) => plus(i * 130, () => { leve(e); play('surgit', 1 + i * .05); play('note', 1 + ((leves + i) % 6) * .12, .12); })); });
  } else neufs.forEach((e, i) => plus(260 + i * 110, () => { leve(e); play('surgit', .9 + i * .06); }));
}
export function danse() { els.forEach((e, i) => { if (!e.classList.contains('la')) return; e.classList.remove('danse'); void e.offsetWidth; e.style.setProperty('--k', i * 55 + 'ms'); e.classList.add('danse'); }); }
export function feux() { if (calme.matches) return; const l = innerWidth, h = innerHeight; [[.24, .2], [.78, .15], [.5, .28], [.15, .36], [.85, .34]].forEach(([x, y], i) => setTimeout(() => { eclats(x * l, y * h, 18, 1.5, document.body); play('pop', .7 + i * .1); }, 350 + i * 330)); }
