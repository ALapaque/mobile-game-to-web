// Outils communs aux leçons de physique-chimie : nombres à la française, flèches, circuits et graphiques.
import { dessin } from '../../js/schemas.js';
/** 1234.5 devient « 1 234,5 ». d : nombre maximal de décimales. */
export const n = (v, d = 4) => v.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/\s/g, ' ').replace('-', '−');
/** Arrondi à c chiffres significatifs, écrit en entier : ar(0.01234, 2) donne « 0,012 ». */
export const ar = (v, c = 3) => n(+v.toPrecision(c), 12);
/** Écriture scientifique pour une formule : sci(3e8) donne « 3 \times 10^{8} ». */
export const sci = (v, c = 3) => { const [m, e] = v.toExponential(c - 1).split('e'); return `${n(+m, 6)} \\times 10^{${+e}}`; };
/** Une flèche. t : son nom, posé en (tx, ty). */
export const fleche = (a, b, c, d, { k = 'rouge', t = '', tx = 0, ty = 0, i = 0 } = {}) => { const g = Math.atan2(d - b, c - a), p = s => `${(c - 11 * Math.cos(g + s)).toFixed(1)} ${(d - 11 * Math.sin(g + s)).toFixed(1)}`; return `<path class="${k}" ${k === 'rouge' ? 'style="--i:' + i + '"' : ''} d="M${a} ${b}L${c} ${d}M${p(.45)}L${c} ${d}L${p(-.45)}"/>${t ? `<text class="${k === 'rouge' ? 'rouge' : ''}" x="${tx}" y="${ty}">${t}</text>` : ''}`; };
const COMPO = {
  G: (x, y) => `<path fill="#fff" d="M${x - 5} ${y - 4}h10v8h-10z"/><path class="trait" d="M${x - 5} ${y - 17}V${y + 17}"/><path class="trait" style="stroke-width:5" d="M${x + 5} ${y - 8}V${y + 8}"/>`,
  L: (x, y) => `<circle class="trait" style="fill:#fff" cx="${x}" cy="${y}" r="15"/><path class="trait" d="M${x - 10.6} ${y - 10.6}l21.2 21.2M${x + 10.6} ${y - 10.6}l-21.2 21.2"/>`,
  R: (x, y) => `<rect class="trait" style="fill:#fff" x="${x - 22}" y="${y - 10}" width="44" height="20"/>`,
  O: (x, y) => `<path fill="#fff" d="M${x - 16} ${y - 4}h32v8h-32z"/><circle class="encre" cx="${x - 16}" cy="${y}" r="3"/><circle class="encre" cx="${x + 16}" cy="${y}" r="3"/><path class="trait" d="M${x - 16} ${y}L${x + 12} ${y - 19}"/>`,
  F: (x, y) => `<circle class="encre" cx="${x - 16}" cy="${y}" r="3"/><circle class="encre" cx="${x + 16}" cy="${y}" r="3"/>`,
  C: (x, y) => `<path fill="#fff" d="M${x - 5} ${y - 4}h10v8h-10z"/><path class="trait" d="M${x - 5} ${y - 15}V${y + 15}M${x + 5} ${y - 15}V${y + 15}"/>`,
};
for (const l of 'MAV') COMPO[l] = (x, y) => `<circle class="trait" style="fill:#fff" cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 6}">${l}</text>`;
COMPO.S = (x, y) => `<circle class="trait" style="fill:#fff" cx="${x}" cy="${y}" r="15"/><path class="trait" d="M${x - 15} ${y}h30"/>`;
/**
 * Un circuit. lignes : des fils horizontaux reliés par deux fils verticaux, chacun une liste d'éléments « lettre » ou « lettre:nom ».
 * G pile, S source de tension, L lampe, M moteur, R résistance, C condensateur, O interrupteur ouvert, F fermé, A ampèremètre, V voltmètre.
 */
