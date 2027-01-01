import { figure, film } from '../../../../js/geo.js';
const O = [4, 3], r = (x, y) => [4 + x, 3 + y], ax = { O, I: r(1, 0), J: r(0, 1) }, axes = ['pale:(OI)', 'pale:(OJ)'];
const fig = (pts, tr, alt) => figure({ H: 8, grille: 1, points: { ...ax, ...pts }, traits: [...axes, ...tr] }, alt);
const exo = (q, A, B, aide, explique) => ({ type: 'construire', q, H: 8, grille: 1, points: ax, donne: axes, cache: { A, B }, etapes: ['(AB)'], aide, explique });
export default {
  but: 'Tracer une droite à partir de son équation, et lire l’équation d’une droite tracée.',
  tuto: [
    { t: 'Deux points suffisent', texte: 'Une équation de droite est un **test** : un point est sur la droite si ses coordonnées la vérifient.\n\nPour $y = 2x - 1$ : si $x = 0$, $y = -1$. Si $x = 2$, $y = 3$.\n\nOn place ces deux points, et on trace.', schema: fig({ A: r(0, -1), B: r(2, 3) }, ['rouge:(AB)'], 'La droite passant par les points 0 ; moins 1 et 2 ; 3'),
      dit: 'Une droite, c’est deux points. Choisis un x facile, calcule y, et recommence. Prends deux points bien éloignés : ton tracé sera plus précis. Un troisième point sert à vérifier.' },
    { t: 'La méthode de l’escalier', texte: 'Dans $y = mx + p$ :\n\n- $p$ : la hauteur de départ, sur l’**axe vertical** ;\n- $m$ : la **pente**. Si j’avance de 1, je monte de $m$.', schema: film({ H: 8, grille: 1, points: { ...ax, A: r(0, 1), Z1: r(2, 1), B: r(2, 2) }, traits: axes }, [['y = ½ x + 1 : on part à la hauteur 1.', '.A'], ['Pente ½ : j’avance de 2, je monte de 1.', 'vert:[AZ1]', 'bleu:[Z1B]', '.B'], ['On trace.', 'rouge:(AB)']], 'Tracé de la droite de pente un demi'),
      dit: 'L’escalier est encore plus rapide. Place le départ sur l’axe vertical. Puis regarde la pente. Un demi, c’est une fraction : le bas te dit combien avancer, le haut combien monter. Avance de deux, monte d’un. Pente négative ? Tu descends.' },
    { t: 'Le vecteur directeur', texte: 'La droite $ax + by + c = 0$ a pour **vecteur directeur** $\\vec{u}(-b ; a)$.\n\nPour $x - 2y + 4 = 0$ : $\\vec{u}(2 ; 1)$.\n\nOn cherche un point, puis on suit $\\vec{u}$.',
      dit: 'Avec une équation cartésienne, tu lis directement la direction. Moins b, puis a : voilà le vecteur directeur. Il te reste à trouver un seul point, et à suivre la flèche.' },
    { t: 'Deux cas à part', texte: '$y = 3$ : droite **horizontale**, toujours à la hauteur 3.\n\n$x = 2$ : droite **verticale**. Elle n’a **pas de pente**.', schema: fig({ A: r(2, -1), B: r(2, 2), C: r(-2, 3), D: r(1, 3) }, ['rouge:(AB)', 'bleu:(CD)'], 'Une droite horizontale et une droite verticale'),
      dit: 'Deux droites piègent beaucoup de monde. Y égale trois : tous les points sont à la même hauteur, donc c’est horizontal. X égale deux : tous les points ont la même abscisse, donc c’est vertical. Et une droite verticale n’a pas de pente.' },
  ],
  retenir: ['$y = mx + p$ : départ en $(0 ; p)$, puis l’escalier de **pente** $m$.', '$ax + by + c = 0$ : vecteur directeur $\\vec{u}(-b ; a)$.', '$y = k$ : horizontale. $x = k$ : **verticale**, sans pente.'],
  exos: [
    exo('Trace la droite d’équation $y = x + 1$.', r(0, 1), r(2, 3), 'Départ à la hauteur 1, puis j’avance de 1, je monte de 1.', 'Elle passe par (0 ; 1) et (1 ; 2).'),
    { type: 'choix', q: 'Quelle est l’équation de la droite rouge ?', schema: fig({ A: r(0, 2), B: r(1, 0) }, ['rouge:(AB)'], 'Une droite qui descend de 2 quand on avance de 1'), choix: ['$y = -2x + 2$', '$y = 2x + 2$', '$y = -\\frac{1}{2}x + 2$', '$y = 2x - 2$'], bon: 0, aide: 'Où coupe-t-elle l’axe vertical ? Monte-t-elle ?', explique: 'Départ à 2, et elle descend de 2 à chaque pas : la pente vaut −2.' },
    exo('Trace la droite d’équation $y = -2x + 3$.', r(0, 3), r(2, -1), 'Pente négative : j’avance de 1, je descends de 2.', 'Elle passe par (0 ; 3) et (1 ; 1).'),
    { type: 'trous', q: 'Le point est-il sur la droite $2x - y + 1 = 0$ ?', texte: '(1 ; 3) : {oui|non}\n\n(2 ; 4) : {non|oui}\n\n(0 ; 1) : {oui|non}', aide: 'Remplace x et y, et regarde si cela fait 0.', explique: '2 − 3 + 1 = 0, 4 − 4 + 1 = 1 et 0 − 1 + 1 = 0.' },
    exo('Trace la droite d’équation $x = -2$.', r(-2, 0), r(-2, 3), 'Tous ses points ont l’abscisse −2.', 'C’est une droite verticale.'),
    exo('Trace la droite d’équation $x - 2y + 4 = 0$.', r(0, 2), r(2, 3), 'Pour x = 0, que vaut y ? Puis suis le vecteur directeur (2 ; 1).', 'Elle passe par (0 ; 2) et (2 ; 3).'),
    { type: 'choix', q: 'Quel vecteur dirige la droite $3x + 2y - 5 = 0$ ?', choix: ['$\\vec{u}(-2 ; 3)$', '$\\vec{u}(3 ; 2)$', '$\\vec{u}(2 ; 3)$', '$\\vec{u}(3 ; -5)$'], bon: 0, aide: '$(-b ; a)$', explique: 'a = 3 et b = 2 : le vecteur est (−2 ; 3).' },
    { type: 'construire', q: 'Trace la droite **parallèle** à (AB) qui passe par **C**, puis lis son équation.', H: 8, grille: 1, points: { ...ax, A: r(-2, 0), B: r(2, 2), C: r(0, -2) }, donne: [...axes, 'bleu:(AB)'], etapes: ['para(AB,C)'], aide: 'Même pente : j’avance de 2, je monte de 1.', explique: 'Pente ½ et départ à −2 : $y = \\frac{1}{2}x - 2$.' },
    { type: 'saisie', q: 'Une droite passe par A(1 ; 2) et B(4 ; 11). Quelle est sa **pente** ?', bon: 3, aide: 'Différence des y, divisée par la différence des x.', explique: '(11 − 2) ÷ (4 − 1) = 9 ÷ 3 = 3.' },
  ],
};
