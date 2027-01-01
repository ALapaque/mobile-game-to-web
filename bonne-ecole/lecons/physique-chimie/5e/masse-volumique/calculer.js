import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Calculer une masse volumique avec la relation ρ = m / V.',
  tuto: [
    { t: 'Plume ou plomb ?', texte: 'Un kilo de plumes et un kilo de plomb ont la même masse : 1 kg ! Mais le plomb tient dans la main, les plumes remplissent un sac.\n\nPour comparer les matières, on compare leur masse **pour un même volume**.',
      dit: 'Un kilo de plumes, un kilo de plomb : lequel est le plus lourd ? Aucun, c’est un kilo dans les deux cas ! Mais le plomb tient dans la main, alors que les plumes remplissent un grand sac. Pour comparer les matières, il faut comparer la masse d’un même volume.' },
    { t: 'La relation', texte: 'La **masse volumique** est la masse d’une unité de volume. On la note avec la lettre grecque $\\rho$, qui se lit « rô ».\n\n$\\rho = \\frac{m}{V}$\n\n$m$ : la masse. $V$ : le volume.',
      dit: 'On appelle cela la masse volumique. On la note avec une lettre grecque, rô. Elle est égale à la masse, divisée par le volume. C’est tout simplement la masse d’un centimètre cube, ou d’un litre, de cette matière.' },
    { t: 'Un exemple', texte: 'Un bloc de métal a une masse de 54 g et un volume de 20 cm³.\n\n$\\rho = \\frac{m}{V}$\n\n$\\rho = \\frac{54}{20} = 2,7 \\text{ g/cm}^3$\n\nChaque cm³ de ce métal a une masse de 2,7 g.',
      dit: 'Un exemple. Un bloc de métal a une masse de cinquante-quatre grammes, et un volume de vingt centimètres cubes. On écrit la relation : rô égale m sur V. On remplace : cinquante-quatre divisé par vingt, égale deux virgule sept. L’unité : des grammes par centimètre cube.' },
    { t: 'Les unités', texte: 'L’unité suit le calcul : des g et des cm³ donnent des **g/cm³**, des kg et des m³ donnent des **kg/m³**.\n\nPour l’eau : ==1 g/cm³ = 1 kg/L = 1 000 kg/m³==.',
      schema: tableau([['g/cm³', 'kg/m³'], ['1', '1 000'], ['2,7', '2 700'], ['0,9', '900']]),
      dit: 'L’unité suit le calcul. Des grammes et des centimètres cubes donnent des grammes par centimètre cube. Pour l’eau, retiens trois écritures de la même valeur : un gramme par centimètre cube, un kilogramme par litre, ou mille kilogrammes par mètre cube.' },
    { t: 'Trouver la masse', texte: 'Si on connaît $\\rho$ et $V$, on trouve la masse : $m = \\rho \\times V$.\n\n50 cm³ d’or, avec $\\rho = 19,3 \\text{ g/cm}^3$ :\n\n$m = 19,3 \\times 50 = 965 \\text{ g}$\n\nPresque un kilo dans une petite boîte !',
      dit: 'On peut aussi utiliser la relation dans l’autre sens. La masse est égale à rô, multiplié par le volume. Cinquante centimètres cubes d’or, c’est une petite boîte d’allumettes. Dix-neuf virgule trois fois cinquante : neuf cent soixante-cinq grammes. Presque un kilo ! À toi de calculer.' },
  ],
  retenir: ['$\\rho = \\frac{m}{V}$ : la masse divisée par le volume.', 'Dans l’autre sens : $m = \\rho \\times V$.', 'Masse volumique de l’eau : **1 g/cm³**, ou 1 kg/L, ou 1 000 kg/m³.'],
  exos: [
    { type: 'paires', q: 'Relie chaque grandeur à une unité possible.', paires: [['la masse', 'g'], ['le volume', 'cm³'], ['la masse volumique', 'g/cm³']], aide: 'L’unité de la masse volumique suit le calcul m / V.', explique: 'Des grammes divisés par des centimètres cubes : g/cm³.' },
    h => { const [m, r] = h.un([['d’aluminium', 2.7], ['de fer', 7.9], ['de verre', 2.5]]), V = h.un([10, 20, 30]); return { type: 'saisie', q: `Un bloc ${m} a une masse de ${n(r * V)} g et un volume de ${V} cm³. Calcule sa masse volumique.`, unite: 'g/cm³', bon: n(r), aide: 'Divise la masse par le volume.', explique: `$\\rho = \\frac{m}{V} = \\frac{${n(r * V)}}{${V}} = ${n(r)}$ g/cm³.` }; },
    h => { const V = h.un([2, 5, 10, 20]); return { type: 'saisie', q: `La masse volumique de l’huile est de 0,9 kg/L. Calcule la masse de ${V} L d’huile.`, unite: 'kg', bon: n(.9 * V), aide: '$m = \\rho \\times V$.', explique: `$m = \\rho \\times V = 0,9 \\times ${V} = ${n(.9 * V)}$ kg.` }; },
    { type: 'choix', q: 'Quelle est la bonne relation ?', choix: ['$\\rho = \\frac{m}{V}$', '$\\rho = \\frac{V}{m}$', '$\\rho = m \\times V$', '$\\rho = m + V$'], bon: 0, aide: 'L’unité est le g/cm³ : des grammes sur des centimètres cubes.', explique: 'g/cm³ se lit « gramme par centimètre cube » : une masse divisée par un volume.' },
    { type: 'paires', q: 'Relie les valeurs égales.', paires: [['1 g/cm³', '1 000 kg/m³'], ['2,7 g/cm³', '2 700 kg/m³'], ['0,8 g/cm³', '800 kg/m³']], aide: 'On multiplie par 1 000.', explique: '1 g/cm³ = 1 000 kg/m³. On multiplie chaque valeur par 1 000.' },
    h => { const V = h.un([100, 200, 500, 50]); return { type: 'saisie', q: `Calcule la masse de ${V} cm³ d’eau.`, unite: 'g', bon: V, aide: 'Masse volumique de l’eau : 1 g/cm³.', explique: `$m = 1 \\times ${V} = ${V}$ g.` }; },
    h => { const V = h.un([10, 20, 30]); return { type: 'saisie', q: `Le cuivre a une masse volumique de 8,9 g/cm³. Quel est le volume d’un fil de cuivre de ${n(8.9 * V)} g ?`, unite: 'cm³', bon: V, aide: '$V = \\frac{m}{\\rho}$.', explique: `$V = \\frac{m}{\\rho} = \\frac{${n(8.9 * V)}}{8,9} = ${V}$ cm³.` }; },
    h => { const a = h.un([30, 40, 50]), v = h.un([10, 20]), r = h.un([2.5, 7.9, 2.7]); return { type: 'saisie', q: `Un caillou de ${n(r * v)} g fait monter l’eau d’une éprouvette de ${a} mL à ${a + v} mL. Calcule sa masse volumique.`, unite: 'g/cm³', bon: n(r), aide: 'Trouve d’abord son volume. 1 mL = 1 cm³.', explique: `Volume : $${a + v} - ${a} = ${v}$ cm³. Donc $\\rho = \\frac{${n(r * v)}}{${v}} = ${n(r)}$ g/cm³.` }; },
    { type: 'choix', q: 'On coupe une barre de fer en deux. La masse volumique de chaque moitié :', choix: ['est la même que celle de la barre', 'est deux fois plus petite', 'est deux fois plus grande'], bon: 0, aide: 'Que deviennent la masse et le volume ?', explique: 'La masse et le volume sont tous les deux divisés par 2 : leur quotient ne change pas. C’est une propriété de la matière.' },
  ],
};
