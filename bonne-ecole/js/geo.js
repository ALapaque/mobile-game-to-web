// La géométrie : des figures écrites en quelques mots, dessinées, et des constructions que l'on sait vérifier. Rien ici ne touche à la page.
// Les points ont des coordonnées en centimètres, y vers le haut : { A: [2, 1], B: [8, 1] }. Un nom : une majuscule, suivie ou non de chiffres ou de ' (A').
// Un trait s'écrit comme en classe :
//   [AB] segment   (AB) droite   [AB) demi-droite   c(A,B) cercle de centre A passant par B   c(A,3) de rayon 3   c(O,AB) de rayon AB
//   perp(AB,C) perpendiculaire à (AB) par C   para(AB,C) parallèle   ang(O,A,50) demi-droite qui fait 50° avec [OA), vers la gauche ; -50 : vers la droite   .C un point
// Un point Z1, Z2… sert à dessiner sans se montrer.
// Et pour habiller : poly(A,B,C,teinte)  droit(A,B,C)  arc(A,B,C,50°)  egal(AB,2)  cote(AB,5 cm)  txt(M,mot)  cotes : cote(BA,…) passe de l'autre côté
// Devant, une couleur : rouge: bleu: vert: pale: tirets: (à combiner : rouge:tirets:[AB])
export const EPS = .02;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), r2 = v => Math.round(v * 100) / 100, moins = (p, q) => [p[0] - q[0], p[1] - q[1]];
/* ---------- les calculs, utiles aussi pour écrire les solutions ---------- */
export { dist };
export const milieu = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const vers = (a, b, d) => { const l = dist(a, b); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
export const plus = (a, v, k = 1) => [a[0] + v[0] * k, a[1] + v[1] * k];
export const vect = (a, b) => moins(b, a);
export const tourne = (p, o, deg) => { const t = deg * Math.PI / 180, [x, y] = moins(p, o), c = Math.cos(t), s = Math.sin(t); return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
export const homo = (p, o, k) => [o[0] + (p[0] - o[0]) * k, o[1] + (p[1] - o[1]) * k];
export const pied = (p, a, b) => { const u = moins(b, a), t = ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2); return [a[0] + u[0] * t, a[1] + u[1] * t]; };
export const miroir = (p, a, b) => { const h = pied(p, a, b); return [2 * h[0] - p[0], 2 * h[1] - p[1]]; };
export const coupe = (a, b, c, d) => { const u = moins(b, a), v = moins(d, c), D = u[0] * v[1] - u[1] * v[0]; if (Math.abs(D) < 1e-9) return null; const t = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / D; return [a[0] + u[0] * t, a[1] + u[1] * t]; };
/** Les points communs à deux cercles. Le premier est à gauche quand on va de a vers b. */
export const cercles = (a, ra, b, rb) => { const d = dist(a, b); if (d < 1e-9 || d > ra + rb + 1e-9 || d < Math.abs(ra - rb) - 1e-9) return []; const x = (d * d + ra * ra - rb * rb) / 2 / d, h = Math.sqrt(Math.max(0, ra * ra - x * x)), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], m = [a[0] + u[0] * x, a[1] + u[1] * x]; return h < 1e-6 ? [m] : [[m[0] - u[1] * h, m[1] + u[0] * h], [m[0] + u[1] * h, m[1] - u[0] * h]]; };
/** La mesure de l'angle ABC, en degrés. */
export const angle = (a, b, c) => { const u = moins(a, b), v = moins(c, b); return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)))) * 180 / Math.PI; };
/** Un cube en perspective cavalière : la face avant ABCD (A en bas à gauche), la face arrière EFGH derrière. */
export const cube = (x, y, c, k = .5, deg = 40) => { const f = [k * c * Math.cos(deg * Math.PI / 180), k * c * Math.sin(deg * Math.PI / 180)], A = [x, y], B = [x + c, y], C = [x + c, y + c], D = [x, y + c]; return { A, B, C, D, E: plus(A, f), F: plus(B, f), G: plus(C, f), H: plus(D, f) }; };

