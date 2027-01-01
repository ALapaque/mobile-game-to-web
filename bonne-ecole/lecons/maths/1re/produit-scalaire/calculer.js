import { fig, V, L, Q, droit, n, par } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
const A = [40, 140], B = [290, 140], K = [180, 40], H = [180, 140];
export default {
  but: 'Calculer un produit scalaire de trois façons.',
  tuto: [
    { t: 'Un nombre, pas un vecteur', texte: 'Le **produit scalaire** $\\vec{u} \\cdot \\vec{v}$ mesure à quel point deux vecteurs vont dans la même direction.\n\n- **positif** : angle aigu ;\n- **nul** : perpendiculaires ;\n- **négatif** : angle obtus.',
      dit: 'Tu pousses une voiture. Si tu pousses dans le sens de la marche, ta force est utile. De côté, elle ne sert à rien. Vers l’arrière, elle freine. Le produit scalaire mesure cela, avec un simple nombre. Zéro veut dire perpendiculaire.' },
    { t: 'Avec l’angle', texte: '$\\vec{u} \\cdot \\vec{v} = ‖\\vec{u}‖ \\times ‖\\vec{v}‖ \\times \\cos(\\vec{u}, \\vec{v})$\n\nNormes 4 et 5, angle de 60° :\n\n$4 \\times 5 \\times \\frac{1}{2} = 10$',
      dit: 'Première formule : le produit des longueurs, multiplié par le cosinus de l’angle. Quatre, cinq, et soixante degrés : vingt fois un demi, dix. À quatre-vingt-dix degrés, le cosinus est nul, donc le produit aussi.' },
    { t: 'Avec une projection', texte: 'H est le projeté orthogonal de C sur (AB) :\n\n$\\vec{AB} \\cdot \\vec{AC} = \\vec{AB} \\cdot \\vec{AH}$\n\nMême sens : $AB \\times AH$. Sens contraires : $-AB \\times AH$.', schema: fig(340, 175, [V(...A, ...B, 'bleu'), V(...A, ...K), L(...K, ...H, 'tirets'), droit(K, H, B), Q(...A, 'A', -14, 5), Q(...B, 'B', 14, 5), Q(...K, 'C', 0, -11), Q(...H, 'H', 0, 24)], 'Un triangle ABC et le pied H de la hauteur issue de C sur AB'),
      dit: 'Deuxième façon : l’ombre. Éclaire le vecteur A C par le dessus : son ombre sur la droite A B, c’est A H. Le produit scalaire vaut A B fois A H. Positif si l’ombre va dans le même sens, négatif sinon.' },
    { t: 'Avec les coordonnées', texte: 'En repère **orthonormé**, $\\vec{u}(x ; y)$ et $\\vec{v}(x\' ; y\')$ :\n\n$\\vec{u} \\cdot \\vec{v} = xx\' + yy\'$\n\n(3 ; −2) et (4 ; 5) : $12 - 10 = 2$.',
      dit: 'Troisième façon, la plus rapide : les coordonnées. X fois x prime, plus y fois y prime. Attention, ne confonds pas avec le déterminant : ici on multiplie les semblables, et on ajoute.' },
    { t: 'Ses règles', texte: '$\\vec{u} \\cdot \\vec{v} = \\vec{v} \\cdot \\vec{u}$\n\n$\\vec{u} \\cdot (\\vec{v} + \\vec{w}) = \\vec{u} \\cdot \\vec{v} + \\vec{u} \\cdot \\vec{w}$\n\n$\\vec{u} \\cdot \\vec{u} = ‖\\vec{u}‖^2$', schema: tableau([['Je connais', 'Je choisis'], ['un angle', 'le cosinus'], ['un angle droit', 'la projection'], ['un repère', 'les coordonnées']]),
      dit: 'On calcule comme avec des nombres : on peut échanger, développer, factoriser. Et un vecteur multiplié par lui-même donne le carré de sa longueur. À toi de choisir la méthode la plus simple, selon ce que l’on te donne.' },
  ],
  retenir: ['$\\vec{u} \\cdot \\vec{v} = ‖\\vec{u}‖ ‖\\vec{v}‖ \\cos(\\vec{u}, \\vec{v})$', '$\\vec{u} \\cdot \\vec{v} = xx\' + yy\'$ en repère orthonormé.', '$\\vec{u} \\cdot \\vec{v} = 0$ : vecteurs **orthogonaux**.'],
  exos: [
    h => { const [a, b, c, d] = [h.entier(1, 6), h.entier(-5, 5), h.entier(-5, 6), h.entier(-5, 5)]; return { type: 'saisie', q: `Calcule $\\vec{u} \\cdot \\vec{v}$ pour $\\vec{u}(${a} ; ${b})$ et $\\vec{v}(${c} ; ${d})$.`, bon: a * c + b * d, aide: '$xx\' + yy\'$', explique: `${a} × ${par(c)} + ${par(b)} × ${par(d)} = ${n(a * c + b * d)}.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(1, 5) * 2, [g, k] = h.un([[60, .5], [90, 0], [120, -.5], [0, 1]]); return { type: 'saisie', q: `$‖\\vec{u}‖ = ${a}$, $‖\\vec{v}‖ = ${b}$ et l’angle mesure ${g}°. Calcule $\\vec{u} \\cdot \\vec{v}$.`, bon: a * b * k, aide: 'Longueur × longueur × cosinus.', explique: `$\\cos ${g}° = ${n(k)}$, donc ${a} × ${b} × ${par(k)} = ${n(a * b * k)}.` }; },
    { type: 'paires', q: 'Relie le signe du produit scalaire à l’angle.', paires: [['positif', 'angle aigu'], ['nul', 'angle droit'], ['négatif', 'angle obtus']], aide: 'C’est le signe du cosinus.', explique: '$\\cos$ est positif avant 90°, négatif après.' },
    { type: 'saisie', q: 'AB = 7, AH = 4, et H est le projeté de C sur (AB). Calcule $\\vec{AB} \\cdot \\vec{AC}$.', schema: fig(340, 175, [V(...A, ...B, 'bleu'), V(...A, ...K), L(...K, ...H, 'tirets'), droit(K, H, B), Q(...A, 'A', -14, 5), Q(...B, 'B', 14, 5), Q(...K, 'C', 0, -11), Q(...H, 'H', 0, 24)], 'Le triangle ABC et le pied H de la hauteur'), bon: 28, aide: 'H est du même côté que B.', explique: 'Même sens : 7 × 4 = 28.' },
    { type: 'choix', q: 'Que vaut $\\vec{u} \\cdot \\vec{u}$, si $‖\\vec{u}‖ = 5$ ?', choix: ['25', '5', '10', '0'], bon: 0, aide: 'L’angle est nul.', explique: '$5 \\times 5 \\times \\cos 0 = 25$.' },
    { type: 'saisie', q: '$\\vec{u}(3 ; m)$ et $\\vec{v}(4 ; -6)$ sont orthogonaux. Que vaut $m$ ?', bon: 2, aide: '$12 - 6m = 0$', explique: '$6m = 12$, donc $m = 2$.' },
    { type: 'choix', q: 'ABCD est un carré de côté 3. Que vaut $\\vec{AB} \\cdot \\vec{AC}$ ?', choix: ['9', '0', '$9\\sqrt{2}$', '18'], bon: 0, aide: 'Projette C sur (AB).', explique: 'C se projette en B : $AB \\times AB = 9$.' },
    { type: 'choix', q: 'ABCD est un carré de côté 3. Que vaut $\\vec{AB} \\cdot \\vec{CD}$ ?', choix: ['−9', '9', '0', '$3\\sqrt{2}$'], bon: 0, aide: 'De C vers D : dans quel sens ?', explique: 'Même direction, sens contraires : $-3 \\times 3$.' },
    { type: 'saisie', q: '$\\vec{u} \\cdot \\vec{v} = 4$ et $\\vec{u} \\cdot \\vec{w} = -1$. Calcule $\\vec{u} \\cdot (2\\vec{v} + 3\\vec{w})$.', bon: 5, aide: 'Développe.', explique: '$2 \\times 4 + 3 \\times (-1) = 5$.' },
  ],
};
