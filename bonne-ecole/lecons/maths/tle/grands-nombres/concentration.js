import { repere, L, py } from '../../_outils.js';
let g = 7; const al = () => (g = g * 48271 % 2147483647) / 2147483647;
const fr = (() => { let s = 0; return [...Array(400)].map((_, i) => { s += al() < .5 ? 1 : 0; return [i + 1, s / (i + 1)]; }); })();
export default {
  but: 'Mesurer le risque de s’éloigner de la moyenne.',
  tuto: [
    { t: 'L’inégalité de Bienaymé-Tchebychev', texte: 'Pour $X$ d’espérance $\\mu$ et de variance $V$, et pour $a > 0$ :\n\n$P(|X - \\mu| \\geq a) \\leq \\frac{V}{a^2}$\n\nS’éloigner beaucoup de la moyenne est **peu probable**.',
      dit: 'Quel est le risque que X soit loin de sa moyenne ? Ce théorème donne un plafond : la variance, divisée par la distance au carré. Il marche pour toutes les lois du monde. Il suffit de connaître la moyenne et la variance.' },
    { t: 'Un exemple', texte: 'Une usine produit en moyenne 500 pièces par jour, avec une variance de 100.\n\nRisque de s’écarter d’au moins 50 pièces :\n\n$\\frac{100}{50^2} = \\frac{100}{2500} = 0,04$\n\n**Au plus** 4 %.',
      dit: 'L’écart est cinquante. Cinquante au carré, deux mille cinq cents. Cent divisé par deux mille cinq cents, quatre pour cent. C’est un maximum : le vrai risque est souvent beaucoup plus petit. Mais on est sûr de ne pas le dépasser.' },
    { t: 'Pour une moyenne', texte: '$M_n$ est la moyenne d’un échantillon de taille $n$ :\n\n$P(|M_n - \\mu| \\geq a) \\leq \\frac{V}{na^2}$\n\nC’est l’**inégalité de concentration**.',
      dit: 'Appliquons cela à une moyenne. Sa variance est divisée par n. Donc le risque aussi. Plus l’échantillon est grand, plus les moyennes se concentrent autour de la vraie valeur.' },
    { t: 'La loi des grands nombres', texte: 'Quand $n$ tend vers $+\\infty$, $\\frac{V}{na^2}$ tend vers 0. Donc, pour tout $a > 0$ :\n\n$P(|M_n - \\mu| \\geq a)$ tend vers **0**.', schema: repere({ x: [0, 400], y: [0, 1], px: 100, py: .25, courbes: [[() => .5, 'rouge']], nx: 'n', dedans: (X, Y) => fr.slice(3).map(([i, f], k) => L(X(fr[k + 2][0]), Y(fr[k + 2][1]), X(i), Y(f), 'bleu')).join(''), h: 240 }, 'La fréquence de pile, très agitée au début, se rapproche de 0,5'),
      dit: 'Lance une pièce des centaines de fois, et suis la fréquence de pile. Au début, elle saute dans tous les sens. Puis elle se calme, autour de un demi. C’est la loi des grands nombres. Le hasard devient prévisible, en grande quantité.' },
    { t: 'Choisir la taille', texte: 'Combien de lancers pour que la fréquence de « pile » soit à moins de 0,05 de 0,5, avec un risque d’**au plus** 5 % ?\n\n$V = 0,25$ : on veut $\\frac{0,25}{n \\times 0,05^2} \\leq 0,05$\n\n$\\frac{100}{n} \\leq 0,05$, donc $n \\geq 2000$.',
      dit: 'Question de sondeur : combien de personnes interroger ? On fixe la précision, le risque accepté, et on résout. Ici, deux mille lancers suffisent à coup sûr. Une fois encore, c’est un majorant prudent : en pratique, moins suffirait.' },
  ],
  retenir: ['$P(|X - \\mu| \\geq a) \\leq \\frac{V}{a^2}$', 'Moyenne d’un échantillon : $\\leq \\frac{V}{na^2}$.', '**Loi des grands nombres** : la moyenne se rapproche de l’espérance.'],
  exos: [
    h => { const [v, a] = h.un([[4, 10], [9, 30], [16, 20], [25, 50], [2, 5], [8, 20]]), m = h.entier(4, 9) * 10; return { type: 'saisie', q: `$X$ a pour espérance ${m} et pour variance ${v}. Majore $P(|X - ${m}| \\geq ${a})$ avec Bienaymé-Tchebychev (écriture décimale).`, bon: v / a / a, aide: '$\\frac{V}{a^2}$', explique: `$\\frac{${v}}{${a * a}} = ${String(v / a / a).replace('.', ',')}$.` }; },
    { type: 'choix', q: 'L’inégalité donne un majorant de 1,7. Que peut-on en conclure ?', choix: ['Rien d’utile', 'La probabilité vaut 1,7', 'La probabilité vaut 1', 'Il y a une erreur'], bon: 0, aide: 'Une probabilité est toujours inférieure ou égale à…', explique: 'Toute probabilité est inférieure à 1 : ce majorant n’apprend rien. Cela arrive quand $a$ est petit.' },
    { type: 'choix', q: 'L’événement $|X - 20| < 3$ signifie…', choix: ['$17 < X < 23$', '$X < 23$', '$X = 17$ ou $X = 23$', '$X < 17$ ou $X > 23$'], bon: 0, aide: 'La distance entre $X$ et 20 est inférieure à 3.', explique: 'C’est un intervalle centré en 20.' },
    { type: 'saisie', q: '$P(|X - 20| \\geq 3) \\leq 0,1$. Alors $P(17 < X < 23)$ est au moins égale à…', bon: .9, aide: 'L’événement contraire.', explique: '1 − 0,1 = 0,9.' },
    { type: 'choix', q: 'La pièce est tombée 6 fois de suite sur pile. La loi des grands nombres dit-elle que « face » devient plus probable ?', choix: ['Non, toujours 1 chance sur 2', 'Oui, pour compenser', 'Oui, un peu'], bon: 0, aide: 'Une pièce a-t-elle une mémoire ?', explique: 'Les lancers sont indépendants. La fréquence se rapproche de 0,5 par le **nombre**, pas par compensation.' },
    { type: 'saisie', q: '$X$ a pour variance 4. Quelle taille d’échantillon $n$ suffit pour que $\\frac{4}{n \\times 0,5^2} \\leq 0,1$ ?', bon: 160, aide: '$0,5^2 = 0,25$, et 4 ÷ 0,25 = 16.', explique: '$\\frac{16}{n} \\leq 0,1$, donc $n \\geq 160$.' },
    { type: 'choix', q: 'On multiplie la taille de l’échantillon par 10. Le majorant de l’inégalité de concentration est…', choix: ['divisé par 10', 'divisé par 100', 'multiplié par 10', 'inchangé'], bon: 0, aide: '$\\frac{V}{na^2}$', explique: '$n$ est au dénominateur.' },
    { type: 'choix', q: 'Quand on relance ce programme, de quel nombre la valeur affichée est-elle proche ?', schema: py('from random import randint\ns = 0\nfor i in range(100000):\n    s = s + randint(1, 6)\nprint(s / 100000)'), choix: ['3,5', '3', '6', '21'], bon: 0, aide: 'L’espérance d’un dé.', explique: 'C’est la moyenne de 100 000 lancers : loi des grands nombres.' },
  ],
};