/* ---------- lire une figure ---------- */
const noms = s => s.match(/[A-Z][\d'′]*/g) || [], clair = n => n.replace(/'/g, '′');
/** Un trait écrit devient un objet. t : seg, dr, demi, c, pt, ou un habillage. */
export function lis(src, P) {
  let s = src; const col = []; for (let m; (m = s.match(/^(rouge|bleu|vert|pale|tirets|fin):/)); s = s.slice(m[0].length)) col.push(m[1]);
  const pt = n => { const p = P[n.replace(/′/g, "'")]; if (!p) throw new Error(`point ${n} inconnu dans ${src}`); return p; }, o = { src: s, col };
  let m; if ((m = s.match(/^([[(])([A-Z][\d'′]*)([A-Z][\d'′]*)([\])])$/))) { const t = m[1] + m[4]; return { ...o, t: t === '[]' ? 'seg' : t === '[)' ? 'demi' : t === '()' ? 'dr' : 'demi', a: pt(t === '(]' ? m[3] : m[2]), b: pt(t === '(]' ? m[2] : m[3]) }; }
  if ((m = s.match(/^\.([A-Z][\d'′]*)$/))) return { ...o, t: 'pt', p: pt(m[1]), n: m[1] };
  if (!(m = s.match(/^(\w+)\((.*)\)$/))) throw new Error('trait illisible : ' + src); const [, f, r] = m, a = r.split(',').map(x => x.trim()), deux = x => { const [p, q] = noms(x); return [pt(p), pt(q)]; };
  if (f === 'c') { const c = pt(a[0]), d = noms(a[1]); return { ...o, t: 'c', o: c, r: d.length === 2 ? dist(pt(d[0]), pt(d[1])) : d.length ? dist(c, pt(d[0])) : +a[1], par: d }; }
  if (f === 'perp' || f === 'para') { const [p, q] = deux(a[0]), c = pt(a[1]), u = moins(q, p), l = Math.hypot(...u), v = f === 'perp' ? [-u[1] / l, u[0] / l] : [u[0] / l, u[1] / l]; return { ...o, t: 'dr', a: c, b: plus(c, v, 2), base: [p, q] }; }
  if (f === 'ang') { const c = pt(a[0]), d = pt(a[1]); return { ...o, t: 'demi', a: c, b: tourne(d, c, +a[2]), tol: 2.05, base: [c, d] }; }
  if (f === 'poly') { const n = a.filter(x => /^[A-Z][\d'′]*$/.test(x)); return { ...o, t: 'poly', l: n.map(pt), fond: a.find(x => !n.includes(x)) || '' }; }
  if (f === 'droit' || f === 'arc') return { ...o, t: f, l: a.slice(0, 3).map(pt), x: a[3] || '', ray: +a[4] || 0 };
  if (f === 'egal' || f === 'cote') return { ...o, t: f, l: deux(a[0]), x: a.slice(1).join(',') };
  if (f === 'fl') { const [p, q] = deux(a[0]); return { ...o, t: 'seg', a: p, b: q, fl: 1 }; }
  if (f === 'txt') return { ...o, t: 'txt', p: pt(a[0]), x: a.slice(1).join(',') };
  throw new Error('trait inconnu : ' + src);
}
const LIGNE = { seg: 1, dr: 1, demi: 1 };
/** Où un trait droit commence et finit, en parts de [ab] ; la droite sort du cadre. */
const bornes = o => o.t === 'seg' ? [0, 1] : o.t === 'demi' ? [0, 1e4] : [-1e4, 1e4];
const sur = (o, p, e = EPS) => { if (!LIGNE[o.t]) return Math.abs(dist(o.o, p) - o.r) < e; const l = dist(o.a, o.b), t = ((p[0] - o.a[0]) * (o.b[0] - o.a[0]) + (p[1] - o.a[1]) * (o.b[1] - o.a[1])) / l / l, [i, j] = bornes(o); return dist(p, pied(p, o.a, o.b)) < e && t > i - e / l && t < j + e / l; };
export function croise(o, q) {
  let l = []; if (LIGNE[o.t] && LIGNE[q.t]) { const p = coupe(o.a, o.b, q.a, q.b); if (p) l = [p]; }
  else if (o.t === 'c' && q.t === 'c') l = cercles(o.o, o.r, q.o, q.r);
  else { const [d, c] = o.t === 'c' ? [q, o] : [o, q], h = pied(c.o, d.a, d.b), k = c.r ** 2 - dist(h, c.o) ** 2, u = moins(d.b, d.a), n = Math.hypot(...u); if (k > -1e-9) { const s = Math.sqrt(Math.max(0, k)); l = s < 1e-5 ? [h] : [plus(h, u, s / n), plus(h, u, -s / n)]; } }
  return l.filter(p => sur(o, p) && sur(q, p));
}
export const objets = l => l.filter(o => LIGNE[o.t] || o.t === 'c');
/** Les points où l'on peut accrocher un instrument : les points nommés, les bouts, les croisements et les nœuds du quadrillage. */
export function accroches({ points = {}, traits = [], grille, L, H }) {
  const l = [], T = objets(traits), met = (p, n, rang) => { if (p[0] < -.01 || p[1] < -.01 || p[0] > L + .01 || p[1] > H + .01) return; const d = l.find(q => dist(q.p, p) < EPS); if (!d) l.push({ p, n, rang }); else if (n && !d.n) d.n = n; };
  for (const n in points) if (!/^Z\d/.test(n)) met(points[n], n, 0); for (const o of T) { if (o.t === 'seg') met(o.a, '', 1), met(o.b, '', 1); else if (o.t === 'demi') met(o.a, '', 1); }
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) for (const p of croise(T[i], T[j])) met(p, '', 1);
  if (grille) for (let x = 0; x <= L; x++) for (let y = 0; y <= H; y++) met([x, y], '', 2);
  return l;
}

/* ---------- juger une construction ---------- */
const memeDroite = (o, g, e) => dist(g.a, pied(g.a, o.a, o.b)) < e && dist(g.b, pied(g.b, o.a, o.b)) < e;
const ecartAngle = (o, g) => { const u = moins(o.b, o.a), v = moins(g.b, g.a); return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)))) * 180 / Math.PI; };
/** Le tracé o réalise-t-il le but g ? */
export function realise(o, g, e = EPS) {
  if (g.t === 'pt') return o.t === 'pt' && dist(o.p, g.p) < e; if (g.t === 'c') return o.t === 'c' && dist(o.o, g.o) < e && Math.abs(o.r - g.r) < e; if (o.t !== g.t) return false;
  if (g.t === 'seg') return (dist(o.a, g.a) < e && dist(o.b, g.b) < e) || (dist(o.a, g.b) < e && dist(o.b, g.a) < e);
  return g.t === 'dr' ? memeDroite(o, g, e) : dist(o.a, g.a) < e && ecartAngle(o, g) < (g.tol || (e > EPS ? 3 : .2));
}
const NOM = { seg: 'un segment', dr: 'une droite', demi: 'une demi-droite', c: 'un cercle', pt: 'un point' };
const OUTIL = o => o.t === 'pt' ? 'point' : o.t === 'seg' ? 'segment' : o.src.startsWith('perp') ? 'equerre' : o.src.startsWith('para') ? 'parallele' : o.src.startsWith('ang') ? 'rapporteur' : o.t === 'dr' ? 'droite' : o.t === 'demi' ? 'demi' : o.par.length === 1 ? 'cercle' : o.par.length === 2 ? 'report' : 'rayon';
/** Complète un exercice « construire » : taille, objets lus, outils, solutions possibles. */
export function prepare(x) {
  const L = x.L || 10, H = x.H || 7.5, points = x.points || {}, donne = (x.donne || []).map(s => lis(s, points)), P = { ...points, ...x.cache }, etapes = (x.etapes || x.but).map(s => lis(s, P));
  const but = x.but || [x.etapes.at(-1)], buts = [{}, ...(x.ou || [])].map(c => but.map(s => lis(s, { ...P, ...c })));
  return { L, H, points, donne, etapes, buts, grille: !!x.grille, outils: [...new Set([...etapes.map(OUTIL), ...(x.avec || [])])], noms: etapes.filter(o => o.t === 'pt').map(o => o.n) };
}
/** faits : les tracés de l'élève. Rend vrai, faux, ou une phrase qui aide. */
export function juge(x, E, faits) {
  if (x.juge) return x.juge(faits, E); let mieux = null;
  for (const B of E.buts) { const reste = B.filter(g => !faits.some(o => realise(o, g))); if (!reste.length) { const d = faits.filter(o => LIGNE[o.t]).length, a = B.filter(g => LIGNE[g.t]).length + (x.plus ?? E.etapes.filter(o => LIGNE[o.t] && !B.some(g => realise(o, g))).length); return d > a ? 'La bonne figure est là, mais il y a un trait de trop. Touche « Annuler ».' : true; } if (!mieux || reste.length < mieux.length) mieux = reste; }
  const g = mieux[0], forme = LIGNE[g.t] && faits.find(o => LIGNE[o.t] && o.t !== g.t && memeDroite(o, g, EPS));
  if (forme) return `Au bon endroit ! Mais il faut ${NOM[g.t]}, pas ${NOM[forme.t]}.`;
  if (mieux.some(g => faits.some(o => realise(o, g, .4)))) return 'Presque ! Un tracé passe juste à côté. Accroche-le aux points et aux croisements.';
  return E.buts[0].length > 1 && mieux.length < E.buts[0].length ? `Il manque encore ${mieux.length > 1 ? 'des tracés' : NOM[g.t]}.` : false;
}
/** Refait la solution pas à pas avec les seuls outils de l'élève. Rend les défauts : une construction impossible ne doit jamais sortir. */
export function rejoue(x) {
  const d = []; let E; try { E = prepare(x); } catch (e) { return [e.message]; }
  const F = { L: E.L, H: E.H, points: { ...E.points }, traits: [...E.donne], grille: E.grille }, faits = [], P = { ...E.points, ...x.cache }, dedans = p => p[0] > .15 && p[1] > .15 && p[0] < E.L - .15 && p[1] < E.H - .15;
  for (const n in E.points) if (!/^Z\d/.test(n) && !dedans(E.points[n])) d.push(`construire : ${n} est au bord ou hors du cadre`);
  for (const o of E.etapes) {
    const A = accroches(F), tient = p => A.some(a => dist(a.p, p) < EPS) && dedans(p), faut = (p, q) => { if (!tient(p)) d.push(`construire : ${o.src}, ${q} n’est pas un point où accrocher`); }, k = OUTIL(o);
    if (k === 'point') faut(o.p, o.n); else if (['segment', 'droite', 'demi'].includes(k)) { faut(o.a, 'le début'); faut(o.b, 'la fin'); }
    else if (k === 'cercle') { faut(o.o, 'le centre'); faut(P[o.par[0].replace(/′/g, "'")], 'le point du cercle'); } else if (k === 'rayon') { faut(o.o, 'le centre'); if (o.r * 2 % 1 || o.r > 8) d.push('construire : rayon à choisir de demi en demi, jusqu’à 8'); } else if (k === 'report') { faut(o.o, 'le centre'); o.par.forEach(n => faut(P[n.replace(/′/g, "'")], n)); }
    else if (k === 'rapporteur') { faut(o.a, 'le sommet'); if (!F.traits.some(t => LIGNE[t.t] && sur(t, o.a) && sur(t, milieu(...o.base)))) d.push(`construire : ${o.src}, aucun côté où poser le rapporteur`); }
    else { faut(o.a, 'le point'); if (!F.traits.some(t => LIGNE[t.t] && memeDroite(t, { a: o.base[0], b: o.base[1] }, EPS))) d.push(`construire : ${o.src}, la droite de départ n’est pas tracée`); }
    faits.push(o); if (o.t === 'pt') F.points[o.n] = o.p; else F.traits.push(o);
  }
  const r = juge(x, E, faits); if (r !== true) d.push('construire : la solution est refusée' + (r ? ' : ' + r : '')); if (juge(x, E, []) === true) d.push('construire : réussi sans rien faire');
  for (let i = 1; i < (x.ou || []).length + 1; i++) if (juge(x, E, E.buts[i]) !== true) d.push('construire : une autre solution est refusée');
  return d;
}

/* ---------- dessiner ---------- */
const FONDS = { teinte: '#dbe5ff', jaune: '#ffe08a', rose: '#ffc4cc', vert: '#c9efd7', blanc: '#fff' };
/** Le cadre d'une figure : passe des centimètres aux pixels du dessin. */
export const cadre = (L = 10, H = 7.5) => { const u = 340 / L; return { u, L, H, l: 340, h: r2(H * u), X: x => r2(x * u), Y: y => r2((H - y) * u), px: p => [p[0] * u, (H - p[1]) * u] }; };
/** Le bout visible d'un trait droit : la droite s'arrête au cadre. */
function visible(o, K) { if (o.t === 'seg') return [o.a, o.b]; const u = moins(o.b, o.a); let i = o.t === 'demi' ? 0 : -1e4, j = 1e4; for (const [k, m] of [[0, K.L], [1, K.H]]) if (Math.abs(u[k]) > 1e-9) { const a = -o.a[k] / u[k], b = (m - o.a[k]) / u[k]; i = Math.max(i, Math.min(a, b)); j = Math.min(j, Math.max(a, b)); } return j > i ? [plus(o.a, u, i), plus(o.a, u, j)] : null; }
/** Le SVG d'un trait ou d'un habillage. */
export function trait(o, K, classe = '') {
  const C = `g ${o.col?.join(' ') || ''} ${classe}`, P = p => `${K.X(p[0])} ${K.Y(p[1])}`, { u } = K, unit = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }, texte = (p, t, c = '') => `<text class="${C} ${c}" x="${K.X(p[0])}" y="${r2((K.H - p[1]) * u + 5)}">${String(t).replace(/'/g, '′')}</text>`;
  if (o.fl) { const v = unit(o.a, o.b), b = plus(o.b, v, -3 / u), t = k => plus(plus(b, v, -11 / u), [-v[1], v[0]], k * 6 / u); return `<path class="${C}" d="M${P(o.a)}L${P(b)}M${P(t(1))}L${P(b)}L${P(t(-1))}"/>`; }
  if (LIGNE[o.t]) { const v = visible(o, K); return v ? `<path${o.col?.includes('tirets') ? '' : ' pathLength="1"'} class="${C}" d="M${P(v[0])}L${P(v[1])}"/>` : ''; }
  if (o.t === 'c') { const r = r2(o.r * u); return `<path pathLength="1" class="${C}" d="M${K.X(o.o[0] + o.r)} ${K.Y(o.o[1])}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0"/>`; }
  if (o.t === 'pt') return `<path class="${C} croix" d="M${r2(o.p[0] * u - 5)} ${r2((K.H - o.p[1]) * u - 5)}l10 10m0-10-10 10"/>`;
  if (o.t === 'poly') return `<path class="${C} poly" style="${o.fond ? `fill:${FONDS[o.fond] || o.fond}` : ''}" d="M${o.l.map(P).join('L')}Z"/>`;
  if (o.t === 'droit') { const [a, b, c] = o.l, v = unit(b, a), w = unit(b, c), t = 12 / u; return `<path class="${C} droit" d="M${P(plus(b, v, t))}L${P(plus(plus(b, v, t), w, t))}L${P(plus(b, w, t))}"/>`; }
  if (o.t === 'arc') { const [a, b, c] = o.l, v = unit(b, a), w = unit(b, c), m = unit([0, 0], [v[0] + w[0], v[1] + w[1]]), r = (o.ray || 24) / u, k = r + (12 + String(o.x).length * 2.5) / u, s = v[0] * w[1] - v[1] * w[0] > 0 ? 0 : 1; return `<path class="${C} arc" d="M${P(plus(b, v, r))}A${r2(r * u)} ${r2(r * u)} 0 0 ${s} ${P(plus(b, w, r))}"/>${o.x ? texte(plus(b, m, k), o.x, 'arct') : ''}`; }
  if (o.t === 'egal') { const [a, b] = o.l, v = unit(a, b), m = milieu(a, b), n = +o.x || 1; return [...Array(n)].map((_, i) => { const q = plus(m, v, (i - (n - 1) / 2) * 5 / u), e = [(-v[1] * 7 + v[0] * 2) / u, (v[0] * 7 + v[1] * 2) / u]; return `<path class="${C} egal" d="M${P(plus(q, e))}L${P(plus(q, e, -1))}"/>`; }).join(''); }
  if (o.t === 'cote') { const [a, b] = o.l, v = unit(a, b), n = [v[1], -v[0]], m = milieu(a, b); return texte(plus(m, n, (14 + Math.abs(n[0]) * String(o.x).length * 3.4) / u), o.x, 'cotet'); }
  if (o.t === 'txt') return texte(o.p, o.x); return '';
}
/** Les points et leurs noms : chaque nom se met là où il y a de la place. */
export function pointsSvg(points, traits, K, classe = '') {
  const T = traits.filter(o => LIGNE[o.t] || o.t === 'c' || o.t === 'poly'), segs = T.flatMap(o => o.t === 'poly' ? o.l.map((p, i) => [p, o.l[(i + 1) % o.l.length]]) : LIGNE[o.t] ? [visible(o, K)].filter(Boolean) : []), textes = traits.filter(o => o.t === 'arc' || o.t === 'droit').map(o => { const [a, b, c] = o.l, u = vers(b, a, 1), v = vers(b, c, 1), m = milieu(u, v); return dist(m, b) < .01 ? b : vers(b, m, 30 / K.u); });
  const dseg = (p, [a, b]) => { const l = dist(a, b); if (l < 1e-6) return dist(p, a); const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l)); return dist(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }, mis = [];
  return Object.entries(points).filter(([n]) => !/^Z\d/.test(n)).map(([n, p]) => {
    let m = -1, q = p; for (let k = 0; k < 16; k++) { const t = k * Math.PI / 8 + Math.PI / 2, c = [p[0] + Math.cos(t) * 15 / K.u, p[1] + Math.sin(t) * 15 / K.u]; if (c[0] < .28 || c[1] < .25 || c[0] > K.L - .28 || c[1] > K.H - .25) continue; const d = Math.min(...segs.map(s => dseg(c, s)), ...T.filter(o => o.t === 'c').map(o => Math.abs(dist(o.o, c) - o.r)), ...Object.values(points).filter(z => z !== p).map(z => dist(z, c) - .05), ...mis.map(z => dist(z, c) - .25), ...textes.map(z => dist(z, c) - .2), 1); if (d > m + .01) { m = d; q = c; } }
    mis.push(q); return `<g class="pt ${classe}"><circle cx="${K.X(p[0])}" cy="${K.Y(p[1])}" r="3.6"/><text x="${K.X(q[0])}" y="${r2((K.H - q[1]) * K.u + 5)}">${clair(n)}</text></g>`;
  }).join('');
}
export const quadrillage = K => `<path class="quadrillage" d="${[...Array(Math.floor(K.L) + 1).keys()].map(i => `M${K.X(i)} 0V${K.h}`).join('')}${[...Array(Math.floor(K.H) + 1).keys()].map(i => `M0 ${K.Y(i)}H${K.l}`).join('')}"/>`;
/** Tout le contenu d'une figure. */
export function dedans({ L, H, points = {}, traits = [], grille }, K = cadre(L, H)) { const o = traits.map(s => typeof s === 'string' ? lis(s, points) : s), bas = o.filter(x => x.t === 'poly'), haut = o.filter(x => x.t !== 'poly'); return (grille ? quadrillage(K) : '') + [...bas, ...haut].map(x => trait(x, K)).join('') + pointsSvg(points, o, K); }
const svg = (K, c, alt, classe = '') => `<svg class="schema geo ${classe}" viewBox="0 0 ${K.l} ${K.h}" role="img" aria-label="${alt}">${c}</svg>`;
/** Une figure fixe. */
export const figure = (f, alt) => { const K = cadre(f.L, f.H); return svg(K, dedans(f, K), alt); };
/**
 * Une construction qui se dessine pas à pas, avec ses consignes en dessous. Toucher la figure la rejoue.
 * etapes : [[consigne, trait, trait…]] ; un point nommé apparaît à l'étape qui l'écrit (.C).
 */
export function film({ L, H, points = {}, traits = [], grille }, etapes, alt) {
  const K = cadre(L, H), lu = s => lis(s, points), E = etapes.map(([t, ...l]) => [t, l.map(lu)]), tard = new Set(E.flatMap(([, l]) => l.filter(o => o.t === 'pt').map(o => o.n))), tous = [...traits.map(lu), ...E.flatMap(e => e[1])], fixes = Object.fromEntries(Object.entries(points).filter(([n]) => !tard.has(n) && !/^Z\d/.test(n)));
  const nomme = pointsSvg(points, tous, K).match(/<g class="pt .*?<\/g>/g) || [], N = Object.keys(points).filter(n => !/^Z\d/.test(n)), g = E.map(([, l], i) => `<g class="pas" style="--i:${i}">${l.filter(o => o.t !== 'pt').map(o => trait(o, K)).join('')}${l.filter(o => o.t === 'pt').map(o => nomme[N.indexOf(o.n)] || trait(o, K)).join('')}</g>`).join('');
  return `<div class="schema film" role="button" tabindex="0" aria-label="Revoir la construction">${svg(K, (grille ? quadrillage(K) : '') + traits.map(lu).sort((a, b) => (b.t === 'poly') - (a.t === 'poly')).map(o => trait(o, K)).join('') + Object.keys(fixes).map(n => nomme[N.indexOf(n)]).join('') + g, alt, 'anime')}<ol>${E.map(([t], i) => `<li style="--i:${i}">${t}</li>`).join('')}</ol><small>Touche la figure pour la revoir</small></div>`;
}
/** Les figures que l'on bouge au doigt. f : { L, H, points, bouge: { M: p => p }, traits(P), dit(P) } ; traits peut ajouter des points avec P.X = … */
export const VIVANTES = [];
export const montreVivante = f => { const P = { ...f.points }, t = f.traits(P), K = cadre(f.L, f.H); return { html: (f.grille ? quadrillage(K) : '') + Object.keys(f.bouge).map(n => `<circle class="poignee" cx="${K.X(P[n][0])}" cy="${K.Y(P[n][1])}" r="13"/>`).join('') + dedans({ points: P, traits: t }, K), dit: f.dit?.(P) || '' }; };
export const vivante = (f, alt) => { const K = cadre(f.L, f.H), m = montreVivante(f); return `<div class="schema vivante" data-v="${VIVANTES.push(f) - 1}"><svg class="geo" viewBox="0 0 ${K.l} ${K.h}" role="img" aria-label="${alt}">${m.html}</svg><p aria-live="polite">${m.dit}</p><small>Bouge le point entouré avec ton doigt</small></div>`; };
/** Un nombre à la française, avec d chiffres après la virgule au plus. */
export const nb = (v, d = 1) => String(+v.toFixed(d)).replace('.', ',').replace('-', '−');
