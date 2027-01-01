import { fig, C, L, T, Q, D } from '../../_outils.js';
const R = 96, O = [170, 130], p = (t, r = R) => [O[0] + r * Math.cos(t), O[1] - r * Math.sin(t)];
/** Le cercle trigonométrique. pts : [angle, nom] ; o.proj : angle projeté sur les axes ; o.arc : angle colorié. */
export const cercle = (pts, alt, { proj, arc } = {}) => fig(340, 262, [C(...O, R), L(60, O[1], 281, O[1]), L(O[0], 25, O[0], 236), arc ? D(`M${O[0] + R} ${O[1]}A${R} ${R} 0 ${Math.abs(arc) > Math.PI ? 1 : 0} ${arc > 0 ? 0 : 1} ${p(arc).join(' ')}`, '', 'rouge') : '', proj === undefined ? '' : [L(...O, ...p(proj)), L(...p(proj), p(proj)[0], O[1], 'tirets'), L(...p(proj), O[0], p(proj)[1], 'tirets'), L(...O, p(proj)[0], O[1], 'bleu'), L(...O, O[0], p(proj)[1], 'rouge')], pts.map(([t, nom]) => { const [x, y] = p(t), [a, b] = p(t, R + 20); return [Q(x, y), nom ? T(a, b + 5, nom, 'bleu', Math.abs(Math.cos(t)) < .2 ? '' : Math.cos(t) > 0 ? 'start' : 'end') : '']; })], alt);
export const O2 = O, P2 = p;
