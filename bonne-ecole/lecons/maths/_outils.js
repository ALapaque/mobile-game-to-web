// Les aides des leçons de maths : nombres écrits à la française et figures. Le nom commence par un tiret bas : ce n'est pas une leçon.
import { dessin } from '../../js/schemas.js';
/** Arrondit les restes de calcul (0,1 + 0,2). */
export const arr = (v, k = 9) => +(+v).toFixed(k);
/** Un nombre écrit : 12 500 ; −3,5 */
export const n = v => { const [e, d] = String(arr(Math.abs(v))).split('.'); return (arr(v) < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, ' ') + (d ? ',' + d : ''); };
/** Un nombre entre parenthèses s'il est négatif. */
export const par = v => v < 0 ? `(${n(v)})` : n(v);
/** « + 3 » ou « − 3 », pour la suite d'une expression. */
export const plus = v => v < 0 ? `- ${n(-v)}` : `+ ${n(v)}`;
/** Un terme ax + b ou ax² + bx + c, à mettre entre dollars. poly([2, -3], 'x') donne 2x - 3 */
export const poly = (c, x = 'x') => { const d = c.length - 1; let s = ''; c.forEach((a, i) => { if (!a) return; const e = d - i, m = Math.abs(a) === 1 && e ? '' : n(Math.abs(a)); s += (s ? (a < 0 ? ' - ' : ' + ') : a < 0 ? '-' : '') + m + (e ? x + (e > 1 ? `^${e}` : '') : ''); }); return s || '0'; };
export const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
export const F = (a, b) => `\\frac{${n(a)}}{${n(b)}}`;
/** Une fraction simplifiée, en formule ; un entier si elle tombe juste. */
export const irr = (a, b) => { if (b < 0) { a = -a; b = -b; } const g = pgcd(a, b) || 1; a /= g; b /= g; return b === 1 ? n(a) : `${a < 0 ? '-' : ''}\\frac{${n(Math.abs(a))}}{${n(b)}}`; };
/** La même fraction pour « saisie » : '3/4' */
export const sur = (a, b) => { const g = pgcd(a, b) || 1; return b / g === 1 ? a / g : `${a / g}/${b / g}`; };

