import { repere, n, poly } from '../../_outils.js';
const r = (c, pts = [], alt = 'Deux droites dans un repère') => repere({ x: [-3, 5], y: [-3, 5], courbes: c, points: pts }, alt);
export default {
  but: 'Étudier la position de deux droites et trouver leur intersection.',
  tuto: [
    { t: 'Parallèles ou sécantes', texte: 'Deux droites non verticales sont **parallèles** quand elles ont la **même pente**.\n\n$y = 2x + 1$ et $y = 2x - 3$ : parallèles.\n\n$y = 2x + 1$ et $y = -x + 4$ : sécantes.', schema: r([[x => 2 * x + 1, 'bleu'], [x => 2 * x - 3, 'bleu'], [x => 4 - x, 'rouge']], [], 'Deux droites bleues parallèles et une droite rouge qui les coupe'),
      dit: 'Deux droites, deux possibilités. Même pente : elles sont parallèles, ou même confondues. Pentes différentes : elles se coupent en un seul point. Il suffit donc de comparer deux nombres.' },
    { t: 'Le point commun', texte: 'Au point d’intersection, les deux $y$ sont **égaux**.\n\n$2x + 1 = -x + 4$\n\n$3x = 3$, donc $x = 1$\n\n$y = 2 \\times 1 + 1 = 3$\n\nLes droites se coupent en (1 ; 3).', schema: r([[x => 2 * x + 1, 'bleu'], [x => 4 - x, 'rouge']], [[1, 3, '(1 ; 3)', 34, 5]], 'Les deux droites se coupent au point 1, 3'),
      dit: 'Pour trouver le point commun, écris que les deux y sont égaux. Cela donne une équation du premier degré. X égale un. Puis je remplace dans l’une des deux équations : y égale trois. Et je vérifie dans l’autre !' },
    { t: 'Avec des équations cartésiennes', texte: '$2x + y - 7 = 0$ et $x - y - 2 = 0$\n\nOn isole $y$ dans chacune :\n\n$y = -2x + 7$ et $y = x - 2$\n\n$-2x + 7 = x - 2$ donne $x = 3$, puis $y = 1$.',
      dit: 'Si les équations sont sous forme cartésienne, transforme-les : isole y dans chacune. Tu retrouves la situation précédente. C’est ce que l’on appelle résoudre un système de deux équations à deux inconnues.' },
    { t: 'Ce que cela raconte', texte: 'Deux forfaits : $y = 5x + 20$ et $y = 9x$. L’intersection dit **quand les prix sont égaux**.\n\n$5x + 20 = 9x$ : $x = 5$ et $y = 45$.', schema: repere({ x: [0, 9], y: [0, 80], py: 20, courbes: [[x => 5 * x + 20, 'bleu'], [x => 9 * x, 'rouge']], points: [[5, 45]], nx: 'x', ny: '€', h: 240 }, 'Deux droites de prix qui se croisent pour x égal 5'),
      dit: 'Dans la vraie vie, ce point a un sens. Deux offres, deux droites. Là où elles se croisent, les prix sont égaux. Avant, l’une est meilleure, après, c’est l’autre. Les économistes parlent de seuil.' },
  ],
  retenir: ['Même pente : **parallèles**. Pentes différentes : **sécantes**.', 'Intersection : on écrit que les deux $y$ sont **égaux**.', 'Cartésienne : $\\vec{u}(-b ; a)$ colinéaires, ou on isole $y$.'],
  exos: [
    { type: 'choix', q: 'Quelle droite est parallèle à $y = -3x + 2$ ?', choix: ['$y = -3x - 7$', '$y = 3x + 2$', '$y = 2x - 3$', '$y = \\frac{1}{3}x$'], bon: 0, aide: 'Compare les pentes.', explique: 'Même pente, −3.' },
    h => { const a = h.entier(2, 5), b = h.entier(-3, 1), x = h.entier(-3, 4), p = h.entier(-5, 5); const q = (a - b) * x + p; return { type: 'saisie', q: `Les droites $y = ${poly([a, p])}$ et $y = ${poly([b, q])}$ se coupent. Quelle est l’**abscisse** du point commun ?`, bon: x, aide: `$${poly([a, p])} = ${poly([b, q])}$`, explique: `$${a - b}x = ${n((a - b) * x)}$, donc $x = ${n(x)}$.` }; },
    { type: 'saisie', q: 'Lis l’**ordonnée** du point d’intersection.', schema: r([[x => x + 1, 'bleu'], [x => -2 * x + 4, 'rouge']], [], 'La droite x + 1 et la droite moins 2x + 4'), bon: 2, aide: 'Repère le croisement, puis lis à gauche.', explique: 'Elles se coupent en (1 ; 2).' },
    { type: 'paires', q: 'Relie chaque couple de droites à sa position.', paires: [['$y = x$ et $y = x + 1$', 'parallèles'], ['$y = x$ et $y = 2x$', 'se coupent à l’origine'], ['$y = 2$ et $x = 3$', 'perpendiculaires'], ['$y = 2x$ et $2y = 4x$', 'confondues']], aide: 'Mets les équations sous forme réduite.', explique: '$2y = 4x$ donne $y = 2x$ : c’est la même droite.' },
    { type: 'choix', q: 'Les droites $6x - 2y + 1 = 0$ et $y = 3x - 4$ sont…', choix: ['parallèles', 'sécantes', 'confondues'], bon: 0, aide: 'Isole $y$ dans la première.', explique: '$y = 3x + 0,5$ : même pente, ordonnées à l’origine différentes.' },
    { type: 'saisie', q: 'Résous le système : $x + y = 10$ et $x - y = 4$. Que vaut $x$ ?', bon: 7, aide: 'Ajoute les deux équations.', explique: '$2x = 14$, donc $x = 7$ et $y = 3$.' },
    { type: 'saisie', q: 'Deux croissants et un café coûtent 4,20 €. Un croissant et un café coûtent 3 €. Combien coûte un **croissant** ?', unite: '€', bon: 1.2, aide: 'Soustrais les deux additions.', explique: '4,20 − 3 = 1,20 €, et le café coûte 1,80 €.' },
    { type: 'saisie', q: 'Pour quelle valeur de $m$ les droites $y = mx + 1$ et $y = 4x - 5$ n’ont-elles **aucun** point commun ?', bon: 4, aide: 'Elles doivent être parallèles.', explique: 'Il faut la même pente : $m = 4$.' },
  ],
};
