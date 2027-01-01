import { fig, P, T, L, rond, n, arr } from '../../_outils.js';
const patron = fig(300, 250, [P([[105, 80], [195, 80], [195, 170], [105, 170]]), P([[105, 80], [195, 80], [150, 8]], 'jaune'), P([[195, 80], [195, 170], [267, 125]], 'jaune'), P([[195, 170], [105, 170], [150, 242]], 'jaune'), P([[105, 170], [105, 80], [33, 125]], 'jaune'), T(150, 131, 'base')], 'Le patron d’une pyramide : un carré et quatre triangles');
const pyr = (c, h) => rond('pyramide', { r: 62, h: 120, tr: c, th: h }, `Une pyramide à base carrée de côté ${c} et de hauteur ${h}`), cone = (r, h) => rond('cone', { r: 60, h: 115, tr: r, th: h }, `Un cône de rayon ${r} et de hauteur ${h}`);
export default {
  but: 'Reconnaître pyramides et cônes, calculer leur volume.',
  tuto: [
    { t: 'La pyramide', texte: 'Une **base** qui est un polygone, et des faces **triangulaires** qui se rejoignent au **sommet**.\n\nSi la base a 4 côtés : 5 faces, 8 arêtes, 5 sommets.', schema: pyr('côté', 'hauteur'),
      dit: 'Une pyramide a une base, qui est un polygone, et un sommet tout en haut. Autour, il n’y a que des triangles. La hauteur tombe du sommet, bien droit sur la base. Ce n’est pas la longueur d’une arête !' },
    { t: 'Son patron', texte: 'On déplie : au centre la base, autour **un triangle par côté** de la base.\n\nDeux bords qui se recollent doivent avoir la même longueur.', schema: patron,
      dit: 'Déplie une pyramide à base carrée. Au centre, le carré. Autour, quatre triangles, un par côté. Pour que ça se referme, les bords qui se touchent doivent avoir la même longueur.' },
    { t: 'Le cône', texte: 'La base est un **disque**, et la pointe s’appelle le sommet. Un cône, c’est un triangle rectangle qui **tourne** autour d’un côté de son angle droit.', schema: cone('rayon', 'hauteur'),
      dit: 'Le cône a une base ronde et une pointe. Fais tourner très vite un triangle rectangle autour d’un côté de son angle droit : tu verras apparaître un cône. Le chapeau pointu, le cornet de glace, ce sont des cônes.' },
    { t: 'Trois fois moins', texte: 'Verse un cône plein d’eau dans un cylindre de même base et de même hauteur : il en faut exactement **trois**.\n\nVolume $= \\frac{\\text{aire de la base} \\times \\text{hauteur}}{3}$',
      dit: 'Remplis un cône d’eau, et verse-le dans un cylindre de même base et de même hauteur. Il faut recommencer trois fois pour le remplir ! Le volume d’une pointe, c’est donc un tiers. Aire de la base, fois hauteur, divisé par trois.' },
    { t: 'Deux exemples', texte: '**Pyramide** à base carrée de côté 6 cm, hauteur 5 cm :\n\n$\\frac{6 \\times 6 \\times 5}{3} = 60$ cm³\n\n**Cône** de rayon 3 cm, hauteur 7 cm :\n\n$\\frac{\\pi \\times 3^2 \\times 7}{3} = 21\\pi$, environ 66 cm³',
      dit: 'Pyramide : la base, six fois six, trente-six. Fois cinq, cent quatre-vingts. Divisé par trois, soixante. Cône : la base est un disque, pi fois trois au carré. Fois sept, divisé par trois. Vingt et un pi, environ soixante-six.' },
  ],
  retenir: ['Volume d’une pyramide ou d’un cône : $\\frac{\\text{aire de la base} \\times \\text{hauteur}}{3}$.', 'La **hauteur** part du sommet et arrive perpendiculairement sur la base.', 'Patron d’une pyramide : la base, et **un triangle par côté**.'],
  exos: [
    { type: 'saisie', q: 'Une pyramide a une base à 6 côtés. Combien a-t-elle de **faces** en tout ?', bon: 7, aide: 'Un triangle par côté, et la base.', explique: '6 triangles + 1 base = 7 faces.' },
    h => { const c = h.un([3, 6, 9]), k = h.entier(4, 10); return { type: 'saisie', q: 'Calcule le volume de cette pyramide à base carrée.', schema: pyr(c + ' cm', k + ' cm'), unite: 'cm³', bon: c * c * k / 3, aide: 'Aire du carré × hauteur ÷ 3.', explique: `${c} × ${c} × ${k} ÷ 3 = ${c * c * k / 3} cm³.` }; },
    { type: 'choix', q: 'Quelles faces trouve-t-on dans le patron d’une pyramide à base carrée ?', choix: ['1 carré et 4 triangles', '2 carrés et 4 triangles', '1 carré et 3 triangles', '6 carrés'], bon: 0, aide: 'Il n’y a qu’une base.', explique: 'Une base carrée et un triangle par côté.' },
    h => { const a = h.entier(4, 20), k = 3 * h.entier(2, 5); return { type: 'saisie', q: `L’aire de la base d’un cône est ${a} cm² et sa hauteur est ${k} cm. Quel est son volume ?`, unite: 'cm³', bon: a * k / 3, aide: 'La base est déjà calculée !', explique: `${a} × ${k} ÷ 3 = ${a * k / 3} cm³.` }; },
    { type: 'choix', q: 'Un cylindre contient 90 cL. Un cône de même base et de même hauteur contient…', choix: ['30 cL', '45 cL', '270 cL', '90 cL'], bon: 0, aide: 'Combien de cônes faut-il pour remplir le cylindre ?', explique: '90 ÷ 3 = 30 cL.' },
    { type: 'saisie', q: 'Calcule le volume de ce cône. Prends 3,14 pour π.', schema: cone('5 cm', '12 cm'), unite: 'cm³', bon: 314, aide: 'Rayon au carré d’abord.', explique: '3,14 × 25 × 12 ÷ 3 = 314 cm³.' },
    { type: 'saisie', q: 'La pyramide du Louvre a une base carrée d’environ 35 m de côté et 21 m de haut. Quel est son volume ?', unite: 'm³', bon: 8575, aide: '$35 \\times 35 = 1225$', explique: '1 225 × 21 ÷ 3 = 1 225 × 7 = 8 575 m³.' },
    { type: 'choix', q: 'On double la hauteur d’un cône, sans changer la base. Son volume est…', choix: ['multiplié par 2', 'multiplié par 4', 'multiplié par 8', 'inchangé'], bon: 0, aide: 'La hauteur apparaît une seule fois dans la formule.', explique: 'Le volume est proportionnel à la hauteur.' },
    { type: 'saisie', q: 'Une pyramide a un volume de 80 cm³ et une base de 24 cm². Quelle est sa **hauteur** ?', unite: 'cm', bon: 10, aide: '$\\frac{24 \\times h}{3} = 80$', explique: '$8h = 80$, donc $h = 10$ cm.' },
  ],
};
