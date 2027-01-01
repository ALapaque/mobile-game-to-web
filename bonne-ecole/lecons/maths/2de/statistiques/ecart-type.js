import { tableau } from '../../../../js/schemas.js';
import { fig, L, P, T, n } from '../../_outils.js';
/** Une boîte à moustaches : [nom, min, Q1, méd, Q3, max], sur un axe de a à b. */
const boites = (l, a, b, pas, alt) => { const X = v => 46 + (v - a) / (b - a) * 280, H = l.length * 46 + 10; return fig(340, H + 34, [L(40, H, 334, H), ...[...Array((b - a) / pas + 1)].map((_, i) => [L(X(a + i * pas), H - 4, X(a + i * pas), H + 4), T(X(a + i * pas), H + 24, n(a + i * pas))]), l.map(([t, m, q, d, r, M], i) => { const y = i * 46 + 26; return [T(6, y + 5, t, 'bleu', 'start'), L(X(m), y, X(q), y), L(X(r), y, X(M), y), L(X(m), y - 7, X(m), y + 7), L(X(M), y - 7, X(M), y + 7), P([[X(q), y - 14], [X(r), y - 14], [X(r), y + 14], [X(q), y + 14]], i ? 'jaune' : 'teinte'), L(X(d), y - 14, X(d), y + 14, 'rouge')]; })], alt); };
export default {
  but: 'Mesurer la dispersion : écart type et quartiles.',
  tuto: [
    { t: 'Deux couples', texte: 'Pour résumer une série, on donne une **position** et une **dispersion** :\n\n- la **moyenne** et l’**écart type** ;\n- la **médiane** et l’**écart interquartile**.',
      dit: 'Un seul nombre ne suffit pas pour résumer une série. Il faut dire où elle se situe, et si elle est étalée. Deux couples marchent ensemble : moyenne et écart type, médiane et écart interquartile.' },
    { t: 'L’écart type', texte: 'Il mesure l’éloignement typique des valeurs **par rapport à la moyenne**. On le note $s$.\n\nPetit : valeurs regroupées. Grand : valeurs étalées.\n\nSérie 9 ; 10 ; 11 : $s \\approx 0,8$. Série 0 ; 10 ; 20 : $s \\approx 8,2$.',
      dit: 'L’écart type dit à quel point les valeurs s’éloignent de la moyenne. Neuf, dix, onze : tout est serré, l’écart type est petit. Zéro, dix, vingt : même moyenne, mais dix fois plus étalé. La calculatrice le donne directement.' },
    { t: 'Son calcul', texte: 'Série 2 ; 4 ; 6 ; 8, moyenne 5.\n\n1. Écarts à la moyenne : −3 ; −1 ; 1 ; 3.\n2. Au carré : 9 ; 1 ; 1 ; 9.\n3. Leur moyenne : $\\frac{20}{4} = 5$.\n4. Racine carrée : $s = \\sqrt{5} \\approx 2,2$.',
      dit: 'Comment la machine fait-elle ? Elle calcule les écarts à la moyenne, et les met au carré pour qu’ils ne s’annulent pas. Elle en fait la moyenne. Puis elle prend la racine carrée. Quatre étapes, à faire une fois dans sa vie !' },
    { t: 'Les quartiles', texte: '- $Q_1$ : au moins **25 %** des valeurs sont inférieures ou égales à $Q_1$.\n- $Q_3$ : au moins **75 %**.\n\nL’écart interquartile $Q_3 - Q_1$ contient environ la **moitié centrale**.', schema: boites([['A', 4, 8, 11, 14, 18], ['B', 2, 10, 11, 12, 20]], 0, 20, 5, 'Deux boîtes à moustaches de même médiane 11. La série B est plus resserrée au centre'),
      dit: 'Les quartiles coupent la série rangée en quatre. Entre le premier et le troisième, il y a la moitié centrale. Sur une boîte à moustaches, c’est la boîte ! Ici les deux médianes sont égales, mais la boîte B est bien plus étroite.' },
    { t: 'Une valeur bizarre', texte: 'Une valeur extrême change beaucoup la moyenne et l’écart type, mais très peu la médiane et les quartiles.\n\nEt si on transforme toute la série : $y = ax + b$, la moyenne devient $a\\overline{x} + b$.',
      dit: 'Une erreur de frappe, un salaire énorme : la moyenne s’envole, la médiane ne bouge presque pas. Et si le professeur ajoute deux points à tout le monde, la moyenne gagne deux points. S’il double toutes les notes, elle double. C’est la linéarité.' },
  ],
  retenir: ['**Écart type** : éloignement typique par rapport à la moyenne.', '$Q_1$ : 25 %, $Q_3$ : 75 %. Écart interquartile : $Q_3 - Q_1$.', 'Linéarité : si $y = ax + b$, la moyenne suit la même formule.'],
  exos: [
    { type: 'choix', q: 'Laquelle de ces séries a le plus **petit** écart type ?', choix: ['19 ; 20 ; 21', '10 ; 20 ; 30', '0 ; 20 ; 40', '15 ; 20 ; 25'], bon: 0, aide: 'Toutes ont la même moyenne, 20.', explique: 'Ses valeurs sont les plus proches de 20.' },
    { type: 'saisie', q: 'Quel est l’écart interquartile de la série représentée ?', schema: boites([['', 3, 6, 10, 15, 19]], 0, 20, 5, 'Une boîte à moustaches : 3, 6, 10, 15 et 19'), bon: 9, aide: 'Les bords de la boîte sont à 6 et à 15.', explique: '15 − 6 = 9.' },
    { type: 'paires', q: 'Relie chaque élément de la boîte à moustaches à sa signification.', paires: [['trait dans la boîte', 'médiane'], ['bord gauche', '$Q_1$'], ['bord droit', '$Q_3$'], ['bouts des moustaches', 'minimum et maximum']], aide: 'La boîte contient la moitié centrale.', explique: 'Cinq nombres suffisent à la dessiner.' },
    h => { const m = h.entier(8, 13), a = h.entier(2, 4), b = h.entier(1, 5); return { type: 'saisie', q: `La moyenne d’une série est ${m}. On multiplie toutes les valeurs par ${a}, puis on ajoute ${b}. Quelle est la nouvelle moyenne ?`, bon: a * m + b, aide: 'La moyenne suit la même transformation.', explique: `${a} × ${m} + ${b} = ${a * m + b}.` }; },
    { type: 'saisie', q: 'Calcule l’**écart type** de la série 1 ; 1 ; 5 ; 5.', bon: 2, aide: 'La moyenne est 3. Quels sont les écarts ?', explique: 'Tous les écarts valent 2 en distance. Carrés : 4. Moyenne : 4. Racine : 2.' },
    { type: 'choix', q: 'On ajoute 3 à toutes les valeurs d’une série. Que devient l’écart type ?', choix: ['Il ne change pas', 'Il augmente de 3', 'Il est multiplié par 3'], bon: 0, aide: 'Les écarts à la moyenne changent-ils ?', explique: 'La moyenne augmente aussi de 3 : les écarts restent les mêmes.' },
    { type: 'choix', q: 'Une machine remplit des paquets de 500 g. Machine A : moyenne 500, écart type 2. Machine B : moyenne 500, écart type 15. Laquelle choisir ?', choix: ['A, plus régulière', 'B, plus puissante', 'Peu importe'], bon: 0, aide: 'Que veut dire un petit écart type ?', explique: 'Les paquets de A sont presque tous très proches de 500 g.' },
    { type: 'saisie', q: 'Une série a 40 valeurs rangées. À quel **rang** se trouve $Q_1$ ?', bon: 10, aide: '25 % de 40.', explique: '40 ÷ 4 = 10 : c’est la 10e valeur.' },
    { type: 'saisie', q: '5 valeurs ont pour moyenne 12. On en ajoute une sixième, égale à 18. Quelle est la nouvelle moyenne ?', bon: 13, aide: 'Calcule la somme des cinq premières.', explique: '(5 × 12 + 18) ÷ 6 = 78 ÷ 6 = 13.' },
  ],
};
