// Les règles, sans aucun dessin. Une unité = la largeur d'un étage.
// Chaque étage posé a sa propre cote, et les cotes se multiplient. Mieux il est centré, meilleure est la cote et plus faible est le risque,
// mais le hasard compte toujours : même un étage bien visé peut être emporté par le vent.
export const H = .62, SOCLE = .84, PILE = .07, BORD = .5, CHUTE = .36;   // hauteur d'un étage, du rez-de-chaussée, tolérance d'un étage pile, décalage qui fait tout tomber, durée de la chute
export const MISES = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000], MIN = MISES[0], MAX = MISES.at(-1);
export const PLAFOND = 100;   // coefficient maximal : la partie s'encaisse alors toute seule
export const SECOURS = 200;   // la mairie complète la bourse quand elle passe sous la plus petite mise
/** La roue du temple, dix secteurs égaux, dans l'ordre du dessin. 0 : gel du gain. */
export const ROUE = [1.5, 3, 2, 5, 0, 1.5, 7, 2, 3, 5];
export const AMPLE = .74;     // amplitude du balancement de la grue
export const allure = n => 2.1 + Math.min(1.1, .07 * n);   // radians par seconde

export const nouvelle = mise => ({ mise, xs: [0], ks: [''], cs: [1], n: 0, coef: 1, garde: 0 });
export const gain = (t, c = t.coef) => Math.floor(t.mise * c + 1e-6);
export const justesse = dx => Math.max(0, 1 - Math.abs(dx) / BORD);
const cinq = v => Math.round(v * 20) / 20, gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

/** Chance que l'étage soit emporté par le vent. Le premier étage est presque sûr. */
export const risque = (n, q) => n ? .115 + .3 * (1 - q) ** 1.5 : .03 + .2 * (1 - q) ** 1.5;
/** Cote d'un étage posé, de 5 en 5 centièmes. */
export const cote = (n, q, rnd = Math.random) => Math.min(4, Math.max(.4, cinq((n ? .76 + .32 * q : .6 + .42 * q) * Math.exp(.32 * gauss(rnd)))));
/** Étage bonus, révélé une fois posé. Plus aucun bonus après un gel. */
export function bonus(t, rnd = Math.random) { if (t.garde || !t.n) return ''; const q = rnd(); return q < .03 ? 'gel' : q < .055 ? 'temple' : q < .085 ? 'triple' : ''; }
export const tourne = (rnd = Math.random) => Math.floor(rnd() * ROUE.length);   // secteur de la roue
export const multiplie = (t, c) => { t.coef = Math.min(PLAFOND, Math.round(t.coef * c * 100) / 100); return t.coef; };
export const gele = t => { t.garde = Math.max(t.garde, t.coef); };
/** Pose un étage à dx du précédent avec sa cote. */
export function poser(t, dx, c, k = '') { t.xs.push(t.xs.at(-1) + dx); t.ks.push(k); t.cs.push(c); t.n++; multiplie(t, c); if (k === 'gel') gele(t); }
/** Les trois étages offerts valent au moins ×1. */
export const offert = (rnd = Math.random) => Math.max(1, cinq(1.02 * Math.exp(.22 * gauss(rnd))));
