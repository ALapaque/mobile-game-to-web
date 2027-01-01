import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Calculer avec des exposants positifs ou négatifs.',
  tuto: [
    { t: 'Descendre l’escalier', texte: 'À chaque marche, on divise par 2. On ne s’arrête pas à zéro !', schema: tableau([['Puissance', 'Valeur'], ['$2^3$', '8'], ['$2^2$', '4'], ['$2^1$', '2'], ['$2^0$', '1'], ['$2^{-1}$', '$\\frac{1}{2}$'], ['$2^{-2}$', '$\\frac{1}{4}$']]),
      dit: 'Descends l’escalier : huit, quatre, deux. On divise par deux à chaque marche. Donc ensuite, un, puis un demi, puis un quart. Voilà pourquoi deux puissance zéro vaut un, et pourquoi un exposant négatif donne une fraction.' },
    { t: 'L’exposant négatif', texte: 'Pour $a$ non nul :\n\n$a^{-n} = \\frac{1}{a^n}$\n\n$5^{-2} = \\frac{1}{5^2} = \\frac{1}{25} = 0,04$\n\nUn exposant négatif donne l’**inverse**, pas un nombre négatif.',
      dit: 'L’exposant négatif veut dire : prends l’inverse. Cinq puissance moins deux, c’est un sur vingt-cinq. Ce n’est pas un nombre négatif ! C’est juste un petit nombre positif.' },
    { t: 'Les règles de calcul', texte: 'Avec la **même base** :\n\n$a^m \\times a^n = a^{m+n}$\n\n$\\frac{a^m}{a^n} = a^{m-n}$\n\n$(a^m)^n = a^{m \\times n}$\n\nAu besoin, retrouve-les en écrivant les facteurs.',
      dit: 'Trois règles, toujours avec la même base. Produit : on ajoute les exposants. Quotient : on soustrait. Puissance de puissance : on multiplie. Si tu doutes, écris tous les facteurs et compte-les, ça marche à tous les coups.' },
    { t: 'Le signe', texte: '$(-3)^2 = (-3) \\times (-3) = 9$\n\n$-3^2 = -(3 \\times 3) = -9$\n\nSans parenthèses, l’exposant ne concerne que le 3.',
      dit: 'Regarde bien les parenthèses. Moins trois entre parenthèses, au carré : neuf. Sans les parenthèses, l’exposant ne touche que le trois, et on obtient moins neuf. Une paire de parenthèses change tout.' },
    { t: 'Écriture scientifique', texte: '$\\frac{6 \\times 10^5 \\times 4 \\times 10^{-3}}{3 \\times 10^4}$\n\nLes nombres : $\\frac{6 \\times 4}{3} = 8$\n\nLes puissances : $10^{5 - 3 - 4} = 10^{-2}$\n\nRésultat : $8 \\times 10^{-2}$',
      dit: 'Un gros calcul comme au brevet. Sépare en deux. Les nombres : six fois quatre, divisé par trois, huit. Les puissances de dix : cinq moins trois moins quatre, moins deux. Résultat : huit fois dix puissance moins deux.' },
  ],
  retenir: ['$a^0 = 1$ et $a^{-n} = \\frac{1}{a^n}$', '$a^m \\times a^n = a^{m+n}$ ; $\\frac{a^m}{a^n} = a^{m-n}$ ; $(a^m)^n = a^{mn}$', '$(-3)^2 = 9$, mais $-3^2 = -9$.'],
  exos: [
    { type: 'paires', q: 'Relie les nombres égaux.', paires: [['$2^{-1}$', '$\\frac{1}{2}$'], ['$3^{-2}$', '$\\frac{1}{9}$'], ['$7^0$', '1'], ['$2^{-3}$', '$\\frac{1}{8}$'], ['$9^1$', '9']], aide: 'Exposant négatif : l’inverse.', explique: '$a^{-n} = \\frac{1}{a^n}$.' },
    h => { const a = h.entier(2, 7), b = h.entier(2, 8), c = h.un([3, 5, 7]); return { type: 'saisie', q: `$${c}^{${a}} \\times ${c}^{${b}} = ${c}^?$ Quel est l’exposant ?`, bon: a + b, aide: 'Compte les facteurs.', explique: `${a} + ${b} = ${a + b}.` }; },
    h => { const a = h.entier(2, 5), b = h.entier(6, 9), c = h.un([2, 3, 5]); return { type: 'saisie', q: `$\\frac{${c}^{${a}}}{${c}^{${b}}} = ${c}^?$ Quel est l’exposant ?`, bon: a - b, aide: 'On soustrait, dans le bon ordre.', explique: `${a} − ${b} = ${n(a - b)}.` }; },
    h => { const [a, b] = h.un([[2, 2], [2, 3], [2, 4], [3, 2], [5, 2], [10, 3]]); return { type: 'saisie', q: `Écris $${a}^{-${b}}$ sous forme de fraction.`, bon: `1/${a ** b}`, aide: `$${a}^{-${b}} = \\frac{1}{${a}^${b}}$`, explique: `$${a}^${b} = ${n(a ** b)}$, donc $\\frac{1}{${n(a ** b)}}$.` }; },
    { type: 'choix', q: 'Combien vaut $-4^2$ ?', choix: ['−16', '16', '−8', '8'], bon: 0, aide: 'Y a-t-il des parenthèses ?', explique: 'L’exposant ne touche que le 4 : $-(4 \\times 4) = -16$.' },
    { type: 'choix', q: '$(2^3)^4$ est égal à…', choix: ['$2^{12}$', '$2^7$', '$8^{12}$', '$2^{81}$'], bon: 0, aide: '$2^3 \\times 2^3 \\times 2^3 \\times 2^3$', explique: '4 paquets de 3 facteurs : 12 facteurs.' },
    { type: 'choix', q: 'Calcule $\\frac{9 \\times 10^7 \\times 2 \\times 10^{-3}}{6 \\times 10^2}$.', choix: ['$3 \\times 10^2$', '$3 \\times 10^6$', '$3 \\times 10^{-2}$', '$12 \\times 10^2$'], bon: 0, aide: 'Les nombres d’un côté, les exposants de l’autre.', explique: '$18 \\div 6 = 3$ et $7 - 3 - 2 = 2$.' },
    { type: 'saisie', q: 'Une bactérie se divise en deux toutes les 20 minutes. Au départ, il y en a une. Combien y en a-t-il après **3 heures** ?', bon: 512, aide: 'Combien de fois 20 minutes dans 3 heures ?', explique: '9 divisions : $2^9 = 512$.' },
    { type: 'choix', q: 'La moitié de $2^{10}$ est…', choix: ['$2^9$', '$2^5$', '$1^{10}$', '$1^5$'], bon: 0, aide: 'Diviser par 2, c’est diviser par $2^1$.', explique: '$\\frac{2^{10}}{2^1} = 2^9$.' },
  ],
};