/* ---------- le dessin, en coordonnées d'écran ---------- */
const r1 = v => Math.round(v * 10) / 10, TEINTE = 'fill:color-mix(in srgb,var(--c) 20%,#fff)', JAUNE = 'fill:#ffe08a', ROUGE = 'fill:#ffc4cc';
const style = c => ({ teinte: TEINTE, jaune: JAUNE, rose: ROUGE, blanc: 'fill:#fff', plein: 'fill:var(--c)' })[c] || '';
export const fig = (l, h, contenu, alt) => dessin(`0 0 ${l} ${h}`, [contenu].flat(9).join(''), alt);
const nom = t => String(t).startsWith('!') ? `<tspan style="text-decoration:overline">${t.slice(1)}</tspan>` : t;
/** Un texte. c : 'rouge' ou 'bleu'. g : ancrage, 'start' ou 'end'. */
export const T = (x, y, t, c = '', g = '') => `<text class="${c === 'rouge' ? 'rouge' : ''}" x="${r1(x)}" y="${r1(y)}" style="${c === 'bleu' ? 'fill:var(--c);font-weight:700;' : c === 'blanc' ? 'fill:#fff;font-weight:700;' : ''}${g ? `text-anchor:${g}` : ''}">${nom(t)}</text>`;
/** Un trait. c : 'rouge', 'bleu' ou 'tirets', à combiner. */
export const L = (x1, y1, x2, y2, c = '') => `<path class="trait" style="${/rouge/.test(c) ? 'stroke:var(--rouge);stroke-width:3;' : /bleu/.test(c) ? 'stroke:var(--c);stroke-width:3;' : ''}${/tirets/.test(c) ? 'stroke-dasharray:5 6' : ''}" d="M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}"/>`;
/** Une flèche. */
export const V = (x1, y1, x2, y2, c = 'rouge') => { const a = Math.atan2(y2 - y1, x2 - x1), q = (d, s) => [x2 - d * Math.cos(a + s), y2 - d * Math.sin(a + s)]; return L(x1, y1, x2, y2, c) + L(...q(11, .45), x2, y2, c) + L(...q(11, -.45), x2, y2, c); };
/** Un polygone. f : 'teinte', 'jaune', 'rose', 'blanc' ou rien. */
export const P = (p, f = 'teinte') => `<path class="trait" style="${style(f)}" d="M${p.map(q => q.map(r1).join(' ')).join('L')}Z"/>`;
export const C = (x, y, r, f = '', c = '') => `<circle class="trait" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" style="${style(f)};${c === 'rouge' ? 'stroke:var(--rouge);stroke-width:3' : c === 'bleu' ? 'stroke:var(--c);stroke-width:3' : ''}"/>`;
export const O = (x, y, rx, ry, f = '') => `<ellipse class="trait" cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" style="${style(f)}"/>`;
/** Un tracé quelconque. */
export const D = (d, f = '', c = '') => `<path class="trait" style="${style(f)};${/rouge/.test(c) ? 'stroke:var(--rouge);stroke-width:3;' : /bleu/.test(c) ? 'stroke:var(--c);stroke-width:3;' : ''}${/tirets/.test(c) ? 'stroke-dasharray:5 6' : ''}" d="${d}"/>`;
/** Un point et son nom, décalé de dx, dy. */
export const Q = (x, y, t = '', dx = 0, dy = -11) => `<circle class="encre" cx="${r1(x)}" cy="${r1(y)}" r="3.6"/>${t ? T(x + dx, y + dy, t) : ''}`;
const dir = (B, A) => { const d = Math.hypot(A[0] - B[0], A[1] - B[1]) || 1; return [(A[0] - B[0]) / d, (A[1] - B[1]) / d]; };
/** Le petit carré de l'angle droit, en B. */
export const droit = (A, B, C, t = 13) => { const u = dir(B, A), v = dir(B, C); return `<path class="trait" style="stroke:var(--rouge)" d="M${[[B[0] + u[0] * t, B[1] + u[1] * t], [B[0] + (u[0] + v[0]) * t, B[1] + (u[1] + v[1]) * t], [B[0] + v[0] * t, B[1] + v[1] * t]].map(q => q.map(r1).join(' ')).join('L')}"/>`; };
/** L'arc d'un angle ABC (moins de 180°), avec sa mesure. */
export const arc = (A, B, C, t = '', r = 26, c = 'rouge') => { const u = dir(B, A), v = dir(B, C), s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0, m = dir([0, 0], [u[0] + v[0], u[1] + v[1]]), k = r + 17; return `<path class="trait" style="stroke:var(--${c === 'bleu' ? 'c' : 'rouge'});stroke-width:3" d="M${r1(B[0] + u[0] * r)} ${r1(B[1] + u[1] * r)}A${r} ${r} 0 0 ${s} ${r1(B[0] + v[0] * r)} ${r1(B[1] + v[1] * r)}"/>${t ? T(B[0] + m[0] * k, B[1] + m[1] * k + 6, t, c === 'bleu' ? 'bleu' : 'rouge') : ''}`; };
/** Les petits traits des longueurs égales, au milieu de [AB]. */
export const egal = (A, B, k = 1) => { const u = dir(A, B), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; return [...Array(k)].map((_, i) => { const d = (i - (k - 1) / 2) * 5, x = m[0] + u[0] * d, y = m[1] + u[1] * d; return L(x - u[1] * 7 - u[0] * 2, y + u[0] * 7 - u[1] * 2, x + u[1] * 7 + u[0] * 2, y - u[0] * 7 + u[1] * 2, 'rouge'); }).join(''); };
/** Un polygone avec le nom des sommets à l'extérieur, et un texte par côté (le côté i va du sommet i au suivant). */
export function poly2(p, { noms = [], cotes = [], f = 'teinte', e = 15, ec = 15 } = {}) {
  const g = [0, 1].map(k => p.reduce((s, q) => s + q[k], 0) / p.length);
  return P(p, f) + p.map((q, i) => { const u = dir(g, q), s = p[(i + 1) % p.length], m = [(q[0] + s[0]) / 2, (q[1] + s[1]) / 2], w = dir(q, s); let v = [-w[1], w[0]]; if (v[0] * (m[0] - g[0]) + v[1] * (m[1] - g[1]) < 0) v = [-v[0], -v[1]]; return (noms[i] ? T(q[0] + u[0] * e, q[1] + u[1] * e + 5, noms[i]) : '') + (cotes[i] ? T(m[0] + v[0] * (ec + Math.abs(v[0]) * String(cotes[i]).length * 2.6), m[1] + v[1] * ec + 5, cotes[i], 'bleu') : ''); }).join('');
}

