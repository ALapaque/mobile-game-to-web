// Les agents en imperméable, la taupe et le décor souterrain, en SVG.
const N = '#2a1626', ROSE = '#ff7fa0', POIL = '#565a8c', POIL2 = '#7479b0';
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, e = (x, y, a, b, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${t}/>`, p = (d, f) => `<path d="${d}" fill="${f}"/>`, l = (d, s, w = 3) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const deux = f => f(1) + `<g transform="matrix(-1 0 0 1 120 0)">${f(-1)}</g>`;
const OREILLES = {
  longues: (a, b) => deux(() => e(46, 14, 8, 24, a, ' transform="rotate(-9 46 34)"') + e(46, 16, 4, 17, b, ' transform="rotate(-9 46 34)"')),
  pointues: (a, b) => deux(() => p('M32 46L30 14 55 32Z', a) + p('M37 38L35.500 23 48 32Z', b)),
  rondes: (a, b) => deux(() => c(36, 30, 13, a) + c(36, 30, 7, b)),
  piquants: a => p('M24 66L14 56 25 52 17 38 31 40 29 24 42 31 46 16 55 27 60 12 65 27 74 16 78 31 91 24 89 40 103 38 95 52 106 56 96 66Z', '#6b4632') + p('M30 62q0-28 30-28t30 28Z', a),
  yeux: a => deux(() => c(42, 32, 13, a)),
  crete: () => p('M44 34q-6-16 6-14 0-12 10-10 10-2 10 10 12-2 6 14Z', '#e5383b'),
  aigrettes: a => p('M28 26q14 8 32 6 18 2 32-6l-6 24H34Z', a),
  meche: a => p('M52 34q0-16 14-18-4 6 0 8 6-2 8 2-8 0-10 10Z', a),
};
const MUSEAU = {
  dents: b => e(60, 74, 15, 11, b) + p('M55 78h10v9h-10Z', '#fff') + l('M60 78v9', '#c9bccb', 1.500) + p('M54 67h12l-6 6Z', ROSE),
  long: b => p('M42 66q18-10 36 0-2 20-18 24-16-4-18-24Z', b) + e(60, 84, 7, 5.500, N),
  court: b => e(60, 75, 17, 12, b) + e(60, 69, 6.500, 4.500, N) + l('M60 73v5M52 79q4 4 8 0 4 4 8 0', N, 2.200),
  groin: b => e(60, 73, 16, 12, b) + e(54, 73, 3, 4.500, '#b8476a') + e(66, 73, 3, 4.500, '#b8476a'),
  bec: b => p('M40 68q20-14 40 0 4 8-6 11-14 5-28 0-10-3-6-11Z', b) + l('M42 74q18 6 36 0', '#b8590a', 2),
  crochu: b => p('M50 62h20l-10 22Z', b),
  sourire: () => l('M38 72q22 18 44 0', '#1c5c2f', 3.200) + c(55, 63, 1.600, '#1c5c2f') + c(65, 63, 1.600, '#1c5c2f'),
};
// Un manteau, un chapeau et un museau par joueur : on le reconnaît d'un coup d'œil.
export const AGENTS = [
  { m: '#e5383b', o: '#a81f33', t: '#f4ead8', b: '#fff', or: 'longues', mu: 'dents', ch: 'feutre' }, { m: '#ffc53a', o: '#d18f10', t: '#5fb84a', b: '#8fdc6a', or: 'yeux', mu: 'sourire', ch: 'melon' },
  { m: '#2f7de8', o: '#1c52a8', t: '#ff8a35', b: '#fff', or: 'pointues', mu: 'long', ch: 'beret' }, { m: '#8d4fe0', o: '#5f2ea8', t: '#ffb0c0', b: '#ff8fa8', or: 'pointues', mu: 'groin', ch: 'canotier' },
  { m: '#ff7a2e', o: '#c4500e', t: '#b9bccb', b: '#e6e7ee', or: 'rondes', mu: 'court', ch: 'cloche' }, { m: '#17a398', o: '#0c6f68', t: '#ffd9a8', b: '#ffeccf', or: 'piquants', mu: 'long', ch: 'casquette' },
  { m: '#ff6fa8', o: '#c9407c', t: '#8a5232', b: '#d9a578', or: 'rondes', mu: 'court', ch: 'melon' }, { m: '#7bb928', o: '#4f8212', t: '#fff', b: '#ff9a2e', or: 'meche', mu: 'bec', ch: 'feutre' },
  { m: '#f4ead8', o: '#c9b896', t: '#3d3a4a', b: '#dcdce6', or: 'pointues', mu: 'court', ch: 'beret' }, { m: '#3a2f6b', o: '#241c47', t: '#fff2dc', b: '#ffb52e', or: 'crete', mu: 'crochu', ch: 'canotier' },
  { m: '#9b5a34', o: '#6b3a1c', t: '#8f7bc4', b: '#ffb52e', or: 'aigrettes', mu: 'crochu', ch: 'cloche' }, { m: '#4fb9e8', o: '#2584b3', t: '#fff', b: '#e9e6f0', or: 'rondes', mu: 'court', ch: 'casquette', panda: 1 },
];
const CHAPEAU = {
  feutre: (a, b) => p('M34 36Q36 6 50 10q10 5 20 0 14-4 16 26Z', a) + p('M33 30h54v9H33Z', b) + e(60, 40, 42, 8, a),
  melon: (a, b) => p('M32 38a28 29 0 0 1 56 0Z', a) + p('M32 32h56v7H32Z', b) + e(60, 40, 38, 6.500, a),
  beret: (a, b) => p('M24 34Q22 12 58 12t40 16q2 12-20 13H34Q25 41 24 34Z', a) + l('M60 13V5', a, 4.500) + p('M34 36h50v7H34Z', b),
  canotier: (a, b) => p('M36 15h48v24H36Z', '#ffe3a0') + p('M36 28h48v9H36Z', b) + e(60, 39, 41, 6.500, '#ffe3a0'),
  cloche: (a, b) => p('M30 44Q28 8 60 8t30 36q-30-10-60 0Z', a) + p('M30.500 36q30-9 59 0v7q-29-9-59 0Z', b) + c(82, 34, 6, '#fff'),
  casquette: (a, b) => p('M31 38Q28 12 60 12t29 26Z', a) + p('M56 34q30-4 46 8-22 4-46-2Z', b) + c(60, 13, 3.500, b),
};
const manteau = ({ m, o }) => p('M14 142q0-42 27-48h38q27 6 27 48Z', m) + p('M60 100l-8 42h16Z', '#fff') + p('M57 104h6l2 6-3 32h-4l-3-32Z', N) + p('M41 92l-13-7q-5 22 6 34l26-15Z', o) + p('M79 92l13-7q5 22-6 34l-26-15Z', o) + c(38, 132, 3, o) + c(82, 132, 3, o);
const oeil = '<g class="yeux">' + deux(() => c(47, 54, 6.500, '#fff') + c(48.500, 55, 3.600, N)) + '</g>';
const tete = (a, nu) => { const { t, b, or, mu, panda } = a, g = or === 'yeux'; return (nu ? OREILLES[or](t, or === 'piquants' ? b : panda ? '#3a3547' : b).replace(panda ? /#fff"/g : /$^/, '#3a3547"') : '') + e(60, 62, 34, 31, t) + (panda && nu ? deux(() => e(46, 55, 10, 11, '#3a3547')) : '') + (nu ? g ? deux(() => c(42, 31, 8, '#fff') + c(43, 32, 4.200, N)) : oeil : '') + MUSEAU[mu](b); };
const lunettes = `<g class="lunettes">${p('M30 47h26q3 0 2 4-2 12-13 12T31 52Z', N)}${p('M90 47H64q-3 0-2 4 2 12 13 12t14-11Z', N)}${l('M56 49h8', N, 3.500)}${l('M36 51l5 6M69 51l5 6', '#ffffff80', 2.500)}</g>`;
const chapeau = a => `<g class="chapeau">${CHAPEAU[a.ch](a.m, a.o)}</g>`;
const svg = (d, k = '', box = '0 -4 120 146') => `<svg class="agent ${k}" viewBox="${box}" aria-hidden="true">${d}</svg>`;
const de = k => AGENTS[k % AGENTS.length];
// Sous le déguisement, rien ne dépend jamais du rôle.
export const agent = (k, buste = false) => svg(manteau(de(k)) + tete(de(k), false) + lunettes + chapeau(de(k)), '', buste ? '10 0 100 100' : undefined);
const nez = p('M60 58q22 2 24 14 0 12-24 14-24-2-24-14 2-12 24-14Z', '#8f93c4') + e(60, 66, 12, 9, ROSE) + e(56, 63, 4, 2.500, '#ffc4d2') + p('M55 81h10v7h-10Z', '#fff');
const teteTaupe = e(60, 60, 36, 33, POIL) + p('M34 42q26-18 52 0-26-8-52 0Z', POIL2) + '<g class="yeux">' + deux(() => c(45, 53, 3.200, N) + c(46, 52, 1.100, '#fff')) + '</g>' + nez;
const patte = (x, s) => `<g transform="translate(${x} 104) scale(${s} 1)"><g class="patte">${p('M-4 30Q-22 14-15-2-9-10-5-2-4-14 3-13 9-12 8-2 14-9 18-3 24 12 10 30Z', ROSE)}${l('M-11-3l-2-5M3-11v-6M13-4l3-5', '#fff', 3)}</g></g>`;
export const taupe = (k, col = de(k)) => svg(manteau(col) + teteTaupe + patte(16, 1) + patte(104, -1), 'taupe');
// Le masque tombe : par-dessus la vérité, le déguisement qui s'envole.
export function devoile(k, estTaupe) {
  const a = de(k), dessous = estTaupe ? manteau(a) + teteTaupe + patte(16, 1) + patte(104, -1) : manteau(a) + tete(a, true);
  return svg(dessous + (estTaupe ? `<g class="masque">${tete(a, false)}</g>` : '') + lunettes + chapeau(a), 'devoile');
}
// Vue de profil, au bout de sa galerie.
export const creuseur = `<svg viewBox="0 0 64 40" aria-hidden="true">${e(27, 23, 25, 16, POIL)}${p('M8 16q18-14 36-3-18-4-36 3Z', POIL2)}${p('M44 13q12 2 17 9-4 8-17 10Z', '#8f93c4')}${c(60, 22, 4, ROSE)}${c(44, 18, 2, N)}<g class="gratte">${p('M36 28q8-4 13 0 4 5-1 9-8 3-13-2Z', ROSE)}${l('M50 30l4-1M51 34l4 1M48 37l3 2', '#fff', 2)}</g>${e(16, 37, 7, 3, ROSE)}</svg>`;
const butte = (h = 0) => `<path d="M0 60q6-24 16-28 14-8 26 2 12 6 18 26Z" fill="#6b3a35"/><path d="M12 46q8-14 20-12-10 4-12 14ZM38 40l6 4M30 50l5 2" fill="#8f5548" stroke="#8f5548" stroke-width="3" stroke-linecap="round"/>`;
// Ce qui sort de chaque taupinière, à mesure que le temps passe.
const SORTIES = [
  l('M30 34V16', '#2f8f4a', 3) + [0, 72, 144, 216, 288].map(a => `<circle cx="30" cy="8" r="4.500" fill="#fff" transform="rotate(${a} 30 14)"/>`).join('') + c(30, 14, 4, '#ffc53a'),
  l('M30 36V9h9', '#8b98ab', 5) + p('M38 4h7v10h-7Z', N) + c(45, 9, 3, '#8fdcf2'),
  p('M26 36V24h8v12Z', '#fff4e0') + p('M14 26q2-17 16-17t16 17Z', '#e5383b') + c(24, 19, 2.600, '#fff') + c(35, 16, 3, '#fff'),
  l('M29 36V6', N, 2.500) + p('M29 5l18 5-18 7Z', '#ffc53a'),
  c(30, 27, 11, POIL) + e(30, 28, 5, 4, ROSE) + c(24, 23, 1.600, N) + c(36, 23, 1.600, N),
  l('M30 36V16M30 28q-10 0-10-9M30 25q9 0 9-9', '#2f8f4a', 3) + p('M24 16q0-9 6-9t6 9q-6 5-12 0Z', '#e5383b'),
  l('M30 34V14', '#8b98ab', 3) + l('M18 10q12 14 24 0', '#8b98ab', 4) + c(30, 8, 3, '#e5383b'),
];
export const taupiniere = i => `<svg viewBox="0 0 60 60" aria-hidden="true"><g class="sort">${SORTIES[i % SORTIES.length]}</g>${butte()}</svg>`;
// La carte de la taupe : même format et même cadre que les cartes des lieux.
export const scenetaupe = `<svg viewBox="0 0 64 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="64" height="48" fill="#6fd3b8"/><path d="M0 22q32-6 64 0v26H0Z" fill="#6b3a35"/><path d="M12 48a20 21 0 0 1 40 0Z" fill="#2a1626"/><g transform="translate(17.500 11) scale(.245)">${manteau(AGENTS[8]) + teteTaupe + patte(16, 1) + patte(104, -1)}</g><path d="M9 21V14M9 14q-4-1-4-4M9 16q4-1 4-4M56 21v-5" stroke="#2f8f4a" stroke-width="1.500" fill="none"/><circle cx="56" cy="14" r="2.500" fill="#ffc53a"/></svg>`;
// L'accueil : la taupe lit un journal percé, sur sa taupinière.
export const affiche = `<svg viewBox="0 0 300 250" aria-hidden="true"><path d="M20 250Q50 170 96 158q50-20 104 0 50 16 80 92Z" fill="#6b3a35"/><path d="M62 214q20-34 46-42M210 186l16 14M236 222l12 12M94 226l14 6" stroke="#8f5548" stroke-width="7" stroke-linecap="round" fill="none"/><g transform="translate(66 8) scale(1.400)"><g class="lecteur">${manteau(AGENTS[8])}${teteTaupe}<g class="chapeau">${CHAPEAU.feutre('#e5383b', N)}</g></g></g><g class="journal"><path d="M64 128l86 10 86-10v88l-86 10-86-10Z" fill="#fff"/><path d="M150 138v88" stroke="#d5cbd6" stroke-width="3"/><path d="M76 144l62 7" stroke="#2a1626" stroke-width="9"/><path d="M76 192l62 7M76 203l40 4.500M162 199l62-7M162 210l62-7M162 151l62-7M162 162l62-7" stroke="#b9adbd" stroke-width="4"/><path d="M162 172l28-3v18l-28 3Z" fill="#6fd3b8"/><circle cx="107" cy="172" r="12" fill="#2a1626"/><circle cx="205" cy="176" r="12" fill="#2a1626"/><g class="guette"><circle cx="107" cy="172" r="5.500" fill="#fff"/><circle cx="205" cy="176" r="5.500" fill="#fff"/><circle cx="108.500" cy="173" r="2.800" fill="#2a1626"/><circle cx="206.500" cy="177" r="2.800" fill="#2a1626"/></g></g><g fill="${ROSE}"><ellipse cx="64" cy="180" rx="13" ry="19"/><ellipse cx="236" cy="180" rx="13" ry="19"/></g><path d="M70 168l9 1M72 178l10 1M70 189l9 1M230 168l-9 1M228 178l-10 1M230 189l-9 1" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
export const enterres = [
  `<svg viewBox="0 0 70 40"><path d="M14 10q-10-4-8 6-8 6 2 10 2 8 9 2l36-8q6 8 10 1 9-3 2-9 2-9-8-6-3-7-10 0Z" fill="#f4ead8"/></svg>`,
  `<svg viewBox="0 0 50 60"><path d="M12 6h16v28l16 6q4 8-2 12H12Z" fill="#2f8f7a"/><path d="M12 6h16v7H12ZM12 48h32v5H12Z" fill="#1c5c50"/></svg>`,
  `<svg viewBox="0 0 60 46"><rect x="4" y="14" width="52" height="28" rx="4" fill="#b8733a"/><path d="M4 22a16 16 0 0 1 16-16h20a16 16 0 0 1 16 16Z" fill="#8a5230"/><path d="M4 22h52" stroke="#ffc53a" stroke-width="4"/><rect x="25" y="18" width="10" height="11" rx="2" fill="#ffc53a"/></svg>`,
  `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="#c98a5a" stroke-width="6" stroke-dasharray="24 7"/><circle cx="20" cy="20" r="6" fill="#c98a5a"/></svg>`,
];
