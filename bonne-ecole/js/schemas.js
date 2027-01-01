// Les schémas des leçons, en SVG ou en tableau. Ils prennent les couleurs de la page (encre, rouge, couleur du cahier) et s'animent à leur arrivée.
import { riche } from './texte.js';
const n = v => String(v).replace('-', '−').replace('.', ',');
/**
 * Une droite graduée. de, a : les bouts ; pas : l'écart entre deux nombres écrits ; points : [[valeur, nom]] ;
 * sauts : [[départ, arrivée, texte]], dessinés l'un après l'autre ; touche : graduations à toucher (exercice « place »).
 */
export function droite({ de = -6, a = 6, pas = 1, points = [], sauts = [], touche = false, alt = 'Droite graduée' }) {
  const L = 360, M = 22, x = v => M + (v - de) / (a - de) * (L - 2 * M), haut = sauts.length ? 58 : points.length ? 34 : 14, y = haut + 8, l = [];
  for (let v = de; v <= a + 1e-9; v = +(v + pas).toFixed(6)) l.push(`<path class="trait" d="M${x(v)} ${y - 5}v10"/><text class="${v === 0 ? 'zero' : ''}" x="${x(v)}" y="${y + 23}">${n(v)}</text>${touche ? `<g class="cible" data-v="${v}" role="button" tabindex="0" aria-label="${n(v)}"><rect x="${x(v) - 15}" y="0" width="30" height="${y + 32}"/><circle cx="${x(v)}" cy="${y}" r="7"/></g>` : ''}`);
  const s = sauts.map(([d, f, t], i) => { const u = x(d), w = x(f), h = Math.min(46, 16 + Math.abs(w - u) * .16), q = Math.sign(w - u); return `<g class="saut" style="--i:${i}"><path pathLength="1" d="M${u} ${y - 7}Q${(u + w) / 2} ${y - 7 - h * 1.7} ${w} ${y - 7}"/><path class="tete" d="M${w - 3 * q} ${y - 17}L${w} ${y - 7}l${-10 * q} ${-3}"/><text x="${(u + w) / 2}" y="${y - 12 - h * .85}">${t ?? ''}</text></g>`; }).join('');
  const p = points.map(([v, t]) => `<g class="point"><circle cx="${x(v)}" cy="${y}" r="5.5"/><text x="${x(v)}" y="${sauts.length ? y + 40 : y - 13}">${t ?? ''}</text></g>`).join('');
  return `<svg class="schema droite${touche ? ' touchable' : ''}" viewBox="0 0 ${L} ${y + (sauts.length && points.length ? 50 : 34)}" ${touche ? 'role="group"' : 'role="img"'} aria-label="${alt}"><path class="trait" d="M4 ${y}H${L - 6}m-8 -5l9 5-9 5"/>${l.join('')}${p}${s}</svg>`;
}
/** Une frise verticale, qui se lit bien sur un téléphone : [[date, texte, fort]] */
export const frise = l => `<ol class="schema frise">${l.map(([d, t, fort], i) => `<li class="${fort ? 'fort' : ''}" style="--i:${i}"><b>${d}</b><span>${riche(t)}</span></li>`).join('')}</ol>`;
/** Un tableau. La première ligne est l'en-tête. langue : celle des mots entre doubles crochets. */
export const tableau = ([tete, ...l], langue) => `<div class="schema tableau"><table><thead><tr>${tete.map(c => `<th scope="col">${riche(c, langue)}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((c, i) => i ? `<td>${riche(c, langue)}</td>` : `<th scope="row">${riche(c, langue)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/** Des phrases d'exemple, une par ligne, écrites à la main comme sur un cahier. */
export const exemples = (l, langue) => `<ul class="schema exemples">${l.map((t, i) => `<li style="--i:${i}">${riche(t, langue)}</li>`).join('')}</ul>`;
/** Un dessin libre : contenu SVG avec les classes trait, plein, rouge, couleur, texte. */
export const dessin = (viewBox, contenu, alt) => `<svg class="schema libre" viewBox="${viewBox}" role="img" aria-label="${alt}">${contenu}</svg>`;
