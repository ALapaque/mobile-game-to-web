import { tableau } from '../../../../js/schemas.js';
import { enBarre, F } from '../../_outils.js';
export default {
  but: 'Calculer les trois quarts de 20, et multiplier une fraction par un entier.',
  tuto: [
    { t: 'Un quart, puis trois', texte: 'Dans une classe de 20 élèves, les $\\frac{3}{4}$ mangent à la cantine. Combien sont-ils ?\n\nOn coupe 20 en **4** : chaque part vaut 5. On en prend **3** : ==15 élèves==.',
      schema: enBarre([['', [[5, '5'], [5, '5'], [5, '5'], [5, '5', 'blanc']]]], '20 partagé en 4 parts de 5, dont 3 coloriées'),
      dit: 'Dans une classe de vingt élèves, les trois quarts mangent à la cantine. Combien sont-ils ? Un quart d’abord : on coupe vingt en quatre, chaque part vaut cinq. Trois quarts, c’est trois parts : trois fois cinq, quinze élèves.' },
    { t: '« De » veut dire « fois »', texte: 'Les $\\frac{3}{4}$ **de** 20, cela s’écrit $\\frac{3}{4} \\times 20$.\n\nOn a trois chemins, et ils mènent tous à 15 :',
      schema: tableau([['Chemin', 'Calcul'], ['Diviser d’abord', '$(20 \\div 4) \\times 3 = 5 \\times 3$'], ['Multiplier d’abord', '$(20 \\times 3) \\div 4 = 60 \\div 4$'], ['Avec le décimal', '$0,75 \\times 20$']]),
      dit: 'Retiens ceci : prendre trois quarts de vingt, c’est multiplier trois quarts par vingt. Il y a plusieurs chemins. Diviser par quatre, puis multiplier par trois. Ou multiplier d’abord, puis diviser. Ou encore utiliser zéro virgule soixante-quinze. Choisis le plus facile !' },
    { t: 'Une fraction, plusieurs fois', texte: '4 fois 2 septièmes, cela fait 8 septièmes :\n\n$4 \\times \\frac{2}{7} = \\frac{4 \\times 2}{7} = \\frac{8}{7}$\n\nSeul le **numérateur** est multiplié. Les parts ne changent pas de taille.',
      dit: 'Maintenant, une fraction répétée. Quatre fois deux septièmes, cela fait huit septièmes. On multiplie seulement le numérateur. Les parts restent des septièmes : on en a juste plus.' },
    { t: 'Le résultat peut être plus petit', texte: 'Multiplier n’agrandit pas toujours !\n\n- Par une fraction **plus petite que 1**, le résultat est plus petit : $\\frac{3}{4} \\times 20 = 15$.\n- Par une fraction **plus grande que 1**, il est plus grand : $\\frac{5}{4} \\times 20 = 25$.',
      dit: 'Une surprise : multiplier n’agrandit pas toujours. Si la fraction est plus petite que un, tu prends seulement un morceau. Le résultat est plus petit. Si la fraction dépasse un, le résultat est plus grand. Cela te permet de vérifier tes réponses.' },
  ],
  retenir: ['Prendre $\\frac{3}{4}$ **de** 20, c’est calculer $\\frac{3}{4} \\times 20$ : on **divise par 4**, puis on **multiplie par 3**.', '$n \\times \\frac{a}{b} = \\frac{n \\times a}{b}$ : le dénominateur ne change pas.'],
  exos: [
    h => { const b = h.entier(3, 6), k = h.entier(3, 9); return { type: 'saisie', q: `Calcule $${F(1, b)}$ de ${b * k}.`, bon: k, aide: `Coupe ${b * k} en ${b} parts égales.`, explique: `${b * k} ÷ ${b} = ${k}.` }; },
    h => { const b = h.entier(3, 6), a = h.entier(2, b - 1), k = h.entier(3, 9); return { type: 'saisie', q: `Calcule $${F(a, b)}$ de ${b * k}.`, schema: enBarre([['', [...Array(b)].map((_, i) => [1, i < a ? '?' : '', i < a ? 'teinte' : 'blanc'])]], `Une barre de ${b} parts dont ${a} coloriées`), bon: a * k, aide: `Une part vaut ${b * k} ÷ ${b}.`, explique: `Une part vaut ${k}, et on en prend ${a} : ${a} × ${k} = ${a * k}.` }; },
    { type: 'choix', q: '$3 \\times \\frac{2}{5} =$', choix: ['$\\frac{6}{5}$', '$\\frac{6}{15}$', '$\\frac{2}{15}$', '$\\frac{5}{5}$'], bon: 0, aide: '3 fois 2 cinquièmes.', explique: '2 cinquièmes, trois fois : 6 cinquièmes. On ne touche pas au dénominateur.' },
    h => { const b = h.entier(5, 9), a = h.entier(2, 4), m = h.entier(2, 6); return { type: 'saisie', q: `$${m} \\times ${F(a, b)} =$`, bon: `${m * a}/${b}`, aide: 'Multiplie seulement le numérateur.', explique: `${m} × ${a} = ${m * a}, donc $${F(m * a, b)}$.` }; },
    { type: 'paires', q: 'Relie les expressions égales.', paires: [['$\\frac{1}{2}$ de 30', '15'], ['$\\frac{2}{3}$ de 30', '20'], ['$\\frac{4}{5}$ de 30', '24'], ['$\\frac{3}{10}$ de 30', '9']], aide: 'Divise 30 par le dénominateur, puis multiplie.', explique: '30 ÷ 2 ; 30 ÷ 3 × 2 ; 30 ÷ 5 × 4 ; 30 ÷ 10 × 3.' },
    { type: 'saisie', q: 'Un film dure 120 min. Maya en a vu les $\\frac{5}{6}$. Combien de minutes lui **reste**-t-il ?', unite: 'min', bon: 20, aide: 'Quelle fraction du film n’a-t-elle pas vue ?', explique: 'Il reste $\\frac{1}{6}$ du film : 120 ÷ 6 = 20 min.' },
    { type: 'choix', q: 'Sans calculer : $\\frac{7}{8} \\times 240$ est…', choix: ['plus petit que 240', 'plus grand que 240', 'égal à 240'], bon: 0, aide: '$\\frac{7}{8}$ est-il plus petit ou plus grand que 1 ?', explique: '$\\frac{7}{8}$ est plus petit que 1 : on ne prend qu’une partie de 240. On trouve 210.' },
    h => { const k = h.entier(3, 8), b = h.un([3, 4, 5]), a = b - 1; return { type: 'saisie', q: `Les $${F(a, b)}$ d’un groupe, cela fait ${a * k} personnes. Combien y a-t-il de personnes **en tout** ?`, unite: 'personnes', bon: b * k, aide: `Trouve d’abord combien fait une seule part : $${F(1, b)}$.`, explique: `${a} parts font ${a * k}, donc une part fait ${k}. Le groupe entier a ${b} parts : ${b} × ${k} = ${b * k}.` }; },
    { type: 'saisie', q: 'Un vélo à 180 € est vendu aux deux tiers de son prix. Combien coûte-t-il ?', unite: '€', bon: 120, aide: 'Un tiers de 180, puis deux.', explique: '180 ÷ 3 = 60, et 60 × 2 = 120 €.' },
  ],
};
