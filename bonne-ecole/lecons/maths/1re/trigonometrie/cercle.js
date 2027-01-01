import { tableau } from '../../../../js/schemas.js';
import { cercle } from './_figures.js';
const pi = Math.PI;
export default {
  but: 'Se repérer sur le cercle trigonométrique, en radians.',
  tuto: [
    { t: 'Le cercle', texte: 'Le **cercle trigonométrique** a pour centre l’origine et pour rayon **1**.\n\nOn le parcourt dans le **sens direct** : l’inverse des aiguilles d’une montre.\n\nSa longueur est $2\\pi$.', schema: cercle([[0, '0'], [pi / 2, 'π/2'], [pi, 'π'], [-pi / 2, '−π/2']], 'Le cercle trigonométrique avec 0, pi sur 2, pi et moins pi sur 2', { arc: pi / 2 }),
      dit: 'Un cercle, de rayon un, centré à l’origine. On part de la droite, et on tourne dans le sens contraire des aiguilles d’une montre. Un tour complet mesure deux pi. Un demi-tour, pi. Un quart de tour, pi sur deux.' },
    { t: 'Le radian', texte: 'La mesure en **radians** d’un angle est la longueur de l’arc qu’il découpe sur ce cercle.\n\n$\\pi$ radians $= 180°$', schema: tableau([['Degrés', '30°', '45°', '60°', '90°'], ['Radians', '$\\frac{\\pi}{6}$', '$\\frac{\\pi}{4}$', '$\\frac{\\pi}{3}$', '$\\frac{\\pi}{2}$']]),
      dit: 'Le radian, c’est une longueur d’arc. Pour convertir, une seule égalité : pi radians font cent quatre-vingts degrés. Trente degrés, c’est six fois moins : pi sur six. Apprends ces quatre valeurs, elles reviennent sans cesse.' },
    { t: 'Enrouler la droite', texte: 'À chaque réel correspond **un** point du cercle : on enroule la droite des réels autour.\n\nDeux réels qui diffèrent de $2\\pi$ donnent le **même** point :\n\n$\\frac{9\\pi}{4} = \\frac{\\pi}{4} + 2\\pi$', schema: cercle([[pi / 4, 'π/4 ou 9π/4'], [-pi / 3, '−π/3 ou 5π/3']], 'Deux points : pi sur 4 et moins pi sur 3'),
      dit: 'Imagine un fil infini, gradué, que l’on enroule autour du cercle. Chaque nombre tombe sur un point. Après un tour complet, on retombe au même endroit. Un nombre négatif s’enroule dans l’autre sens.' },
    { t: 'Placer un point', texte: 'Pour $\\frac{7\\pi}{3}$ : on enlève des tours.\n\n$\\frac{7\\pi}{3} - 2\\pi = \\frac{7\\pi}{3} - \\frac{6\\pi}{3} = \\frac{\\pi}{3}$\n\nLa mesure dans $]{-\\pi} ; \\pi]$ s’appelle la mesure **principale**.',
      dit: 'Pour placer un grand nombre, enlève des tours entiers, c’est-à-dire des deux pi. Écris deux pi avec le même dénominateur : ici six pi sur trois. Il reste pi sur trois. C’est beaucoup plus facile à placer.' },
    { t: 'Longueur d’un arc', texte: 'Sur un cercle de rayon $R$, un angle de $\\alpha$ **radians** découpe un arc de longueur\n\n$L = R\\alpha$',
      dit: 'Et voici pourquoi les scientifiques préfèrent le radian. La longueur d’un arc, c’est simplement le rayon multiplié par l’angle. Pas de cent quatre-vingts, pas de trois cent soixante. C’est aussi pour cela que les dérivées de sinus et cosinus seront si simples.' },
  ],
  retenir: ['$\\pi$ radians = 180°.', 'Un tour : $2\\pi$. Même point si on ajoute $2\\pi$.', 'Sens **direct** : inverse des aiguilles d’une montre.'],
  exos: [
    { type: 'paires', q: 'Relie les mesures égales.', paires: [['$180°$', '$\\pi$'], ['$90°$', '$\\frac{\\pi}{2}$'], ['$60°$', '$\\frac{\\pi}{3}$'], ['$45°$', '$\\frac{\\pi}{4}$'], ['$30°$', '$\\frac{\\pi}{6}$']], aide: '$\\pi$ radians font 180°.', explique: '180 ÷ 3 = 60, 180 ÷ 4 = 45, 180 ÷ 6 = 30.' },
    h => { const [a, b, d] = h.un([[2, 3, 120], [3, 4, 135], [5, 6, 150], [3, 2, 270], [4, 3, 240], [5, 4, 225], [7, 6, 210], [5, 3, 300]]); return { type: 'saisie', q: `Convertis $\\frac{${a}\\pi}{${b}}$ en degrés.`, unite: '°', bon: d, aide: 'Remplace $\\pi$ par 180.', explique: `${a} × 180 ÷ ${b} = ${d}.` }; },
    { type: 'choix', q: 'Quel réel correspond à ce point ?', schema: cercle([[3 * pi / 4, '?']], 'Un point en haut à gauche, à mi-chemin entre pi sur 2 et pi', { arc: 3 * pi / 4 }), choix: ['$\\frac{3\\pi}{4}$', '$\\frac{\\pi}{4}$', '$-\\frac{3\\pi}{4}$', '$\\frac{2\\pi}{3}$'], bon: 0, aide: 'À mi-chemin entre $\\frac{\\pi}{2}$ et $\\pi$.', explique: '$\\frac{\\pi}{2} + \\frac{\\pi}{4} = \\frac{3\\pi}{4}$.' },
    { type: 'choix', q: 'Quel réel donne le même point que $\\frac{\\pi}{5}$ ?', choix: ['$\\frac{11\\pi}{5}$', '$\\frac{6\\pi}{5}$', '$-\\frac{\\pi}{5}$', '$\\frac{\\pi}{5} + \\pi$'], bon: 0, aide: 'Ajoute $2\\pi$.', explique: '$\\frac{\\pi}{5} + \\frac{10\\pi}{5} = \\frac{11\\pi}{5}$.' },
    { type: 'choix', q: 'Quel est le sens direct ?', choix: ['L’inverse des aiguilles d’une montre', 'Le sens des aiguilles d’une montre', 'Vers la droite'], bon: 0, aide: 'Il va de la droite vers le haut.', explique: 'On l’appelle aussi sens trigonométrique.' },
    { type: 'choix', q: 'Quelle est la mesure principale de $\\frac{17\\pi}{6}$ ?', choix: ['$\\frac{5\\pi}{6}$', '$\\frac{\\pi}{6}$', '$-\\frac{5\\pi}{6}$', '$\\frac{11\\pi}{6}$'], bon: 0, aide: '$2\\pi = \\frac{12\\pi}{6}$', explique: '$\\frac{17\\pi}{6} - \\frac{12\\pi}{6} = \\frac{5\\pi}{6}$, qui est bien entre $-\\pi$ et $\\pi$.' },
    { type: 'choix', q: 'Où se place $-\\frac{\\pi}{2}$ ?', choix: ['Tout en bas', 'Tout en haut', 'À gauche', 'À droite'], bon: 0, aide: 'On tourne dans l’autre sens.', explique: 'Un quart de tour dans le sens des aiguilles d’une montre, en partant de la droite.' },
    { type: 'saisie', q: 'Un arc de cercle a un rayon de 10 cm et un angle de 1,5 radian. Quelle est sa longueur ?', unite: 'cm', bon: 15, aide: 'Rayon × angle.', explique: '10 × 1,5 = 15.' },
    { type: 'choix', q: 'Un angle de **1 radian** mesure environ…', choix: ['57°', '3,14°', '1°', '180°'], bon: 0, aide: '$\\frac{180}{\\pi}$', explique: '180 ÷ 3,14 ≈ 57,3.' },
  ],
};
