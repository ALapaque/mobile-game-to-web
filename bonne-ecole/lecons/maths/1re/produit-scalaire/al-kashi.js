import { fig, P, T, C, Q, L, droit } from '../../_outils.js';
export default {
  but: 'Trouver une longueur ou un angle dans n’importe quel triangle.',
  tuto: [
    { t: 'Développer une norme', texte: '$‖\\vec{u} + \\vec{v}‖^2$ est égal à\n\n$‖\\vec{u}‖^2 + 2\\,\\vec{u} \\cdot \\vec{v} + ‖\\vec{v}‖^2$\n\nC’est comme $(a + b)^2$ ! Pour $\\vec{u} - \\vec{v}$, le double produit devient négatif.',
      dit: 'Le carré de la longueur d’une somme se développe comme une identité remarquable. Carré du premier, plus le double produit scalaire, plus carré du second. C’est le théorème de Pythagore, avec un terme de correction.' },
    { t: 'Le théorème d’Al-Kashi', texte: 'Dans un triangle ABC, avec $a = BC$, $b = AC$, $c = AB$ :\n\n$a^2 = b^2 + c^2 - 2bc\\cos\\widehat{A}$', schema: fig(330, 190, [P([[40, 160], [290, 160], [110, 35]]), T(26, 170, 'A'), T(304, 170, 'B'), T(108, 25, 'C'), T(165, 181, 'c', 'bleu'), T(212, 88, 'a', 'rouge'), T(60, 92, 'b', 'bleu')], 'Un triangle ABC avec les côtés a, b et c'),
      dit: 'Al-Kashi était un savant persan du quinzième siècle. Sa formule étend Pythagore à tous les triangles. A carré égale b carré plus c carré, moins deux b c cosinus de l’angle A. Le côté a est en face de l’angle A, toujours.' },
    { t: 'Trouver une longueur', texte: 'AB = 5, AC = 8, angle A = 60° :\n\n$BC^2 = 25 + 64 - 2 \\times 5 \\times 8 \\times \\frac{1}{2}$\n\n$BC^2 = 49$, donc $BC = 7$.',
      dit: 'Je connais deux côtés et l’angle entre eux. Vingt-cinq plus soixante-quatre, quatre-vingt-neuf. Moins quatre-vingts fois un demi, quarante. Quarante-neuf. Le troisième côté mesure sept. Sans aucun angle droit !' },
    { t: 'Trouver un angle', texte: 'Avec les trois côtés :\n\n$\\cos\\widehat{A} = \\frac{b^2 + c^2 - a^2}{2bc}$\n\nCôtés $a = 7$, $b = 3$, $c = 5$ :\n\n$\\frac{9 + 25 - 49}{30} = -\\frac{1}{2}$ : l’angle mesure **120°**.',
      dit: 'À l’envers : je connais les trois côtés, je cherche un angle. J’isole le cosinus. Ici, moins un demi : c’est un angle obtus, cent vingt degrés. C’est ainsi que le GPS et les géomètres calculent des angles.' },
    { t: 'Un cercle caché', texte: 'Les points M tels que $\\vec{MA} \\cdot \\vec{MB} = 0$ forment le **cercle de diamètre** [AB].\n\nAvec I milieu de [AB] : $\\vec{MA} \\cdot \\vec{MB} = MI^2 - IA^2$.', schema: fig(300, 190, [C(150, 95, 80), L(70, 95, 230, 95), P([[70, 95], [230, 95], [190, 25.7]]), droit([70, 95], [190, 25.7], [230, 95]), Q(70, 95, 'A', -14, 5), Q(230, 95, 'B', 14, 5), Q(190, 25.7, 'M', 12, -6), Q(150, 95, 'I', 0, 22)], 'Un cercle de diamètre AB et un point M du cercle : l’angle en M est droit'),
      dit: 'Où sont les points d’où l’on voit A et B sous un angle droit ? Sur le cercle de diamètre A B. Tu le savais depuis le collège. Le produit scalaire le prouve en deux lignes, en passant par le milieu.' },
  ],
  retenir: ['$a^2 = b^2 + c^2 - 2bc\\cos\\widehat{A}$', '$‖\\vec{u} + \\vec{v}‖^2$ se développe comme $(a + b)^2$.', '$\\vec{MA} \\cdot \\vec{MB} = 0$ : cercle de diamètre [AB].'],
  exos: [
    h => { const [b, c, a] = h.un([[5, 8, 7], [3, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19]]); return { type: 'saisie', q: `AB = ${b}, AC = ${c} et l’angle en A mesure 60°. Calcule BC.`, bon: a, aide: '$\\cos 60° = \\frac{1}{2}$', explique: `$BC^2 = ${b * b} + ${c * c} - ${b * c} = ${a * a}$.` }; },
    { type: 'choix', q: 'Dans un triangle, $a = BC$, $b = AC$ et $c = AB$. Quelle égalité est juste ?', choix: ['$a^2 = b^2 + c^2 - 2bc\\cos\\widehat{A}$', '$a^2 = b^2 + c^2 + 2bc\\cos\\widehat{A}$', '$a = b + c - 2\\cos\\widehat{A}$'], bon: 0, aide: 'Signe moins, et des carrés.', explique: 'Si l’angle est droit, le cosinus est nul, et on retrouve Pythagore.' },
    { type: 'saisie', q: '$‖\\vec{u}‖ = 3$, $‖\\vec{v}‖ = 4$ et $\\vec{u} \\cdot \\vec{v} = 12$. Calcule $‖\\vec{u} + \\vec{v}‖^2$.', bon: 49, aide: 'Identité remarquable.', explique: '9 + 24 + 16 = 49.' },
    { type: 'choix', q: 'Un triangle a pour côtés 4, 5 et 8. L’angle opposé au côté de longueur 8 est…', choix: ['obtus', 'droit', 'aigu'], bon: 0, aide: 'Compare $8^2$ et $4^2 + 5^2$.', explique: '64 > 41 : le cosinus est négatif.' },
    { type: 'saisie', q: 'Un triangle a pour côtés $a = 13$, $b = 7$ et $c = 8$. Combien mesure l’angle opposé au côté $a$ ?', unite: '°', bon: 120, aide: '$\\cos\\widehat{A} = \\frac{49 + 64 - 169}{112}$', explique: '$\\frac{-56}{112} = -\\frac{1}{2}$ : 120°.' },
    { type: 'choix', q: 'Un rectangle ABCD vérifie AB = 6 et AD = 2. Que vaut $\\vec{AC} \\cdot \\vec{BD}$ ?', choix: ['−32', '32', '0', '40'], bon: 0, aide: 'Prends un repère : A(0 ; 0), B(6 ; 0), C(6 ; 2), D(0 ; 2).', explique: '$\\vec{AC}(6 ; 2)$ et $\\vec{BD}(-6 ; 2)$ : −36 + 4 = −32.' },
    { type: 'choix', q: 'A et B sont distants de 10. M vérifie $\\vec{MA} \\cdot \\vec{MB} = 0$. À quelle distance est-il du milieu de [AB] ?', choix: ['5', '10', '0', 'on ne peut pas savoir'], bon: 0, aide: 'Cercle de diamètre [AB].', explique: 'Le rayon est la moitié du diamètre.' },
    { type: 'choix', q: 'ABCD est un parallélogramme, et $\\vec{AC} \\cdot \\vec{BD} = 0$. C’est donc…', choix: ['un losange', 'un rectangle', 'un trapèze quelconque'], bon: 0, aide: 'Que dit-on des diagonales ?', explique: 'Ses diagonales sont perpendiculaires.' },
  ],
};