export const circuit = (lignes, alt, plus = '') => { const W = 300, h = 64, y = i => 34 + i * h; return dessin(`0 0 ${W} ${y(lignes.length - 1) + 42}`, `<path class="trait" d="M30 34V${y(lignes.length - 1)}M${W - 30} 34V${y(lignes.length - 1)}"/>` + lignes.map((l, i) => `<path class="trait" d="M30 ${y(i)}H${W - 30}"/>${i && i < lignes.length - 1 ? `<circle class="encre" cx="30" cy="${y(i)}" r="4"/><circle class="encre" cx="${W - 30}" cy="${y(i)}" r="4"/>` : ''}` + l.map((c, k) => { const [e, t] = c.split(':'), x = 30 + (W - 60) * (k + 1) / (l.length + 1); return COMPO[e](x, y(i)) + (t ? `<text x="${x}" y="${y(i) + 33}">${t}</text>` : ''); }).join('')).join('') + plus, alt); };
/** Un graphique. x, y : [début, fin, pas] ; courbes : [[points, classe]] ou une fonction à la place des points ; points : [[x, y, nom]]. */
export const graphe = ({ x: [x0, x1, px], y: [y0, y1, py], nx = '', ny = '', courbes = [], points = [], alt, H = 190, plus = '', nu = false }) => {
  const W = 330, g = 52, X = v => g + (v - x0) / (x1 - x0) * (W - g - 16), Y = v => H - 34 - (v - y0) / (y1 - y0) * (H - 66), s = [], f = v => v.toFixed(1);
  for (let v = x0; v <= x1 + 1e-9; v = +(v + px).toFixed(6)) s.push(`<path class="trait" style="stroke-width:1;opacity:.18" d="M${f(X(v))} ${Y(y0)}V${Y(y1)}"/>${nu ? '' : `<text style="font-size:13px" x="${f(X(v))}" y="${H - 16}">${n(v)}</text>`}`);
  for (let v = y0; v <= y1 + 1e-9; v = +(v + py).toFixed(6)) s.push(`<path class="trait" style="stroke-width:1;opacity:.18" d="M${X(x0)} ${f(Y(v))}H${X(x1)}"/>${nu ? '' : `<text style="font-size:13px;text-anchor:end" x="${g - 7}" y="${f(Y(v) + 5)}">${n(v)}</text>`}`);
  const c = courbes.map(([p, k = 'rouge']) => { const l = typeof p === 'function' ? Array.from({ length: 241 }, (_, i) => x0 + (x1 - x0) * i / 240).map(v => [v, p(v)]).filter(q => q[1] >= y0 - 1e-9 && q[1] <= y1 + 1e-9) : p; return `<path class="${k}" ${k === 'rouge' ? '' : 'style="fill:none;stroke:var(--c);stroke-width:3"'} d="M${l.map(([a, b]) => `${f(X(a))} ${f(Y(b))}`).join('L')}"/>`; }).join('');
  return dessin(`0 0 ${W} ${H}`, `${s.join('')}<path class="trait" d="M${X(x0)} ${Y(y1) - 10}V${Y(y0)}H${X(x1) + 12}M${X(x0) - 5} ${Y(y1) - 3}l5-8 5 8M${X(x1) + 5} ${Y(y0) - 5}l8 5-8 5"/><text style="text-anchor:start;font-size:14px" x="4" y="13">${ny}</text><text style="text-anchor:end;font-size:14px" x="${W}" y="${H - 1}">${nx}</text>${c}${points.map(([a, b, t]) => `<circle class="couleur" cx="${f(X(a))}" cy="${f(Y(b))}" r="5"/>${t ? `<text style="font-size:14px" x="${f(X(a))}" y="${f(Y(b) - 11)}">${t}</text>` : ''}`).join('')}${plus}`, alt);
};
/** Une molécule en représentation de Lewis ou semi-développée. atomes : [symbole, x, y, [angles des doublets non liants]] ; liaisons : [i, j, ordre]. Un symbole vide donne un sommet nu (formule topologique). */
export const molecule = (atomes, liaisons, alt, cadre = '0 0 300 150', plus = '') => dessin(cadre, liaisons.map(([i, j, o = 1]) => {
  const [s, a, b] = atomes[i], [t, c, d] = atomes[j], L = Math.hypot(c - a, d - b), u = (c - a) / L, v = (d - b) / L, p = s ? 13 : 0, q = t ? 13 : 0;
  return (o === 1 ? [0] : o === 2 ? [-3.5, 3.5] : [-6, 0, 6]).map(e => `<path class="trait" style="stroke-width:2.500" d="M${(a + u * p - v * e).toFixed(1)} ${(b + v * p + u * e).toFixed(1)}L${(c - u * q - v * e).toFixed(1)} ${(d - v * q + u * e).toFixed(1)}"/>`).join('');
}).join('') + atomes.map(([s, x, y, dnl = []]) => (s ? `<text style="font-size:19px${s === 'O' ? ';fill:var(--rouge)' : ''}" x="${x}" y="${y + 6.5}">${s}</text>` : '') + dnl.map(g => { const r = g * Math.PI / 180, c = Math.cos(r), d = Math.sin(r), X = x + 15 * c, Y = y + 15 * d; return `<path class="trait" style="stroke-width:3" d="M${(X - 7 * d).toFixed(1)} ${(Y + 7 * c).toFixed(1)}L${(X + 7 * d).toFixed(1)} ${(Y - 7 * c).toFixed(1)}"/>`; }).join('')).join('') + plus, alt);
