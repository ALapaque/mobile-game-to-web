import { tableau } from '../../../../js/schemas.js';
import { arbre, sur } from '../../_outils.js';
export default {
  but: 'Calculer des probabilités quand on répète ou combine deux tirages.',
  tuto: [
    { t: 'Deux pièces', texte: 'On lance deux pièces. Trois résultats : deux piles, deux faces, une de chaque. Donc une chance sur trois ?\n\n**Non !** Il y a quatre issues : PP, PF, FP, FF.', schema: arbre([['1/2', 'P', [['1/2', 'P'], ['1/2', 'F']]], ['1/2', 'F', [['1/2', 'P'], ['1/2', 'F']]]], 'Un arbre : pile ou face au premier lancer, puis pile ou face au second'),
      dit: 'Lance deux pièces. On croit souvent qu’il y a une chance sur trois d’avoir deux piles. C’est faux ! Dessine un arbre : il y a quatre chemins. Pile puis face, et face puis pile, sont deux chemins différents.' },
    { t: 'Compter les chemins', texte: 'Les 4 chemins ont la même chance.\n\n$P(\\text{deux piles}) = \\frac{1}{4}$\n\n$P(\\text{une de chaque}) = \\frac{2}{4} = \\frac{1}{2}$',
      dit: 'Un seul chemin donne deux piles : une chance sur quatre. Deux chemins donnent une pièce de chaque : une chance sur deux. L’arbre rend tout visible.' },
    { t: 'Le tableau à double entrée', texte: 'Pour la **somme de deux dés**, un tableau est plus pratique : $6 \\times 6 = 36$ cases.', schema: tableau([['+', '1', '2', '3', '4', '5', '6'], ['1', '2', '3', '4', '5', '6', '**7**'], ['2', '3', '4', '5', '6', '**7**', '8'], ['3', '4', '5', '6', '**7**', '8', '9'], ['4', '5', '6', '**7**', '8', '9', '10'], ['5', '6', '**7**', '8', '9', '10', '11'], ['6', '**7**', '8', '9', '10', '11', '12']]),
      dit: 'Pour deux dés, un arbre aurait trente-six branches. Un tableau est bien plus clair. Et regarde la diagonale : le sept apparaît six fois. C’est la somme la plus probable. Les joueurs le savent depuis longtemps !' },
    { t: 'Multiplier le long du chemin', texte: 'Une urne : 3 rouges, 2 vertes. On tire une boule, on la **remet**, on recommence.\n\n$P(\\text{rouge puis rouge}) = \\frac{3}{5} \\times \\frac{3}{5} = \\frac{9}{25}$\n\nOn **multiplie** les probabilités le long d’un chemin.', schema: arbre([['3/5', 'R', [['3/5', 'R'], ['2/5', 'V']]], ['2/5', 'V', [['3/5', 'R'], ['2/5', 'V']]]], 'Un arbre pondéré : rouge trois cinquièmes, verte deux cinquièmes, deux fois'),
      dit: 'Quand les branches n’ont pas la même chance, on écrit la probabilité sur chacune. Le long d’un chemin, on multiplie. Rouge puis rouge : trois cinquièmes fois trois cinquièmes, neuf vingt-cinquièmes.' },
    { t: 'Ajouter les chemins', texte: 'Une rouge et une verte, dans n’importe quel ordre : **deux** chemins.\n\n$\\frac{3}{5} \\times \\frac{2}{5} + \\frac{2}{5} \\times \\frac{3}{5} = \\frac{12}{25}$\n\nOn **additionne** les chemins qui conviennent.',
      dit: 'Et si l’ordre ne compte pas ? Il y a deux chemins : rouge puis verte, verte puis rouge. On calcule chacun, puis on additionne. Le long d’un chemin, je multiplie. Entre les chemins, j’additionne.' },
  ],
  retenir: ['Deux épreuves : **arbre** ou **tableau** à double entrée.', 'Le long d’un chemin, on **multiplie**.', 'Entre plusieurs chemins, on **additionne**.'],
  exos: [
    { type: 'saisie', q: 'Un menu propose 3 entrées, 4 plats. Combien de menus « entrée + plat » différents ?', bon: 12, aide: 'Chaque entrée peut aller avec chaque plat.', explique: '3 × 4 = 12.' },
    { type: 'saisie', q: 'On lance deux pièces équilibrées. Quelle est la probabilité d’obtenir **deux faces** ?', bon: '1/4', aide: 'Dessine les 4 chemins.', explique: 'Un seul chemin sur 4 : FF.' },
    h => { const s = h.entier(2, 12), k = 6 - Math.abs(7 - s); return { type: 'saisie', q: `On lance deux dés et on ajoute. Quelle est la probabilité d’obtenir **${s}** ?`, bon: sur(k, 36), aide: `Combien de cases donnent ${s}, sur 36 ?`, explique: `${k} case${k > 1 ? 's' : ''} sur 36.` }; },
    { type: 'choix', q: 'Le long d’un chemin de l’arbre, que fait-on avec les probabilités ?', choix: ['On les multiplie', 'On les additionne', 'On prend la plus petite'], bon: 0, aide: 'Une part d’une part.', explique: 'On additionne seulement entre des chemins différents.' },
    { type: 'saisie', q: 'Une urne a 1 boule gagnante et 3 perdantes. On tire une boule, on la remet, on tire encore. Probabilité de gagner **deux fois** ?', schema: arbre([['1/4', 'G', [['1/4', 'G'], ['3/4', 'P']]], ['3/4', 'P', [['1/4', 'G'], ['3/4', 'P']]]], 'Un arbre : gagné un quart, perdu trois quarts, deux fois'), bon: '1/16', aide: 'Multiplie le long du chemin G, G.', explique: '$\\frac{1}{4} \\times \\frac{1}{4} = \\frac{1}{16}$.' },
    { type: 'saisie', q: 'Une famille a deux enfants. On suppose qu’une fille et un garçon ont la même probabilité. Quelle est la probabilité d’avoir **une fille et un garçon** ?', bon: '1/2', aide: 'FF, FG, GF, GG.', explique: 'Deux chemins sur quatre : FG et GF.' },
    h => { const a = h.entier(1, 4), b = 5 - a; return { type: 'saisie', q: `Une urne contient ${a} boule${a > 1 ? 's' : ''} rouge${a > 1 ? 's' : ''} et ${b} bleue${b > 1 ? 's' : ''}. On tire deux fois, **avec remise**. Probabilité d’obtenir rouge **puis** bleue ?`, bon: `${a * b}/25`, aide: 'Le tirage ne change pas, car on remet la boule.', explique: `$\\frac{${a}}{5} \\times \\frac{${b}}{5} = \\frac{${a * b}}{25}$.` }; },
    { type: 'saisie', q: 'On lance un dé deux fois. Quelle est la probabilité d’obtenir **au moins un 6** ?', bon: '11/36', aide: 'Calcule d’abord la probabilité de n’avoir aucun 6.', explique: 'Aucun 6 : $\\frac{5}{6} \\times \\frac{5}{6} = \\frac{25}{36}$. Donc $1 - \\frac{25}{36} = \\frac{11}{36}$.' },
  ],
};
