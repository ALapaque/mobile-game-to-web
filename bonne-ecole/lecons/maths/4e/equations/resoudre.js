import { enBarre, poly, n } from '../../_outils.js';
const eq = (a, b, c, d) => `$${poly([a, b])} = ${poly([c, d])}$`;
export default {
  but: 'Résoudre une équation avec des x des deux côtés.',
  tuto: [
    { t: 'La balance', texte: 'Une équation, c’est une balance en **équilibre**.\n\n$5x + 3 = 2x + 15$\n\nOn cherche la valeur de $x$ qui rend l’égalité vraie. On a le droit de tout faire, à condition de faire **la même chose des deux côtés**.', schema: enBarre([['', [[2, 'x'], [2, 'x'], [2, 'x'], [2, 'x'], [2, 'x'], [1.5, '3', 'jaune']]], ['', [[2, 'x'], [2, 'x'], [7.5, '15', 'jaune']]]], 'Deux barres de même longueur : cinq x et 3 en haut, deux x et 15 en bas'),
      dit: 'Une équation ressemble à une balance en équilibre. Ce que tu enlèves d’un côté, enlève-le de l’autre, et l’équilibre est gardé. Regarde les deux barres : elles ont la même longueur. Combien vaut x ?' },
    { t: 'Étape 1 : regrouper les x', texte: 'On enlève $2x$ des deux côtés.\n\n$5x + 3 - 2x = 2x + 15 - 2x$\n\n$3x + 3 = 15$\n\nIl n’y a plus de $x$ à droite.',
      dit: 'Première étape : je ne veux des x que d’un seul côté. J’enlève deux x à gauche et à droite. Il reste trois x plus trois, égal quinze.' },
    { t: 'Étape 2 : isoler', texte: 'On enlève 3 : $3x = 12$\n\nOn divise par 3 : $x = \\frac{12}{3} = 4$',
      dit: 'Deuxième étape : j’enlève trois des deux côtés. Trois x égale douze. Et si trois x valent douze, un x vaut quatre. J’ai divisé par trois.' },
    { t: 'Vérifier', texte: 'On remplace $x$ par 4 dans l’équation de départ.\n\nÀ gauche : $5 \\times 4 + 3 = 23$\n\nÀ droite : $2 \\times 4 + 15 = 23$\n\nC’est égal : la solution est **4**.',
      dit: 'Et maintenant, le meilleur moment : tu peux savoir tout seul si c’est juste. Remplace x par quatre. À gauche, vingt-trois. À droite, vingt-trois. Gagné ! Prends cette habitude, elle sauve des points.' },
    { t: 'Les deux pièges', texte: '- Si $-2x = 10$, alors $x = \\frac{10}{-2} = -5$ : on divise par **−2**, sans ajouter 2.\n- La solution peut être une fraction : $3x = 7$ donne $x = \\frac{7}{3}$. On la laisse ainsi.',
      dit: 'Deux pièges. Moins deux x, c’est moins deux multiplié par x. Pour s’en débarrasser, on divise par moins deux. Et si la réponse est sept tiers, pas de panique, c’est un nombre comme un autre. Ne l’arrondis pas.' },
  ],
  retenir: ['On fait **la même opération des deux côtés**.', 'D’abord regrouper les $x$, puis les nombres, puis **diviser**.', 'On **vérifie** en remplaçant dans l’équation de départ.'],
  exos: [
    h => { const a = h.entier(2, 9), x = h.entier(2, 9), b = h.entier(1, 12); return { type: 'saisie', q: `Résous $${a}x + ${b} = ${a * x + b}$. Combien vaut $x$ ?`, bon: x, aide: `Enlève d’abord ${b} des deux côtés.`, explique: `$${a}x = ${a * x}$, donc $x = ${x}$.` }; },
    { type: 'ordre', q: 'Remets dans l’ordre la résolution.', bon: ['$7x - 4 = 3x + 8$', '$4x - 4 = 8$', '$4x = 12$', '$x = 3$'], aide: 'D’abord les $x$ du même côté.', explique: 'On enlève $3x$, on ajoute 4, puis on divise par 4.' },
    h => { const c = h.entier(2, 4), k = h.entier(2, 5), x = h.entier(2, 9), b = h.entier(1, 9); return { type: 'saisie', q: `Résous ${eq(c + k, b, c, k * x + b)}. Combien vaut $x$ ?`, bon: x, aide: `Enlève $${c}x$ des deux côtés.`, explique: `$${k}x + ${b} = ${k * x + b}$, puis $${k}x = ${k * x}$, donc $x = ${x}$.` }; },
    { type: 'choix', q: '$-3x = 18$. Que fait-on ?', choix: ['On divise par −3', 'On ajoute 3', 'On divise par 3', 'On enlève −3'], bon: 0, aide: '$-3x$ veut dire $-3 \\times x$.', explique: '$x = \\frac{18}{-3} = -6$.' },
    { type: 'choix', q: 'Le nombre −2 est-il solution de $4x + 5 = x - 1$ ?', choix: ['Oui', 'Non'], bon: 0, fixe: 1, aide: 'Calcule les deux côtés pour $x = -2$.', explique: 'À gauche : −8 + 5 = −3. À droite : −2 − 1 = −3. C’est égal.' },
    h => { const a = h.entier(2, 6), x = -h.entier(2, 8), b = h.entier(1, 9); return { type: 'saisie', q: `Résous $${a}x + ${b} = ${a * x + b}$. Combien vaut $x$ ?`, bon: x, aide: 'La solution est négative.', explique: `$${a}x = ${a * x}$, donc $x = ${x}$.` }; },
    h => { const a = h.entier(2, 5), x = h.entier(-6, 6), b = h.entier(2, 9); return { type: 'saisie', q: `Résous $${b} - ${a}x = ${n(b - a * x).replace('−', '-')}$. Combien vaut $x$ ?`, bon: x, aide: `On arrive à $-${a}x = \\ldots$`, explique: `$-${a}x = ${-a * x}$, et on divise par −${a} : $x = ${x}$.` }; },
    { type: 'saisie', q: 'Résous $5x - 2 = 2x + 3$. Donne $x$ sous forme de fraction.', bon: '5/3', aide: '$3x = \\ldots$', explique: '$3x - 2 = 3$, puis $3x = 5$, donc $x = \\frac{5}{3}$.' },
    h => { const k = h.entier(2, 4), x = h.entier(5, 9), b = h.entier(1, 4); return { type: 'saisie', q: `Résous $${k}(x - ${b}) = ${k * (x - b)}$. Combien vaut $x$ ?`, bon: x, aide: 'Développe, ou divise d’abord les deux côtés.', explique: `En divisant par ${k} : $x - ${b} = ${x - b}$, donc $x = ${x}$.` }; },
  ],
};
