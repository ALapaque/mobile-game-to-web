// Les tubes de peinture, les tableaux accrochés et les objets de l'atelier, tous en SVG.
import { trace, L, H } from './regles.js';
export const ENCRE = '#14123a';
// [couleur, ombre, nom]
export const COULEURS = [['#e8281e', '#a5120f', 'rouge'], ['#1a62ff', '#0c3cab', 'bleu'], ['#14a04a', '#0a6b30', 'vert'], ['#ff8a00', '#b85c00', 'orange'], ['#8b2fe0', '#5a179a', 'violet'], ['#ff4fa6', '#c02372', 'rose'], ['#00aebb', '#00727b', 'turquoise'], ['#7d4422', '#4d2510', 'marron'], ['#1c1b2e', '#000010', 'noir'], ['#d8a800', '#957300', 'jaune']];
const F = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, T = (d, c, w = 4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
let ids = 0;

/** L'intérieur d'un tube, dans un cadre de 100 × 156. u : 0 plein, 1 complètement pressé. */
export function corps(k, u = 0, tete = '') {
  const [c, d] = COULEURS[k], p = u * 30, id = 'tb' + ids++, f = `M36 44H64Q82 46 82 62Q${82 - p} 100 89 140H11Q${18 + p} 100 18 62Q18 46 36 44Z`, e = 1 - u * .3;
  const oeil = x => `<g transform="translate(${50 + x * e} 86)"><circle r="${10 + (tete === 'peur' ? 3 : 0)}" fill="#fff"/><circle cx="${tete === 'peur' ? 0 : 2}" cy="${tete === 'peur' ? -1 : 2}" r="${tete === 'peur' ? 3.4 : 5}" fill="${ENCRE}"/></g>`;
  return `<clipPath id="${id}"><path d="${f}"/></clipPath><g class="bouchon">${F('M35 12Q35 8 39 8H61Q65 8 65 12L68 35Q68 38 65 38H35Q32 38 32 35Z', c)}${T('M43 14L41 32M50 14V32M57 14L59 32', d, 3)}</g>${F('M41 38H59V47H41Z', '#aeb6cc')}
${F(f, '#eef1f8')}<g clip-path="url(#${id})">${F('M0 64H100V126H0Z', c)}${F('M66 40H100V150H78Q58 100 66 40Z', d, 'opacity=".28"')}</g>
${F('M9 138H91V152Q91 154 89 154H11Q9 154 9 152Z', '#c3cade')}${T('M20 142V150M32 142V150M44 142V150M56 142V150M68 142V150M80 142V150', '#8f98b5', 2.4)}
<g class="yeux">${oeil(-12)}${oeil(12)}</g>${tete === 'peur' ? `<ellipse cx="50" cy="110" rx="5" ry="${6 + u * 4}" fill="${ENCRE}"/>` : T('M42 106Q50 114 58 106', '#fff', 4)}`;
}
export const tube = (k, u = 0, tete = '') => `<svg class="tube" viewBox="0 0 100 156" aria-hidden="true">${corps(k, u, tete)}</svg>`;

/** Un tableau : traits = [{ k, d }], d étant une liste de points ou un tracé tout prêt. */
export const toile = traits => `<svg class="toile" viewBox="0 0 ${L} ${H}" aria-hidden="true">${traits.map(({ k, d }, i) => `<path pathLength="1" data-t="${i}" d="${typeof d === 'string' ? d : trace(d)}" stroke="${COULEURS[k][0]}"/>`).join('')}</svg>`;
// Trois croûtes maison, accrochées tant que le groupe n'a rien peint
export const EXPOS = [
  [{ k: 3, d: 'M300 640C250 420 290 260 330 250C370 260 400 320 430 350C480 335 540 335 590 350C620 310 670 240 700 260C740 330 750 520 690 650C600 760 380 760 300 640' }, { k: 8, d: 'M410 480l1 0' }, { k: 8, d: 'M590 470l1 0' }, { k: 5, d: 'M470 560L530 558L500 600Q470 660 420 630M500 600Q530 660 590 620' }, { k: 1, d: 'M340 580L120 540M340 610L110 640' }, { k: 2, d: 'M650 560L880 510M650 600L890 620' }, { k: 3, d: 'M360 720C240 900 260 1060 340 1080H650C760 1050 740 860 640 710M730 1000C900 1010 920 850 860 780' }],
  [{ k: 7, d: 'M140 780H860C820 940 740 1000 640 1000H360C240 1000 180 920 140 780' }, { k: 8, d: 'M500 770V190' }, { k: 0, d: 'M520 220C700 340 780 520 800 700H530' }, { k: 9, d: 'M470 300C380 420 260 560 220 690H470' }, { k: 1, d: 'M40 1060Q120 990 200 1060T360 1060T520 1060T680 1060T840 1060T980 1050' }, { k: 5, d: 'M500 190L620 150L500 110' }],
  [{ k: 4, d: 'M540 640C500 600 560 540 620 590C700 670 600 790 480 760C330 710 340 480 500 420C700 360 850 520 820 700C800 840 720 900 640 920' }, { k: 2, d: 'M860 940C600 960 380 950 300 900C230 850 260 700 210 600C170 530 90 560 100 640C110 760 120 980 300 960H880' }, { k: 0, d: 'M130 560L70 400' }, { k: 0, d: 'M190 550L230 390' }, { k: 8, d: 'M150 700Q180 740 215 700' }],
];

/* ---------- l'étagère de l'atelier ---------- */
const OR = '#ffc21a', OR2 = '#c98600', BOIS = '#a85a2a', BOIS2 = '#74371a', BL = '#fbf7ff', BL2 = '#c9c3e6', RG = '#ff4b3a', RG2 = '#b8221d', VE = '#19b36b', VE2 = '#0b7848', RO = '#ff8fc0';
const chapeau = (x, y, c, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${F('M-3 0H3L4 -52H-4Z', BOIS)}${F('M-5 -50H5V-62H-5Z', BL2)}${F('M-6 -61H6Q9 -78 0 -92Q-9 -78 -6 -61Z', c)}</g>`;
// nom : [largeur, hauteur, dessin]. Tout est posé sur la ligne du bas.
export const ART = {
  pinceaux: [110, 160, () => chapeau(40, 96, RG, -14) + chapeau(56, 92, OR, 3) + chapeau(72, 98, RO, 17) + F('M22 90H88L82 160H28Z', BL) + F('M64 90H88L82 160H60Z', BL2) + T('M26 118Q40 106 55 118T84 116', RG, 7)],
  buste: [120, 170, () => F('M32 170V150H88V170Z', BL2) + F('M12 150Q16 116 46 112V92H76V112Q106 116 108 150Z', BL) + F('M76 100V112Q106 116 108 150H78Q84 124 68 112Z', BL2) + F('M34 52Q34 22 62 22T90 54Q90 100 62 102Q34 100 34 52Z', BL) + F('M30 54Q22 16 58 12Q98 8 94 54Q84 34 62 36Q40 36 30 54Z', BL2) + F('M62 54L54 78H66Z', BL2) + C(50, 58, 4, ENCRE) + C(75, 58, 4, ENCRE) + T('M60 83Q46 94 36 80M64 83Q78 94 90 80', ENCRE, 6)],
  plante: [120, 170, () => T('M60 126Q56 80 60 40M60 116Q34 96 24 66M60 116Q88 96 100 72', VE2, 6) + F('M60 58Q36 30 60 2Q84 30 60 58Z', VE) + F('M30 88Q0 74 10 42Q40 52 30 88Z', VE) + F('M92 94Q86 56 114 50Q124 82 92 94Z', VE) + F('M60 2Q84 30 60 58Z', VE2) + F('M32 120H88L80 170H40Z', RG) + F('M66 120H88L80 170H62Z', RG2)],
  nature: [160, 100, () => F('M20 62H140Q132 92 80 92T20 62Z', OR) + F('M96 62H140Q134 88 92 92Q108 80 96 62Z', OR2) + F('M58 90H102L108 100H52Z', OR2) + C(54, 44, 24, RG) + C(106, 44, 23, VE) + F('M80 6Q96 14 92 34Q102 44 98 62H62Q58 44 68 34Q64 14 80 6Z', OR) + T('M54 22L58 8M106 22L112 10', BOIS2, 4) + T('M20 62H140', OR2, 5)],
  mannequin: [100, 180, () => F('M24 180V170H76V180Z', BOIS2) + T('M50 170V96', BOIS2, 5) + T('M44 104L30 134L42 166M56 104L74 128L66 164M40 62L18 44L26 18M60 62L84 74L92 50', OR2, 9) + F('M36 58Q50 50 64 58L58 84H42Z', OR) + F('M42 84H58L62 106H38Z', OR) + `<ellipse cx="50" cy="32" rx="14" ry="18" fill="${OR}"/>` + [[30, 134], [74, 128], [18, 44], [84, 74], [44, 104], [56, 104]].map(([x, y]) => C(x, y, 6, OR)).join('')],
  lampe: [130, 180, () => F('M22 180Q22 166 50 166T78 180Z', RG2) + T('M50 166L28 108L78 58', BL, 7) + C(28, 108, 7, RG) + `<g transform="translate(78 58) rotate(28)">${F('M-14 -10H14L34 34H-34Z', RG)}${F('M4 -10H14L34 34H12Z', RG2)}${F('M-18 34H18Q12 50 0 50T-18 34Z', '#fff3a8')}</g>`],
  chevalet: [130, 180, () => T('M65 8V40M30 180L58 30M100 180L72 30M65 130V176', BOIS, 8) + F('M18 36H112V130H18Z', BL) + T('M34 108Q44 62 66 72T96 54', RO, 8) + C(40, 58, 9, OR) + T('M52 112H92', VE, 8) + F('M12 128H118V140H12Z', BOIS2)],
  tasse: [120, 110, () => chapeau(48, 66, VE, -20) + F('M18 40H86V88Q86 108 66 108H38Q18 108 18 88Z', RO) + F('M64 40H86V88Q86 108 66 108H58Q70 92 64 40Z', '#d95c94') + T('M86 54Q112 52 108 74T86 88', RO, 9) + F('M18 40H86L82 48H22Z', BOIS2) + T('M36 78Q50 66 64 78', BL, 6)],
};
export const objet = k => { const [w, h, f] = ART[k]; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${f()}</svg>`; };
// [objet, place %, hauteur %], du premier au dernier levé
export const ETAGERE = [['pinceaux', 23, 82], ['buste', 85, 90], ['nature', 53, 42], ['plante', 38, 88], ['chevalet', 70, 94], ['tasse', 62, 38], ['lampe', 9, 96], ['mannequin', 96, 74]];

/* ---------- le tube qu'on presse ---------- */
const JET = 'M150 250C150 210 128 214 130 184S206 170 200 132S96 118 104 74S216 64 206 18S120 -16 132 -48';
/** vrai : de la peinture à la couleur du tube ; sinon, du dentifrice à rayures. */
export const jet = (k, vrai) => (vrai ? [[COULEURS[k][1], 40], [COULEURS[k][0], 32]] : [['#c9d5ea', 42], ['#ffffff', 37], ['#e8281e', 26], ['#ffffff', 15], ['#1a62ff', 6]]).map(([c, w]) => T(JET, c, w, 'class="jet" pathLength="1"')).join('');
export const MARTEAU = `<svg viewBox="0 0 160 130" aria-hidden="true"><g class="tape">${F('M66 66H152V80H66Z', BOIS2)}${F('M24 38H78V108H24Z', BOIS)}${F('M58 38H78V108H58Z', BOIS2)}${F('M18 34H84V50H18ZM18 96H84V112H18Z', RG)}</g>${F('M8 112H92L100 128H0Z', BOIS2)}</svg>`;
