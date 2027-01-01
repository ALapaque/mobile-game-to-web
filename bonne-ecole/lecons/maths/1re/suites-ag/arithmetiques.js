import { repere, n, fig, T, L } from '../../_outils.js';
export default {
  but: 'Reconnaître une suite arithmétique et calculer une somme.',
  tuto: [
    { t: 'Toujours le même pas', texte: '$(u_n)$ est **arithmétique** si on ajoute toujours le même nombre $r$, la **raison** :\n\n$u_{n+1} = u_n + r$\n\n5 ; 8 ; 11 ; 14… a pour raison 3.',
      dit: 'Monter un escalier, marche après marche, toujours de la même hauteur : voilà une suite arithmétique. Le nombre que l’on ajoute s’appelle la raison. Il peut être négatif : on descend l’escalier.' },
    { t: 'Aller directement au rang n', texte: 'De $u_0$ à $u_n$, on ajoute $n$ fois $r$ :\n\n$u_n = u_0 + nr$\n\nDe $u_1$ à $u_n$, seulement $n - 1$ fois :\n\n$u_n = u_1 + (n - 1)r$', schema: repere({ x: [0, 6], y: [0, 20], py: 5, points: [0, 1, 2, 3, 4, 5].map(i => [i, 3 + 3 * i]), nx: 'n', ny: 'u', h: 220 }, 'Des points alignés'),
      dit: 'Pour aller au rang n, compte les pas. En partant du rang zéro, il y a n pas. En partant du rang un, un de moins. C’est comme les poteaux d’une clôture. Sur le graphique, les points sont alignés : la croissance est linéaire.' },
    { t: 'Prouver', texte: 'On calcule $u_{n+1} - u_n$. Si le résultat est **constant**, la suite est arithmétique.\n\n$u_n = 7 - 2n$ :\n\n$7 - 2(n + 1) - (7 - 2n) = -2$\n\nRaison −2.',
      dit: 'Pour prouver qu’une suite est arithmétique, calcule la différence entre un terme et le précédent. Si tu trouves un nombre qui ne dépend pas de n, c’est gagné, et ce nombre est la raison.' },
    { t: 'L’astuce du jeune Gauss', texte: 'Combien font $S = 1 + 2 + \\ldots + 100$ ?\n\nOn écrit la somme à l’endroit et à l’envers. Chaque colonne fait **101** :\n\n$2S = 100 \\times 101$', schema: fig(340, 92, [['1', '2', '3', '…', '100'], ['100', '99', '98', '…', '1'], ['101', '101', '101', '…', '101']].map((l, i) => l.map((t, j) => T(50 + j * 62, 24 + i * 28 + (i > 1 ? 6 : 0), t, i > 1 ? 'rouge' : 'bleu'))).concat(L(20, 62, 325, 62)), 'Deux lignes de nombres, 1 à 100 et 100 à 1, chaque colonne fait 101'),
      dit: 'On raconte que Gauss, enfant, trouva cette somme en quelques secondes. Écris-la dans les deux sens. Un plus cent, deux plus quatre-vingt-dix-neuf : toujours cent un ! Il y a cent colonnes. Et comme on a compté deux fois, on divise par deux : cinq mille cinquante.' },
    { t: 'Les formules', texte: '$1 + 2 + \\ldots + n = \\frac{n(n + 1)}{2}$\n\nPour toute suite arithmétique, la somme de termes qui se suivent vaut :\n\n**nombre de termes × moyenne du premier et du dernier**.',
      dit: 'Retiens la première formule : n fois n plus un, sur deux. Et la deuxième, encore plus pratique : le nombre de termes, multiplié par la moyenne du premier et du dernier. Le piège, c’est de bien compter les termes.' },
  ],
  retenir: ['$u_{n+1} = u_n + r$ et $u_n = u_0 + nr$.', '$1 + 2 + \\ldots + n = \\frac{n(n + 1)}{2}$', 'Somme : nombre de termes × $\\frac{\\text{premier} + \\text{dernier}}{2}$.'],
  exos: [
    h => { const u = h.entier(-5, 12), r = h.signe() * h.entier(2, 7), k = h.entier(8, 20); return { type: 'saisie', q: `$(u_n)$ est arithmétique, $u_0 = ${u}$, raison ${n(r)}. Calcule $u_{${k}}$.`, bon: u + k * r, aide: '$u_n = u_0 + nr$', explique: `$${u} + ${k} \\times ${r < 0 ? `(${r})` : r} = ${u + k * r}$.` }; },
    { type: 'choix', q: 'Laquelle est arithmétique ?', choix: ['$u_n = 4 - 5n$', '$u_n = n^2$', '$u_n = 2^n$', '$u_n = \\frac{1}{n + 1}$'], bon: 0, aide: 'L’écart doit être constant.', explique: '$u_{n+1} - u_n = -5$ : c’est la raison.' },
    h => { const r = h.entier(2, 8), a = h.entier(1, 9), i = h.entier(2, 5), k = h.entier(3, 8); return { type: 'saisie', q: `$(u_n)$ est arithmétique, $u_{${i}} = ${a + i * r}$ et $u_{${i + k}} = ${a + (i + k) * r}$. Quelle est sa raison ?`, bon: r, aide: `Combien de pas entre les rangs ${i} et ${i + k} ?`, explique: `${k} pas pour passer de ${a + i * r} à ${a + (i + k) * r} : ${k * r} ÷ ${k} = ${r}.` }; },
    h => { const k = h.un([10, 20, 30, 40, 50]); return { type: 'saisie', q: `Calcule $1 + 2 + 3 + \\ldots + ${k}$.`, bon: k * (k + 1) / 2, aide: '$\\frac{n(n + 1)}{2}$', explique: `$\\frac{${k} \\times ${k + 1}}{2} = ${n(k * (k + 1) / 2)}$.` }; },
    { type: 'saisie', q: 'Un théâtre a 20 rangs. Le premier a 15 places, et chaque rang en a 2 de plus que le précédent. Combien de places a le **dernier** rang ?', bon: 53, unite: 'places', aide: 'Du 1er au 20e, il y a 19 pas.', explique: '15 + 19 × 2 = 53.' },
    { type: 'saisie', q: 'Un théâtre a 20 rangs, de 15 places au premier à 53 places au dernier, en augmentant toujours de 2. Combien de places **en tout** ?', bon: 680, unite: 'places', aide: 'Nombre de rangs × moyenne.', explique: '20 × (15 + 53) ÷ 2 = 20 × 34 = 680.' },
    { type: 'choix', q: 'Combien y a-t-il de termes dans $u_3 + u_4 + \\ldots + u_{12}$ ?', choix: ['10', '9', '12', '15'], bon: 0, aide: 'Dernier moins premier, plus un.', explique: '12 − 3 + 1 = 10.' },
    { type: 'saisie', q: 'Calcule $3 + 7 + 11 + \\ldots + 39$.', bon: 210, aide: 'La raison est 4. Compte les termes.', explique: '(39 − 3) ÷ 4 = 9 pas, donc 10 termes. 10 × (3 + 39) ÷ 2 = 210.' },
    { type: 'saisie', q: '$(u_n)$ est arithmétique, $u_0 = 100$ et $r = -7$. Quel est le premier rang où $u_n$ est **négatif** ?', bon: 15, aide: '$100 - 7n < 0$', explique: '$n > 14,28…$ donc $n = 15$ : $u_{15} = -5$.' },
  ],
};
