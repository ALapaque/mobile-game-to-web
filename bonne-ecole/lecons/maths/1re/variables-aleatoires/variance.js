import { tableau } from '../../../../js/schemas.js';
import { n, py } from '../../_outils.js';
const loi = (v, p) => tableau([['$X$', ...v.map(n)], ['Probabilité', ...p]]);
export default {
  but: 'Calculer une variance et un écart type, simuler.',
  tuto: [
    { t: 'Même moyenne, autre risque', texte: 'Jeu A : gagner ou perdre 1 €. Jeu B : gagner ou perdre 1 000 €. Une chance sur deux à chaque fois.\n\nDans les deux cas, $E(X) = 0$. Pourtant, le **risque** est bien différent !',
      dit: 'Deux jeux, même espérance : zéro. Mais jouerais-tu au deuxième aussi tranquillement ? L’espérance ne dit rien du risque. Il faut un autre nombre, qui mesure à quel point les résultats s’éloignent de la moyenne.' },
    { t: 'La variance', texte: 'C’est la moyenne des **carrés des écarts** à l’espérance $m$ :\n\n$p_1(x_1 - m)^2 + p_2(x_2 - m)^2 + \\ldots$\n\nOn la note $V(X)$.\n\nL’**écart type** est $\\sigma(X) = \\sqrt{V(X)}$.',
      dit: 'Pour chaque valeur, l’écart avec l’espérance, au carré, multiplié par sa probabilité. On ajoute tout : c’est la variance. Puis on prend la racine : l’écart type. Il a l’avantage d’être dans la même unité que X.' },
    { t: 'La formule pratique', texte: 'La formule de **König-Huygens** :\n\n$V(X) = E(X^2) - E(X)^2$\n\n« La moyenne des carrés, moins le carré de la moyenne. »',
      dit: 'En pratique, utilise cette formule, bien plus rapide. Calcule la moyenne des carrés, puis enlève le carré de la moyenne. Retiens cette phrase dans le bon ordre. Et si tu trouves un nombre négatif, tu t’es trompé : une variance est toujours positive.' },
    { t: 'Un exemple', texte: '$E(X) = 0 \\times 0,2 + 1 \\times 0,6 + 2 \\times 0,2 = 1$\n\n$E(X^2) = 1 \\times 0,6 + 4 \\times 0,2 = 1,4$\n\n$V(X) = 1,4 - 1^2 = 0,4$\n\n$\\sigma(X) \\approx 0,63$', schema: loi([0, 1, 2], ['0,2', '0,6', '0,2']),
      dit: 'Suis le calcul. Espérance : un. Moyenne des carrés : zéro virgule six, plus quatre fois zéro virgule deux, soit un virgule quatre. Je retire un au carré. Variance : zéro virgule quatre. Les valeurs restent près de un.' },
    { t: 'Simuler un échantillon', texte: 'Sur $n$ essais, la **moyenne observée** est proche de $E(X)$. L’écart dépasse rarement $\\frac{2\\sigma}{\\sqrt{n}}$.', schema: py('from random import randint\n\ndef moyenne(n):\n    s = 0\n    for k in range(n):\n        s = s + randint(1, 6)\n    return s / n'),
      dit: 'Que se passe-t-il quand on répète ? La moyenne observée se rapproche de l’espérance. Et l’écart diminue comme un sur racine de n. Pour être dix fois plus précis, il faut cent fois plus d’essais. Les sondeurs le savent bien !' },
  ],
  retenir: ['$V(X) = E(X^2) - E(X)^2$', '$\\sigma(X) = \\sqrt{V(X)}$', 'Grand écart type : valeurs **dispersées**, plus de risque.'],
  exos: [
    h => { const s = h.entier(2, 12); return { type: 'saisie', q: `$V(X) = ${s * s}$. Combien vaut l’écart type ?`, bon: s, aide: 'La racine carrée.', explique: `$\\sqrt{${s * s}} = ${s}$.` }; },
    h => { const m = h.signe() * h.entier(1, 6), v = h.entier(1, 20); return { type: 'saisie', q: `$E(X) = ${m}$ et $E(X^2) = ${m * m + v}$. Calcule $V(X)$.`, bon: v, aide: 'La moyenne des carrés, moins le carré de la moyenne.', explique: `$${m * m + v} - ${m < 0 ? `(${m})` : m}^2 = ${v}$.` }; },
    { type: 'choix', q: 'Deux placements ont la même espérance de gain. Lequel est le **moins** risqué ?', choix: ['Celui dont l’écart type est le plus petit', 'Celui dont l’écart type est le plus grand', 'Ils ont le même risque'], bon: 0, aide: 'Que mesure l’écart type ?', explique: 'Petit écart type : le gain reste proche de l’espérance.' },
    { type: 'saisie', q: 'Calcule $E(X^2)$.', schema: loi([-1, 0, 3], ['0,5', '0,3', '0,2']), bon: 2.3, aide: '$(-1)^2 = 1$ et $3^2 = 9$.', explique: '1 × 0,5 + 0 + 9 × 0,2 = 2,3.' },
    { type: 'saisie', q: 'Calcule la **variance** de $X$.', schema: loi([0, 10], ['0,5', '0,5']), bon: 25, aide: '$E(X) = 5$ et $E(X^2) = 50$.', explique: '$50 - 25 = 25$, et l’écart type vaut 5.' },
    { type: 'choix', q: 'Que peut-on dire si $V(X) = 0$ ?', choix: ['$X$ prend toujours la même valeur', '$E(X) = 0$', '$X$ prend deux valeurs opposées', 'C’est impossible'], bon: 0, aide: 'Aucun écart à la moyenne.', explique: 'Tous les carrés des écarts sont nuls.' },
    { type: 'choix', q: 'Pour diviser par 2 l’écart entre la moyenne observée et l’espérance, il faut environ…', choix: ['4 fois plus d’essais', '2 fois plus d’essais', '2 fois moins d’essais', '16 fois plus d’essais'], bon: 0, aide: 'L’écart est de l’ordre de $\\frac{2\\sigma}{\\sqrt{n}}$.', explique: '$\\sqrt{4n} = 2\\sqrt{n}$.' },
    { type: 'choix', q: 'Que renvoie environ moyenne(10000) ?', schema: py('def moyenne(n):\n    s = 0\n    for k in range(n):\n        s = s + randint(1, 6)\n    return s / n'), choix: ['un nombre proche de 3,5', 'un nombre proche de 6', 'exactement 3,5', 'un nombre proche de 35 000'], bon: 0, aide: 'L’espérance d’un dé.', explique: '(1 + 2 + 3 + 4 + 5 + 6) ÷ 6 = 3,5.' },
  ],
};
