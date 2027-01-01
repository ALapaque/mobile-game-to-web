import { fig, L, T, Q, V } from '../../_outils.js';
/** Le cube ABCDEFGH : A, B, C, D en bas, E, F, G, H au-dessus. */
export const S = { A: [60, 190], B: [200, 190], C: [280, 166], D: [140, 166], E: [60, 62], F: [200, 62], G: [280, 38], H: [140, 38] };
const DX = { A: [-12, 8], B: [10, 16], C: [14, 6], D: [-12, -4], E: [-12, 0], F: [12, 14], G: [14, 4], H: [-12, 4] };
export const mil = (p, q, t = .5) => [S[p][0] + (S[q][0] - S[p][0]) * t, S[p][1] + (S[q][1] - S[p][1]) * t];
export const cube = (plus, alt) => fig(320, 212, [...['AB', 'BC', 'AE', 'BF', 'CG', 'EF', 'FG', 'GH', 'EH'].map(a => L(...S[a[0]], ...S[a[1]])), ...['AD', 'CD', 'DH'].map(a => L(...S[a[0]], ...S[a[1]], 'tirets')), plus || '', ...Object.entries(S).map(([k, p]) => Q(...p, k, ...DX[k]))], alt);
export const seg = (a, b, c) => L(...S[a], ...S[b], c);
export const fl = (a, b, c = 'rouge') => V(...S[a], ...S[b], c);
