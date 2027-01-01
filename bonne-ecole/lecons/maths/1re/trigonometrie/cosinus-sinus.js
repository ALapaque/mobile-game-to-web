import { tableau } from '../../../../js/schemas.js';
import { cercle } from './_figures.js';
const pi = Math.PI;
export default {
  but: 'Lire et calculer cosinus et sinus.',
  tuto: [
    { t: 'Deux coordonnées', texte: 'M est le point du cercle associé au réel $x$.\n\n$\\cos x$ est son **abscisse** (en bleu), $\\sin x$ son **ordonnée** (en rouge).', schema: cercle([[.9, 'M']], 'Un point M du cercle, son abscisse en bleu et son ordonnée en rouge', { proj: .9 }),
      dit: 'Au collège, cosinus et sinus étaient des rapports dans un triangle. Maintenant, ce sont des coordonnées. Le cosinus, c’est l’abscisse du point, sur l’axe horizontal. Le sinus, l’ordonnée, sur l’axe vertical. Et ils peuvent être négatifs !' },
    { t: 'Ce qui est toujours vrai', texte: 'Pour tout réel $x$ :\n\n$-1 \\leq \\cos x \\leq 1$\n\n$-1 \\leq \\sin x \\leq 1$\n\n$\\cos^2 x + \\sin^2 x = 1$\n\n$\\cos(x + 2\\pi) = \\cos x$',
      dit: 'Le cercle a pour rayon un, donc cosinus et sinus restent entre moins un et un. Et le théorème de Pythagore donne une égalité célèbre : cosinus carré plus sinus carré égale un. Toujours, pour tous les angles.' },
    { t: 'Les valeurs à connaître', texte: 'Astuce : les sinus sont $\\frac{\\sqrt{0}}{2}$, $\\frac{\\sqrt{1}}{2}$, $\\frac{\\sqrt{2}}{2}$, $\\frac{\\sqrt{3}}{2}$, $\\frac{\\sqrt{4}}{2}$.', schema: tableau([['$x$', '$0$', '$\\frac{\\pi}{6}$', '$\\frac{\\pi}{4}$', '$\\frac{\\pi}{3}$', '$\\frac{\\pi}{2}$'], ['cos', '$1$', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$\\frac{1}{2}$', '$0$'], ['sin', '$0$', '$\\frac{1}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$1$']]),
      dit: 'Cinq valeurs à savoir par cœur. L’astuce : pour les sinus, écris racine de zéro, un, deux, trois, quatre, et divise tout par deux. Pour les cosinus, c’est la même liste, à l’envers.' },
    { t: 'D’où viennent-elles ?', texte: 'Pour $\\frac{\\pi}{4}$ : le triangle est isocèle rectangle, donc $\\cos = \\sin$.\n\n$2\\cos^2 = 1$ donne $\\cos\\frac{\\pi}{4} = \\frac{\\sqrt{2}}{2}$.\n\nPour $\\frac{\\pi}{3}$ : le triangle est **équilatéral**, la hauteur coupe le rayon en deux, donc $\\cos\\frac{\\pi}{3} = \\frac{1}{2}$.',
      dit: 'On peut les retrouver. À quarante-cinq degrés, cosinus et sinus sont égaux. Deux fois cosinus carré font un, d’où racine de deux sur deux. À soixante degrés, le triangle est équilatéral, et le pied de la hauteur tombe au milieu du rayon : un demi.' },
    { t: 'Les angles associés', texte: 'Les symétries du cercle donnent :', schema: tableau([['Angle', 'cos', 'sin'], ['$-x$', '$\\cos x$', '$-\\sin x$'], ['$\\pi - x$', '$-\\cos x$', '$\\sin x$'], ['$\\pi + x$', '$-\\cos x$', '$-\\sin x$']]),
      dit: 'N’apprends pas ce tableau, dessine-le ! Moins x, c’est le symétrique par rapport à l’axe horizontal : même abscisse, ordonnée opposée. Pi moins x, le symétrique par rapport à l’axe vertical. Pi plus x, le point d’en face.' },
  ],
  retenir: ['$\\cos x$ : abscisse. $\\sin x$ : ordonnée.', '$\\cos^2 x + \\sin^2 x = 1$', '$\\cos\\frac{\\pi}{3} = \\frac{1}{2}$, $\\cos\\frac{\\pi}{4} = \\frac{\\sqrt{2}}{2}$, $\\cos\\frac{\\pi}{6} = \\frac{\\sqrt{3}}{2}$.'],
  exos: [
    { type: 'paires', q: 'Relie chaque nombre à sa valeur.', paires: [['$\\cos 0$', '$1$'], ['$\\sin\\frac{\\pi}{6}$', '$\\frac{1}{2}$'], ['$\\cos\\frac{\\pi}{4}$', '$\\frac{\\sqrt{2}}{2}$'], ['$\\sin\\frac{\\pi}{3}$', '$\\frac{\\sqrt{3}}{2}$'], ['$\\cos\\pi$', '$-1$'], ['$\\sin\\pi$', '$0$']], aide: 'Imagine le point sur le cercle.', explique: '$\\pi$ est à gauche : coordonnées (−1 ; 0).' },
    { type: 'choix', q: 'Quel est le signe de $\\cos x$ et $\\sin x$ pour ce point ?', schema: cercle([[2.4, 'M']], 'Un point en haut à gauche du cercle', { proj: 2.4 }), choix: ['cos négatif, sin positif', 'cos positif, sin négatif', 'les deux positifs', 'les deux négatifs'], bon: 0, aide: 'Gauche ou droite ? Haut ou bas ?', explique: 'À gauche : abscisse négative. En haut : ordonnée positive.' },
    { type: 'choix', q: 'Que vaut $\\cos\\frac{2\\pi}{3}$ ?', choix: ['$-\\frac{1}{2}$', '$\\frac{1}{2}$', '$-\\frac{\\sqrt{3}}{2}$', '$\\frac{\\sqrt{3}}{2}$'], bon: 0, aide: '$\\frac{2\\pi}{3} = \\pi - \\frac{\\pi}{3}$', explique: '$\\cos(\\pi - x) = -\\cos x$.' },
    { type: 'choix', q: 'Laquelle de ces valeurs est **impossible** pour $\\sin x$ ?', choix: ['1,2', '−1', '0,99', '0'], bon: 0, aide: 'Le cercle a pour rayon 1.', explique: 'Un sinus est toujours entre −1 et 1.' },
    { type: 'saisie', q: '$\\cos x = 0,6$ et $x$ est entre 0 et $\\frac{\\pi}{2}$. Combien vaut $\\sin x$ ?', bon: .8, aide: '$\\sin^2 x = 1 - 0,36$', explique: '$\\sin^2 x = 0,64$, et le sinus est positif : 0,8.' },
    { type: 'choix', q: 'Que vaut $\\sin(-\\frac{\\pi}{6})$ ?', choix: ['$-\\frac{1}{2}$', '$\\frac{1}{2}$', '$-\\frac{\\sqrt{3}}{2}$', '$0$'], bon: 0, aide: 'Le point est sous l’axe.', explique: '$\\sin(-x) = -\\sin x$.' },
    { type: 'choix', q: 'Résous $\\cos x = \\frac{1}{2}$ sur $]{-\\pi} ; \\pi]$.', choix: ['$-\\frac{\\pi}{3}$ et $\\frac{\\pi}{3}$', '$\\frac{\\pi}{3}$ seulement', '$\\frac{\\pi}{3}$ et $\\frac{2\\pi}{3}$', '$-\\frac{\\pi}{6}$ et $\\frac{\\pi}{6}$'], bon: 0, aide: 'Trace la verticale d’abscisse $\\frac{1}{2}$.', explique: 'Elle coupe le cercle en deux points, symétriques par rapport à l’axe horizontal.' },
    { type: 'trous', q: 'Calcule les coordonnées du point associé à 5π/4.', texte: '5π/4 = π + {π/4|π/2|π/3}. Le point est en {bas à gauche|haut à gauche|bas à droite}. Le cosinus est {négatif|positif}, le sinus est {négatif|positif}.', aide: 'Fais un demi-tour, puis un peu plus.', explique: 'Les deux coordonnées valent $-\\frac{\\sqrt{2}}{2}$.' },
    { type: 'choix', q: 'Simplifie $(\\cos x + \\sin x)^2 - 2\\cos x \\sin x$.', choix: ['$1$', '$0$', '$2$', '$\\cos x + \\sin x$'], bon: 0, aide: 'Développe le carré.', explique: 'Il reste $\\cos^2 x + \\sin^2 x = 1$.' },
  ],
};
