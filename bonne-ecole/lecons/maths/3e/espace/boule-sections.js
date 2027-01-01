import { tableau } from '../../../../js/schemas.js';
import { fig, O as E, L, C, Q, T, rond } from '../../_outils.js';
const boule = (r, alt) => rond('boule', { r: 75, tr: r }, alt || `Une boule de rayon ${r}`);
const coupe = (r, d, s) => fig(260, 190, [C(130, 95, 80, 'teinte'), E(130, 55, 69, 15, 'jaune'), L(130, 55, 130, 95, 'rouge'), L(130, 55, 199, 55, 'bleu'), L(130, 95, 199, 55, 'rouge'), Q(130, 95, 'O', -13, 10), Q(130, 55, 'H', -13, 2), Q(199, 55, 'M', 15, 0), T(122, 80, d, 'rouge', 'end'), T(174, 92, r, 'rouge', 'start'), T(165, 48, s, 'bleu')], 'Une sphère coupée par un plan : la section est un cercle');
export default {
  but: 'Calculer le volume d’une boule et décrire une section.',
  tuto: [
    { t: 'Sphère ou boule ?', texte: 'La **sphère** est la surface : tous les points à la distance $r$ du centre. C’est le ballon.\n\nLa **boule** est pleine : c’est la bille.', schema: boule('r'),
      dit: 'Ne confonds pas ! La sphère est vide, c’est juste la peau, comme un ballon de foot. La boule est pleine, comme une bille de verre. Une surface d’un côté, un volume de l’autre.' },
    { t: 'Le volume de la boule', texte: '$V = \\frac{4}{3} \\times \\pi \\times r^3$\n\nRayon 3 cm : $\\frac{4}{3} \\times \\pi \\times 27 = 36\\pi$, soit environ 113 cm³.',
      dit: 'Le volume d’une boule : quatre tiers de pi, fois le rayon au cube. Pour un rayon de trois : vingt-sept, fois quatre tiers, trente-six. Trente-six pi, environ cent treize centimètres cubes. Attention si on te donne le diamètre !' },
    { t: 'Couper une sphère', texte: 'Un plan coupe une sphère selon un **cercle**.\n\nLe triangle OHM est rectangle en H. Pythagore donne le rayon HM :\n\n$5^2 = 3^2 + HM^2$, donc $HM = 4$.', schema: coupe('5', '3', '?'),
      dit: 'Coupe une orange : la tranche est toujours ronde. Plus tu coupes près du centre, plus elle est grande. Son rayon se calcule avec Pythagore, dans le triangle formé par le centre, le centre de la tranche et le bord.' },
    { t: 'Couper les autres solides', texte: 'La forme de la tranche dépend de la façon de couper.', schema: tableau([['Solide', 'Coupe parallèle à…', 'Tranche'], ['pavé', 'une face', 'rectangle'], ['cylindre', 'la base', 'disque'], ['cylindre', 'l’axe', 'rectangle'], ['cône, pyramide', 'la base', 'base réduite']]),
      dit: 'Et les autres solides ? Coupe un saucisson bien droit : un disque. Coupe-le dans la longueur : un rectangle ! Pour un cône ou une pyramide, une coupe parallèle à la base donne la même forme, en plus petit.' },
    { t: 'Solides assemblés', texte: 'Un silo : un cylindre surmonté d’une demi-boule. On calcule **chaque morceau**, puis on additionne.\n\nUne demi-boule : $\\frac{2}{3} \\times \\pi \\times r^3$.',
      dit: 'Au brevet, les solides sont souvent assemblés. Un silo à grains, c’est un cylindre avec une demi-boule dessus. Découpe en morceaux connus, calcule chacun, puis additionne. Garde pi jusqu’à la fin, tu arrondis une seule fois.' },
  ],
  retenir: ['Volume d’une boule : $\\frac{4}{3}\\pi r^3$.', 'Section d’une sphère par un plan : un **cercle**.', 'Section parallèle à la base d’un cône : une **réduction** de la base.'],
  exos: [
    { type: 'choix', q: 'Le volume d’une boule de rayon 6 cm est…', choix: ['$288\\pi$ cm³', '$144\\pi$ cm³', '$48\\pi$ cm³', '$216\\pi$ cm³'], bon: 0, aide: '$6^3 = 216$', explique: '$\\frac{4}{3} \\times 216 = 288$.' },
    { type: 'paires', q: 'Relie chaque objet à son solide.', paires: [['une bille', 'boule'], ['une bulle de savon', 'sphère'], ['une boîte de conserve', 'cylindre'], ['un cornet', 'cône']], aide: 'Plein ou vide ?', explique: 'La bulle n’est qu’une surface.' },
    { type: 'choix', q: 'On coupe un cylindre par un plan parallèle à son **axe**. Quelle forme obtient-on ?', choix: ['un rectangle', 'un disque', 'un ovale', 'un triangle'], bon: 0, aide: 'Pense à un saucisson coupé dans la longueur.', explique: 'Un côté est la hauteur du cylindre.' },
    h => { const [a, b, c] = h.un([[3, 4, 5], [6, 8, 10], [5, 12, 13], [4, 3, 5], [8, 15, 17]]); return { type: 'saisie', q: `Une sphère de rayon ${c} cm est coupée à ${a} cm de son centre. Quel est le **rayon** de la section ?`, schema: coupe(c, a, '?'), unite: 'cm', bon: b, aide: 'Pythagore dans OHM.', explique: `$${c}^2 - ${a}^2 = ${b * b}$, donc ${b} cm.` }; },
    { type: 'saisie', q: 'Calcule le volume d’une boule de rayon 3 cm. Prends 3,14 pour π.', schema: boule('3 cm'), unite: 'cm³', bon: 113.04, aide: '$\\frac{4}{3} \\times 27 = 36$', explique: '36 × 3,14 = 113,04 cm³.' },
    { type: 'choix', q: 'Une boule a un **diamètre** de 10 cm. Quel calcul donne son volume ?', choix: ['$\\frac{4}{3} \\times \\pi \\times 5^3$', '$\\frac{4}{3} \\times \\pi \\times 10^3$', '$\\frac{4}{3} \\times \\pi \\times 5^2$', '$4 \\times \\pi \\times 5^3$'], bon: 0, aide: 'Il faut le rayon.', explique: 'Le rayon est 5 cm, et on l’élève au cube.' },
    { type: 'saisie', q: 'On double le rayon d’une boule. Par combien son volume est-il multiplié ?', bon: 8, aide: 'C’est un agrandissement de rapport 2.', explique: '$2^3 = 8$.' },
    { type: 'choix', q: 'Une boule de rayon 3 cm est rangée dans une boîte cylindrique de même rayon et de 6 cm de haut. Quelle fraction de la boîte remplit-elle ?', choix: ['$\\frac{2}{3}$', '$\\frac{1}{2}$', '$\\frac{3}{4}$', '$\\frac{4}{3}$'], bon: 0, aide: 'Cylindre : $\\pi \\times 9 \\times 6$.', explique: '$\\frac{36\\pi}{54\\pi} = \\frac{2}{3}$. Archimède était si fier de ce résultat qu’il le voulait sur sa tombe.' },
  ],
};