/* ---------- les schémas tout faits ---------- */
/** Un quadrillage de l sur h carreaux. dedans reçoit p(x, y), qui passe des carreaux à l'écran (y vers le bas). */
export function grille(l, h, dedans, alt, c = Math.min(30, 320 / l)) {
  const p = (x, y) => [x * c + 6, y * c + 6], q = []; for (let i = 0; i <= l; i++) q.push(`M${i * c + 6} 6v${h * c}`); for (let i = 0; i <= h; i++) q.push(`M6 ${i * c + 6}h${l * c}`);
  return fig(l * c + 12, h * c + 12, `<path style="fill:none;stroke:#b9ccd8;stroke-width:1.2" d="${q.join('')}"/>` + [dedans(p)].flat(9).join(''), alt);
}
/**
 * Un repère. x, y : [début, fin] ; px, py : l'écart entre deux graduations ; courbes : [[f, 'bleu'|'rouge', début, fin]] ;
 * points : [[x, y, nom, dx, dy]] ; dedans(X, Y) : ce qu'on ajoute, avec les fonctions qui passent à l'écran ; h : hauteur imposée, sinon repère orthonormé.
 */
export function repere({ x: [a, b], y: [c, d], px = 1, py = 1, courbes = [], points = [], nx = '', ny = '', h, grille: gr = true, dedans, l = 340 }, alt) {
  const g = 26, u = (l - g - 12) / (b - a), v = h ? (h - 34) / (d - c) : u, H = h || (d - c) * v + 34, X = t => g + (t - a) * u, Y = t => H - 20 - (t - c) * v, s = [], ax = Math.max(a, Math.min(b, 0)), oy = Math.max(c, Math.min(d, 0));
  const pas = (i, f, p) => { const o = []; for (let t = Math.ceil(i / p - 1e-9) * p; t <= f + 1e-9; t += p) o.push(arr(t)); return o; }, gx = pas(a, b, px), gy = pas(c, d, py), tous = (G, m) => { const k = Math.ceil(G.length / m); return t => Math.round(t) % k === 0; }, kx = tous(gx, 11), ky = tous(gy, 11);
  if (gr) s.push(`<path style="fill:none;stroke:#d3e0e8;stroke-width:1.2" d="${gx.map(t => `M${r1(X(t))} ${r1(Y(d))}V${r1(Y(c))}`).join('')}${gy.map(t => `M${r1(X(a))} ${r1(Y(t))}H${r1(X(b))}`).join('')}"/>`);
  s.push(V(X(a), Y(oy), X(b) + 9, Y(oy), ''), V(X(ax), Y(c), X(ax), Y(d) - 9, ''));
  for (const t of gx) if (t !== ax && kx(t / px)) s.push(T(X(t), Y(oy) + 17, n(t))); for (const t of gy) if (t !== oy && ky(t / py)) s.push(T(X(ax) - 5, Y(t) + 5, n(t), '', 'end')); s.push(T(X(ax) - 5, Y(oy) + 17, ax === 0 && oy === 0 ? '0' : '', '', 'end'));
  for (const [f, k = 'bleu', i = a, j = b] of courbes) { let o = '', leve = true; for (let q = 0; q <= 160; q++) { const t = i + (j - i) * q / 160, w = f(t); if (!Number.isFinite(w) || w < c - 1e-6 || w > d + 1e-6) { leve = true; continue; } o += `${leve ? 'M' : 'L'}${r1(X(t))} ${r1(Y(w))}`; leve = false; } s.push(D(o, '', k)); }
  if (dedans) s.push([dedans(X, Y)].flat(9).join('')); for (const [i, j, t, dx, dy] of points) s.push(Q(X(i), Y(j), t, dx, dy));
  if (nx) s.push(T(X(b) + 8, Y(oy) - 9, nx, 'bleu', 'end')); if (ny) s.push(T(X(ax) + 9, Y(d) + 4, ny, 'bleu', 'start'));
  return fig(l, H, s, alt);
}
/** Un diagramme en barres : [[nom, valeur]], py : l'écart entre deux graduations. */
export function barres(l, py, alt, { max = Math.ceil(Math.max(...l.map(q => q[1])) / py) * py, titre = '' } = {}) {
  const H = 190, Y = v => 170 - v / max * 145, w = 300 / l.length, s = []; for (let v = 0; v <= max + 1e-9; v += py) s.push(`<path style="stroke:#cddbe4;stroke-width:1.2" d="M34 ${r1(Y(v))}H336"/>`, T(28, Y(v) + 5, n(v), '', 'end'));
  l.forEach(([t, v], i) => s.push(`<rect class="couleur" x="${r1(36 + w * i + w * .18)}" y="${r1(Y(v))}" width="${r1(w * .64)}" height="${r1(170 - Y(v))}" rx="3"/>`, T(36 + w * (i + .5), 188, t)));
  return fig(340, H + 4, [...s, L(34, 170, 336, 170), titre ? T(34, 14, titre, 'bleu', 'start') : ''], alt);
}
const TONS = ['#2a5bea', '#ffc61a', '#12874e', '#e2566b', '#8a5bd6', '#7f95a5'];
/** Un diagramme circulaire : [[nom, part]], sa légende à droite. */
export function secteurs(l, alt, montre = true) {
  const t = l.reduce((s, q) => s + q[1], 0); let a = -Math.PI / 2; const s = l.map(([nm, v], i) => { const b = a + v / t * 2 * Math.PI, m = (a + b) / 2, d = `M90 92L${r1(90 + 80 * Math.cos(a))} ${r1(92 + 80 * Math.sin(a))}A80 80 0 ${v / t > .5 ? 1 : 0} 1 ${r1(90 + 80 * Math.cos(b))} ${r1(92 + 80 * Math.sin(b))}Z`; a = b; return `<path d="${d}" style="fill:${TONS[i]};stroke:#fff;stroke-width:2.5"/>${montre ? `<text x="${r1(90 + 50 * Math.cos(m))}" y="${r1(97 + 50 * Math.sin(m))}" style="font-weight:800;fill:${i === 1 ? '#3d2a00' : '#fff'}">${n(v)}${montre === true ? ' %' : ''}</text>` : ''}<rect x="190" y="${30 + i * 28}" width="16" height="16" rx="4" style="fill:${TONS[i]}"/>${T(214, 44 + i * 28, nm, '', 'start')}`; });
  return fig(340, 184, s, alt);
}
/** Un schéma en barre : des lignes [nom, [[largeur, texte, couleur]]], les largeurs comptées dans la même unité. */
export function enBarre(l, alt, total = Math.max(...l.map(q => q[1].reduce((s, p) => s + p[0], 0)))) {
  const g = l.some(q => q[0]) ? 78 : 4, u = (336 - g) / total; return fig(340, l.length * 54, l.map(([t, p], i) => { let x = g; return T(0, i * 54 + 30, t, '', 'start') + p.map(([w, s, c = 'teinte']) => { const o = `<rect class="trait" x="${r1(x)}" y="${i * 54 + 6}" width="${r1(w * u)}" height="38" rx="5" style="${style(c)}"/>${T(x + w * u / 2, i * 54 + 31, s ?? '')}`; x += w * u; return o; }).join(''); }), alt);
}
/** Une fraction en bande : a parts coloriées sur b, plusieurs bandes si a > b. */
export const bande = (a, b, alt = `${a} parts coloriées, l’unité étant partagée en ${b}`) => { const k = Math.max(1, Math.ceil(a / b)); return fig(340, k * 48, [...Array(k * b)].map((_, i) => `<rect class="trait" x="${r1(4 + (i % b) * 332 / b)}" y="${Math.floor(i / b) * 48 + 5}" width="${r1(332 / b)}" height="36" style="${style(i < a ? 'plein' : 'blanc')}"/>`), alt); };
/** Un arbre de probabilités : [[p, nom, [[p, nom], ...]], ...]. Un nom qui commence par ! est surligné (événement contraire). */
export function arbre(l, alt) {
  const m = Math.max(...l.map(b => b[2]?.length || 1)), f = l.reduce((s, b) => s + (b[2]?.length || 1), 0), pas = m > 1 ? 50 : 66, H = f * pas + 16, s = []; let y = pas / 2 + 8; const gros = l.some(b => b[2]);
  for (const [p, t, e] of l) { const k = e?.length || 1, ym = y + (k - 1) * pas / 2; s.push(L(14, H / 2, 128, ym), T(68, (H / 2 + ym) / 2 - 9 + (ym > H / 2 ? 26 : 0), p, 'bleu'), T(146, ym + 6, t)); e?.forEach(([q, u], i) => { const yy = y + i * pas; s.push(L(166, ym, 278, yy), T(224, (ym + yy) / 2 + (yy > ym ? 20 : yy < ym ? -9 : -6), q, 'bleu'), T(296, yy + 6, u)); }); y += k * pas; }
  return fig(gros ? 320 : 180, H, s, alt);
}
/** Un tableau de signes ou de variations. x : les bornes ; lignes : [nom, [signe, '0', signe…]] (2 × bornes − 3 cases, '||' pour une valeur interdite) ou { nom, v: [valeurs], s: ['+', '-'] } pour des flèches. */
export function etude(x, lignes, alt) {
  const g = 74, k = x.length, X = i => g + 24 + i * (340 - g - 48) / (k - 1), s = [T(g / 2, 26, 'x')]; x.forEach((t, i) => s.push(T(X(i), 26, t))); let y = 40; s.push(L(2, y, 338, y));
  for (const q of lignes) {
    if (Array.isArray(q)) { s.push(T(g / 2, y + 26, q[0])); q[1].forEach((t, j) => { const px = X((j + 1) / 2); if (j % 2) s.push(t === '||' ? L(px - 2, y, px - 2, y + 40) + L(px + 2, y, px + 2, y + 40) : L(px, y, px, y + 40, 'tirets') + (t ? `<circle cx="${r1(px)}" cy="${y + 20}" r="9" fill="#fff"/>` : '') + T(px, y + 26, t)); else s.push(T(px, y + 26, t === '-' ? '−' : t, t === '-' ? 'rouge' : 'bleu')); }); y += 40; }
    else { s.push(T(g / 2, y + 46, q.nom)); const haut = i => q.s[i] ? q.s[i] === '-' : q.s[i - 1] === '+', py = i => haut(i) ? y + 20 : y + 74; q.v.forEach((t, i) => s.push(T(X(i), py(i) + 3, t))); q.s.forEach((_, i) => { const a = [X(i), py(i)], b = [X(i + 1), py(i + 1)], u = dir(a, b), m = 24; s.push(V(a[0] + u[0] * m, a[1] + u[1] * m * .6 - 3, b[0] - u[0] * m, b[1] - u[1] * m * .6 - 3, 'bleu')); }); y += 86; }
    s.push(L(2, y, 338, y));
  }
  return fig(340, y + 2, [`<rect class="trait" x="2" y="2" width="336" height="${y - 2}" rx="8"/>`, L(g, 2, g, y), ...s.slice(0, -1)], alt);
}
/** Un pavé en perspective, avec ses trois mesures écrites. */
export const pave = (l, h, p, [tl = '', th = '', tp = ''] = [], alt = 'Un pavé droit en perspective') => { const x = 40, y = 14 + p * .6, q = p * .75, d = p * .6; return fig(l + q + 90, h + d + 44, [P([[x, y], [x + l, y], [x + l, y + h], [x, y + h]]), P([[x, y], [x + q, y - d], [x + l + q, y - d], [x + l, y]], 'blanc'), P([[x + l, y], [x + l + q, y - d], [x + l + q, y + h - d], [x + l, y + h]], 'blanc'), L(x, y + h, x + q, y + h - d, 'tirets'), L(x + q, y + h - d, x + q, y - d, 'tirets'), L(x + q, y + h - d, x + l + q, y + h - d, 'tirets'), T(x + l / 2, y + h + 20, tl, 'bleu'), T(x - 6, y + h / 2 + 5, th, 'bleu', 'end'), T(x + l + q / 2 + 8, y + h - d / 2 + 14, tp, 'bleu', 'start')], alt); };
/** Des cubes empilés : [[x, y, z]], x vers la droite, y vers le fond, z vers le haut. */
export function cubes(l, alt, c = 30) {
  const q = c * .5, d = c * .36, X = (x, y) => x * c + y * q, Y = (y, z) => -z * c - y * d, o = [...l].sort((a, b) => b[1] - a[1] || a[2] - b[2] || a[0] - b[0]), xs = l.flatMap(([x, y]) => [X(x, y), X(x + 1, y + 1)]), ys = l.flatMap(([, y, z]) => [Y(y, z), Y(y + 1, z + 1)]), mx = Math.min(...xs) - 6, my = Math.min(...ys) - 6, w = Math.max(...xs) - mx + 6, h = Math.max(...ys) - my + 6, e = (340 - w) / 2;
  return fig(340, h, o.map(([x, y, z]) => { const p = (i, j, k) => [X(x + i, y + j) - mx + e, Y(y + j, z + k) - my]; return P([p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)]) + P([p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], 'blanc') + P([p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], 'jaune'); }), alt);
}
/** Un solide rond ou pointu, avec ses mesures : 'cylindre', 'cone', 'boule' ou 'pyramide'. */
export function rond(quoi, { r = 50, h = 110, tr = '', th = '' } = {}, alt = quoi) {
  const x = 130, y = 20 + (quoi === 'cylindre' ? r * .3 : 0), b = y + h, e = r * .3;
  if (quoi === 'boule') return fig(260, 2 * r + 20, [C(x, r + 10, r, 'teinte'), D(`M${x - r} ${r + 10}A${r} ${e} 0 0 0 ${x + r} ${r + 10}`), D(`M${x - r} ${r + 10}A${r} ${e} 0 0 1 ${x + r} ${r + 10}`, '', 'tirets'), L(x, r + 10, x + r, r + 10, 'rouge'), Q(x, r + 10), T(x + r / 2, r + 2, tr, 'rouge')], alt);
  if (quoi === 'pyramide') { const q = [[x - r, b], [x + r * .5, b], [x + r * 1.1, b - r * .5], [x - r * .4, b - r * .5]], m = [x + r * .05, b - r * .25], s = [m[0], y]; return fig(260, b + 30, [P([q[0], q[1], s]), P([q[1], q[2], s], 'blanc'), L(...q[0], ...q[3], 'tirets'), L(...q[3], ...q[2], 'tirets'), L(...q[3], ...s, 'tirets'), L(...m, ...s, 'rouge tirets'), T(m[0] + 7, b - r * .25 - h * .35, th, 'rouge', 'start'), T(x - r * .25, b + 20, tr, 'bleu')], alt); }
  const base = D(`M${x - r} ${b}A${r} ${e} 0 0 0 ${x + r} ${b}`) + D(`M${x - r} ${b}A${r} ${e} 0 0 1 ${x + r} ${b}`, '', 'tirets'), mes = [L(x, b, x + r, b, 'rouge'), Q(x, b), T(x + r / 2, b + e + 22, tr, 'rouge'), L(x, y, x, b, 'rouge tirets'), T(x + 7, y + h * .6, th, 'rouge', 'start')];
  return fig(260, b + e + 30, quoi === 'cone' ? [D(`M${x} ${y}L${x - r} ${b}A${r} ${e} 0 0 0 ${x + r} ${b}Z`, 'teinte'), base, mes] : [D(`M${x - r} ${y}V${b}A${r} ${e} 0 0 0 ${x + r} ${b}V${y}Z`, 'teinte'), O(x, y, r, e, 'blanc'), base, mes], alt);
}
const ech = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TB = { e: '#c58a00', r: '#c58a00', s: '#c58a00', m: '#2a5bea', v: '#c65a00', d: '#7a3fd6', c: '#2f7d12', l: '#0b7f92' };
/** Un programme en blocs : [[sorte, texte, retrait]]. Sortes : e événement, r répéter ou si, m mouvement, v variable, d dire, l stylo. */
export const blocs = l => `<div class="schema" role="img" aria-label="${ech(l.map(q => q[1]).join(', '))}">${l.map(([s, t, k = 0], i) => `<div style="width:max-content;max-width:calc(100% - ${k * 24}px);margin-left:${k * 24}px;margin-top:${i ? 3 : 0}px;padding:7px 14px;border-radius:${s === 'e' ? '18px 18px 6px 6px' : '6px'};background:${TB[s]};color:#fff;font-weight:700;font-size:17px;line-height:1.35">${ech(t)}</div>`).join('')}</div>`;
/** Un programme en Python. */
export const py = s => `<pre class="schema" style="overflow-x:auto;padding:14px 16px;border-radius:14px;background:#14304a;color:#fff;font:600 16px/1.55 ui-monospace,Menlo,Consolas,monospace">${ech(s.trim())}</pre>`;
/** Une demi-droite de 0 à fin, chaque unité partagée en b : pts = [[valeur, nom]]. */
export const axe = (fin, b, pts) => { const X = v => 20 + v / fin * 300; return fig(340, 74, [L(10, 40, 332, 40), ...[...Array(fin * b + 1)].map((_, i) => L(X(i / b), i % b ? 35 : 30, X(i / b), i % b ? 45 : 50)), ...[...Array(fin + 1)].map((_, i) => T(X(i), 68, i)), ...pts.map(([v, t]) => Q(X(v), 40, t, 0, -14))], `Demi-droite graduée de 0 à ${fin}, chaque unité partagée en ${b}`); };
/** Un prix : 3,60 € ou 4 € */
export const eur = v => `${Number.isInteger(arr(v, 2)) ? n(v) : n(Math.trunc(arr(v, 2))) + ',' + arr(v, 2).toFixed(2).split('.')[1]} €`;
/** Le coefficient binomial « k parmi n », à mettre entre deux $. */
export const binom = (a, b) => `\\left({}_{${b}}^{${a}}\\right)`;
