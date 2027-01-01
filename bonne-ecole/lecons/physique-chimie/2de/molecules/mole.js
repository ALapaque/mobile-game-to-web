import { n } from '../../_outils.js';
const NA = 6.02;
export default {
  but: 'Passer d’un nombre d’entités à une quantité de matière.',
  tuto: [
    { t: 'Compter l’incomptable', texte: 'Dans un verre d’eau, il y a environ 7 000 000 000 000 000 000 000 000 molécules. Impossible à manier !\n\nAlors on compte par **paquets**, comme les œufs par douzaines. Le paquet des chimistes est la **mole**.',
      dit: 'Un verre d’eau contient environ sept millions de milliards de milliards de molécules. Impossible à manier ! Alors on compte par paquets. On achète les œufs par douzaines, les feuilles par ramettes. Les chimistes comptent les molécules par moles.' },
    { t: 'La mole', texte: 'Une **mole** contient $6,02 \\times 10^{23}$ entités.\n\nCe nombre est la **constante d’Avogadro** : $N_A = 6,02 \\times 10^{23} \\text{ mol}^{-1}$.',
      dit: 'Une mole contient six virgule zéro deux, fois dix puissance vingt-trois entités. Ce nombre s’appelle la constante d’Avogadro. C’est gigantesque : une mole de grains de sable recouvrirait la France sous plus de cent mètres !' },
    { t: 'La quantité de matière', texte: 'Le nombre de moles s’appelle la **quantité de matière**, notée $n$, en **mol**.\n\n$n = \\frac{N}{N_A}$ et $N = n \\times N_A$',
      dit: 'La quantité de matière, notée petit n, c’est le nombre de moles. On la trouve en divisant le nombre d’entités par la constante d’Avogadro. Et inversement, le nombre d’entités est égal à n, fois la constante d’Avogadro.' },
    { t: 'Trouver le nombre d’entités', texte: 'Deux étapes pour un échantillon :\n\n**1.** $N = \\frac{m_{\\text{échantillon}}}{m_{\\text{entité}}}$\n\n**2.** $n = \\frac{N}{N_A}$\n\nMasse d’une molécule : la **somme** des masses de ses atomes.',
      dit: 'Comment trouver le nombre d’entités d’un échantillon ? On le pèse, et on divise par la masse d’une seule entité. La masse d’une molécule, c’est simplement la somme des masses de ses atomes. Ensuite, on passe aux moles.' },
    { t: 'Exemple : 18 g d’eau', texte: 'Une molécule d’eau : $m = 2,99 \\times 10^{-23} \\text{ g}$.\n\n$N = \\frac{18,0}{2,99 \\times 10^{-23}} = 6,02 \\times 10^{23}$\n\n$n = \\frac{6,02 \\times 10^{23}}{6,02 \\times 10^{23}} = 1,00 \\text{ mol}$',
      dit: 'Exemple : dix-huit grammes d’eau. Une molécule a une masse de deux virgule quatre-vingt-dix-neuf fois dix puissance moins vingt-trois gramme. On divise, et on trouve six virgule zéro deux fois dix puissance vingt-trois molécules. C’est exactement une mole. À toi !' },
  ],
  retenir: ['1 mol contient $6,02 \\times 10^{23}$ entités.', '$n = \\frac{N}{N_A}$, en **mol**.', '$N = \\frac{m_{\\text{échantillon}}}{m_{\\text{entité}}}$'],
  exos: [
    { type: 'choix', q: 'La mole est :', choix: ['un paquet de $6,02 \\times 10^{23}$ entités', 'une masse de 1 g', 'un volume de 1 L', 'une molécule très grosse'], bon: 0, aide: 'Comme une douzaine.', explique: 'C’est une unité de comptage, pas une masse.' },
    { type: 'trous', q: 'Complète.', texte: 'La quantité de matière se note {n|m} et se mesure en {mol|g}. Pour la trouver, on {divise|multiplie} N par la constante d’Avogadro.', aide: 'Combien de paquets dans N ?', explique: '$n = \\frac{N}{N_A}$, en moles.' },
    h => { const k = h.un([2, 3, 0.5, 5]); return { type: 'saisie', q: `Un échantillon contient $${n(k * NA)} \\times 10^{23}$ atomes. Calcule la quantité de matière.`, unite: 'mol', bon: n(k), aide: '$N_A = 6,02 \\times 10^{23}$ mol⁻¹.', explique: `$n = \\frac{${n(k * NA)} \\times 10^{23}}{6,02 \\times 10^{23}} = ${n(k)}$ mol.` }; },
    h => { const k = h.un([2, 0.1, 0.25, 4]); return { type: 'saisie', q: `Combien d’entités dans ${n(k)} mol ? La réponse s’écrit $a \\times 10^{23}$. Donne a.`, bon: n(k * NA), aide: '$N = n \\times N_A$.', explique: `$${n(k)} \\times 6,02 = ${n(k * NA)}$, donc $N = ${n(k * NA)} \\times 10^{23}$.` }; },
    { type: 'choix', q: 'Masses : H $1,67 \\times 10^{-24}$ g, O $2,66 \\times 10^{-23}$ g. La masse d’une molécule d’eau est :', choix: ['$2,99 \\times 10^{-23}$ g', '$4,33 \\times 10^{-23}$ g', '$2,83 \\times 10^{-23}$ g', '$5,49 \\times 10^{-23}$ g'], bon: 0, aide: '2 H et 1 O. Mets tout en $10^{-23}$.', explique: '$2 \\times 0,167 + 2,66 = 2,99$, en $10^{-23}$ g.' },
    { type: 'choix', q: 'Un atome de fer a une masse de $9,3 \\times 10^{-23}$ g. Combien d’atomes dans un clou de 9,3 g ?', choix: ['$1,0 \\times 10^{23}$', '$1,0 \\times 10^{-23}$', '$8,6 \\times 10^{22}$', '$9,3 \\times 10^{23}$'], bon: 0, aide: 'Divise la masse du clou par celle d’un atome.', explique: '$\\frac{9,3}{9,3 \\times 10^{-23}} = 1,0 \\times 10^{23}$ atomes, soit environ 0,17 mol.' },
    h => { const k = h.un([2, 3, 0.5]); return { type: 'saisie', q: `Dans ${n(k)} mol de molécules d’eau $\\ch{H2O}$, quelle quantité d’atomes d’hydrogène ?`, unite: 'mol', bon: n(2 * k), aide: 'Chaque molécule contient 2 atomes H.', explique: `$${n(k)} \\times 2 = ${n(2 * k)}$ mol d’atomes H.` }; },
    { type: 'choix', q: 'Une mole de carbone pèse 12 g, une mole de plomb 207 g. Laquelle contient le plus d’atomes ?', choix: ['Aucune : elles en contiennent autant', 'La mole de plomb', 'La mole de carbone'], bon: 0, aide: 'Une douzaine d’œufs et une douzaine de melons...', explique: 'Une mole contient toujours $6,02 \\times 10^{23}$ entités, lourdes ou légères.' },
  ],
};
