import { arbre, barres, binom, n } from '../../_outils.js';
const C = (a, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (a - k + i) / i; return Math.round(r); };
const loi = (N, p) => [...Array(N + 1)].map((_, k) => C(N, k) * p ** k * (1 - p) ** (N - k));
export default {
  but: 'Reconnaître une loi binomiale et calculer avec elle.',
  tuto: [
    { t: 'Succès ou échec', texte: '**Épreuve de Bernoulli** : deux issues, **succès** (probabilité $p$) ou **échec** (probabilité $1 - p$).\n\n**Schéma de Bernoulli** : $n$ épreuves **identiques** et **indépendantes**.', schema: arbre([['p', 'S', [['p', 'S'], ['1 − p', 'E']]], ['1 − p', 'E', [['p', 'S'], ['1 − p', 'E']]]], 'Un arbre à deux étages, succès ou échec à chaque étape'),
      dit: 'Pile ou face, réussi ou raté, défectueux ou non. Deux issues : c’est une épreuve de Bernoulli. Répète-la plusieurs fois, dans les mêmes conditions, sans que les résultats s’influencent : c’est un schéma de Bernoulli.' },
    { t: 'La loi binomiale', texte: '$X$ compte le **nombre de succès**. Elle suit la loi $B(n ; p)$ :\n\n$P(X = k) = ' + binom('n', 'k') + 'p^k(1 - p)^{n-k}$\n\n« $k$ parmi $n$ » : le nombre de **chemins** de l’arbre qui ont $k$ succès.',
      dit: 'Pourquoi cette formule ? Un chemin avec k succès a pour probabilité p puissance k, fois un moins p puissance le reste. Et il y a k parmi n chemins de ce type : il faut choisir la place des succès. On multiplie.' },
    { t: 'Un exemple', texte: 'On lance 4 fois un dé. Probabilité d’avoir exactement 2 fois un « 6 » ?\n\n$n = 4$, $p = \\frac{1}{6}$, $k = 2$ :\n\n$6 \\times (\\frac{1}{6})^2 \\times (\\frac{5}{6})^2 = \\frac{150}{1296} \\approx 0,116$',
      dit: 'Quatre lancers indépendants, succès : obtenir un six. Deux parmi quatre, six chemins. Un sixième au carré, pour les deux succès. Cinq sixièmes au carré, pour les deux échecs. Environ douze pour cent.' },
    { t: 'Moyenne et dispersion', texte: 'Pour $X$ de loi $B(n ; p)$ :\n\n- **espérance** : $E(X) = np$\n- **variance** : $V(X) = np(1 - p)$\n- **écart type** : $\\sqrt{np(1 - p)}$', schema: barres([...Array(11)].map((_, k) => [String(k), Math.round(loi(10, .5)[k] * 1000) / 10]), 10, 'Les probabilités, en pourcentage, pour n = 10 et p = 0,5 : une cloche centrée sur 5', { max: 30, titre: 'en %' }),
      dit: 'Sur dix lancers de pièce, tu attends cinq piles : dix fois un demi. C’est l’espérance, la valeur centrale. Le diagramme a une forme de cloche, autour de cette valeur. L’écart type mesure sa largeur.' },
    { t: 'Au moins, au plus', texte: '« **Au moins un** » : on passe par le contraire.\n\n$P(X \\geq 1) = 1 - P(X = 0)$\n\n$= 1 - (1 - p)^n$\n\n« Au plus 3 » : $P(X \\leq 3)$, que la calculatrice donne directement.\n\n« Au moins 4 » : $1 - P(X \\leq 3)$.',
      dit: 'Traduis bien les mots. Au moins un : tout sauf zéro, donc un moins la probabilité de zéro. Au plus trois : trois ou moins. Au moins quatre : le contraire d’au plus trois. Une seule erreur de un, et tout est faux.' },
  ],
  retenir: ['$n$ épreuves **identiques et indépendantes**, $X$ compte les succès : $B(n ; p)$.', '$P(X = k) = ' + binom('n', 'k') + 'p^k(1 - p)^{n-k}$', '$E(X) = np$ et $V(X) = np(1 - p)$.'],
  exos: [
    { type: 'choix', q: 'Laquelle de ces situations **suit** une loi binomiale ?', choix: ['Le nombre de « 6 » en 10 lancers de dé', 'Le nombre de lancers avant le premier « 6 »', 'La somme de 2 dés', 'Le nombre de rouges quand on tire 3 boules **sans remise** parmi 5'], bon: 0, aide: 'Un nombre fixe d’épreuves identiques et indépendantes.', explique: 'Sans remise, les tirages ne sont pas indépendants.' },
    h => { const [N, p] = h.un([[20, .3], [50, .1], [40, .25], [10, .6], [200, .05], [30, .2]]); return { type: 'saisie', q: `$X$ suit la loi $B(${N} ; ${n(p)})$. Calcule $E(X)$.`, bon: Math.round(N * p * 100) / 100, aide: '$np$', explique: `${N} × ${n(p)} = ${n(Math.round(N * p * 100) / 100)}.` }; },
    { type: 'saisie', q: 'On lance 3 fois une pièce équilibrée. Quelle est la probabilité d’avoir exactement 1 « pile » ?', bon: '3/8', aide: '3 chemins, chacun de probabilité $\\frac{1}{8}$.', explique: '$3 \\times \\frac{1}{2} \\times \\frac{1}{4} = \\frac{3}{8}$.' },
    { type: 'paires', q: 'Relie chaque phrase à son écriture.', paires: [['au moins 1 succès', '$1 - P(X = 0)$'], ['au plus 3 succès', '$P(X \\leq 3)$'], ['au moins 4 succès', '$1 - P(X \\leq 3)$'], ['plus de 4 succès', '$1 - P(X \\leq 4)$']], aide: 'Pense au contraire.', explique: '« Plus de 4 » commence à 5.' },
    { type: 'saisie', q: '$X$ suit la loi $B(100 ; 0,2)$. Calcule l’**écart type** de $X$.', bon: 4, aide: '$\\sqrt{np(1 - p)}$', explique: '$\\sqrt{100 \\times 0,2 \\times 0,8} = \\sqrt{16}$.' },
    { type: 'choix', q: 'Un tireur à l’arc touche la cible avec la probabilité 0,7. Il tire 5 flèches. La probabilité qu’il touche **au moins une fois** est…', choix: ['$1 - 0,3^5$', '$0,7^5$', '$1 - 0,7^5$', '$5 \\times 0,7$'], bon: 0, aide: 'Le contraire : 5 échecs.', explique: '$1 - 0,00243 \\approx 0,998$.' },
    { type: 'saisie', q: '$X$ suit la loi $B(5 ; 0,1)$. Combien de **chemins** de l’arbre ont exactement 2 succès ?', bon: 10, aide: '« 2 parmi 5 ».', explique: '$\\frac{5 \\times 4}{2} = 10$.' },
    { type: 'choix', q: 'Un QCM de 4 questions, 3 réponses au choix. On répond au hasard. La probabilité d’avoir exactement 1 bonne réponse est…', choix: ['$4 \\times \\frac{1}{3} \\times (\\frac{2}{3})^3$', '$\\frac{1}{3} \\times (\\frac{2}{3})^3$', '$4 \\times (\\frac{1}{3})^3 \\times \\frac{2}{3}$', '$\\frac{1}{4}$'], bon: 0, aide: '1 succès, 3 échecs, 4 places possibles.', explique: '$\\frac{32}{81} \\approx 0,395$.' },
    { type: 'saisie', q: 'Un appareil a une probabilité 0,5 de capter un signal à chaque essai. Combien d’essais faut-il, au minimum, pour que la probabilité de capter **au moins une fois** dépasse 0,99 ?', bon: 7, aide: '$1 - 0,5^n > 0,99$', explique: '$0,5^6 \\approx 0,0156$ et $0,5^7 \\approx 0,0078 < 0,01$.' },
  ],
};
