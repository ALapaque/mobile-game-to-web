import { figure } from '../../../../js/geo.js';
// Pavé 4 × 3 × 3 : abscisse vers la droite, ordonnée fuyante, altitude vers le haut
const o = [1.6, 1], p3 = (x, y, z) => [o[0] + 1.25 * x + .75 * y, o[1] + .5 * y + 1.2 * z];
const pav = (x, y, z) => ({ A: p3(0, 0, 0), B: p3(x, 0, 0), C: p3(x, y, 0), D: p3(0, y, 0), E: p3(0, 0, z), F: p3(x, 0, z), G: p3(x, y, z), H: p3(0, y, z) });
const S = pav(4, 3, 3), vu = ['[AB]', '[BC]', '[EF]', '[FG]', '[GH]', '[HE]', '[AE]', '[BF]', '[CG]', 'pale:tirets:[AD]', 'pale:tirets:[DC]', 'pale:tirets:[DH]'];
const axes = (() => { const P = {}, T = []; let n = 40; const g = (q, d, k) => { const a = 'Z' + n++; P[a] = [p3(...q)[0] + d[0], p3(...q)[1] + d[1]]; T.push(`txt(${a},${k})`); }; for (let i = 1; i < 5; i++) g([i, 0, 0], [0, -.42], i); for (let i = 1; i < 4; i++) g([4, i, 0], i < 3 ? [.38, -.18] : [.3, .25], i); for (let i = 1; i < 4; i++) g([0, 0, i], [-.38, 0], i); return [P, T]; })();
const fig = (pts = {}, tr = [], alt = 'Un pavé droit gradué') => figure({ H: 7.2, points: { ...S, ...axes[0], ...pts }, traits: [...vu, ...axes[1], ...tr] }, alt);
const chemin = (x, y, z) => ({ pts: { Z1: p3(x, 0, 0), Z2: p3(x, y, 0), M: p3(x, y, z) }, tr: ['rouge:[AZ1]', 'bleu:[Z1Z2]', 'vert:[Z2M]'] });
const c1 = chemin(3, 2, 2);
export default {
  but: 'Repérer un point de l’espace avec trois nombres : abscisse, ordonnée, altitude.',
  tuto: [
    { t: 'Deux nombres ne suffisent plus', texte: 'Sur une feuille, deux coordonnées suffisent. Dans l’**espace**, il faut un **troisième** nombre : la **hauteur**.\n\nPense à un drone : tant vers la droite, tant vers le fond, tant vers le haut.',
      dit: 'Sur une carte, deux nombres suffisent pour trouver un trésor. Mais si le trésor est au troisième étage ? Il faut une information de plus : l’altitude. Un pilote de drone pense toujours avec trois nombres.' },
    { t: 'Les trois axes', texte: 'Ils partent d’un même sommet du pavé, l’**origine** A :\n\n- (AB) : l’**abscisse** ;\n- (AD) : l’**ordonnée** ;\n- (AE) : l’**altitude**.', schema: fig({}, ['rouge:[AB]', 'bleu:[AD]', 'vert:[AE]'], 'Un pavé droit et ses trois axes gradués'),
      dit: 'On choisit un sommet du pavé : ce sera l’origine. Trois arêtes en partent, et ce sont nos trois axes. En rouge, l’abscisse, vers la droite. En bleu, l’ordonnée, vers le fond. En vert, l’altitude, vers le haut.' },
    { t: 'Lire un point', texte: 'On suit le chemin : **3** vers la droite, **2** vers le fond, **2** vers le haut.\n\nOn écrit **M(3 ; 2 ; 2)**, toujours dans l’ordre abscisse, ordonnée, altitude.', schema: fig(c1.pts, c1.tr, 'Le chemin de A jusqu’au point M de coordonnées 3, 2, 2'),
      dit: 'Pour aller en M, pars de l’origine. Trois pas vers la droite, deux vers le fond, et deux vers le haut. On écrit les trois nombres entre parenthèses, toujours dans le même ordre. Si tu changes l’ordre, tu changes de point.' },
    { t: 'Les sommets', texte: 'Sur une face, une coordonnée **ne bouge pas**.\n\nAu sol, l’altitude vaut **0** : B(4 ; 0 ; 0), C(4 ; 3 ; 0).\n\nEn haut, elle vaut **3** : G(4 ; 3 ; 3).', schema: fig({}, ['poly(E,F,G,H,jaune)'], 'Le pavé avec sa face du dessus colorée'),
      dit: 'Regarde la face jaune, tout en haut. Tous ses points ont la même altitude : trois. Et au sol, l’altitude est toujours zéro. Repérer la coordonnée qui ne bouge pas, c’est le meilleur moyen de ne pas se tromper.' },
  ],
  retenir: ['Dans l’espace : **(abscisse ; ordonnée ; altitude)**, toujours dans cet ordre.', 'L’**origine** a pour coordonnées (0 ; 0 ; 0).', 'Sur une face parallèle au sol, l’**altitude** est la même partout.'],
  exos: [
    h => { const x = h.entier(1, 4), y = h.entier(1, 3), z = h.entier(1, 3), c = chemin(x, y, z), q = h.un([['abscisse', x], ['ordonnée', y], ['altitude', z]]); return { type: 'saisie', q: `Quelle est l’**${q[0]}** du point M ?`, schema: fig(c.pts, c.tr, 'Un chemin jusqu’au point M'), bon: q[1], aide: 'Rouge : abscisse. Bleu : ordonnée. Vert : altitude.', explique: `M(${x} ; ${y} ; ${z}).` }; },
    { type: 'touche', q: 'Touche le sommet de coordonnées **(4 ; 0 ; 3)**.', figure: { H: 7.2, points: { ...S, ...axes[0] }, traits: [...vu, ...axes[1]] }, cibles: ['.F', '.B', '.G', '.H', '.E'], bon: 0, aide: '4 vers la droite, 0 vers le fond, 3 vers le haut.', explique: 'F est au-dessus de B, sur la face avant.' },
    { type: 'trous', q: 'Le pavé mesure 4 sur 3 sur 3, et A est l’origine. Complète.', schema: fig(), texte: 'B : ({4|0|3} ; {0|4|3} ; 0)\n\nD : ({0|4|3} ; {3|0|4} ; 0)\n\nG : (4 ; {3|0|4} ; {3|0|4})', aide: 'Suis les arêtes depuis A.', explique: 'B(4 ; 0 ; 0), D(0 ; 3 ; 0) et G(4 ; 3 ; 3).' },
    { type: 'construire', q: 'Un pas vers la droite vaut 1 carreau, un pas vers le **fond** se dessine en diagonale, un pas vers le haut vaut 1 carreau. Depuis l’origine O, place **M(3 ; 2 ; 1)**.', H: 7, grille: 1, points: { O: [1, 1], I: [2, 1], J: [2, 2], K: [1, 2] }, donne: ['rouge:[OI]', 'bleu:[OJ]', 'vert:[OK]'], cache: { M: [6, 4] }, etapes: ['.M'], aide: '3 carreaux à droite, puis 2 diagonales, puis 1 vers le haut.', explique: 'On arrive en (4, 1), puis (6, 3), puis (6, 4) sur le quadrillage.' },
    { type: 'choix', q: 'Un drone est en (5 ; 2 ; 8). Il **descend** de 3 sans bouger autrement. Où est-il ?', choix: ['(5 ; 2 ; 5)', '(2 ; 2 ; 8)', '(5 ; −1 ; 8)', '(5 ; 2 ; 11)'], bon: 0, aide: 'Quelle coordonnée donne la hauteur ?', explique: 'Seule l’altitude change : 8 − 3 = 5.' },
    { type: 'choix', q: 'Quel point est sur la face **du dessus** du pavé de 4 sur 3 sur 3 ?', choix: ['(1 ; 2 ; 3)', '(3 ; 3 ; 0)', '(4 ; 1 ; 2)', '(0 ; 3 ; 1)'], bon: 0, aide: 'L’altitude doit valoir la hauteur du pavé.', explique: 'La face du dessus est à l’altitude 3.' },
    { type: 'saisie', q: 'Le pavé mesure 4 sur 3 sur 3. I est le **milieu** de l’arête [BF], avec B(4 ; 0 ; 0) et F(4 ; 0 ; 3). Quelle est l’altitude de I ?', bon: 1.5, aide: 'À mi-hauteur entre 0 et 3.', explique: 'I(4 ; 0 ; 1,5).' },
    { type: 'saisie', q: 'Une fourmi part de (0 ; 0 ; 0) et marche **le long des arêtes** du pavé de 4 sur 3 sur 3 jusqu’à G(4 ; 3 ; 3). Quelle est la longueur du plus court trajet ?', bon: 10, aide: 'Additionne les trois déplacements.', explique: '4 + 3 + 3 = 10.' },
  ],
};
