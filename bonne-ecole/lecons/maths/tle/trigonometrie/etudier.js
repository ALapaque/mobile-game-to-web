import { cercle } from '../../1re/trigonometrie/_figures.js';
import { repere } from '../../_outils.js';
const graph = (c, alt) => repere({ x: [-4, 4], y: [-2, 2], courbes: c, h: 210 }, alt);
export default {
  but: 'Étudier des fonctions avec sinus et cosinus.',
  tuto: [
    { t: 'Les dérivées', texte: '$\\sin\'(x) = \\cos x$\n\n$\\cos\'(x) = -\\sin x$\n\nAvec une composée :\n\n$(\\sin u)\' = u\'\\cos u$ et $(\\cos u)\' = -u\'\\sin u$', schema: graph([[Math.sin, 'bleu'], [Math.cos, 'rouge']], 'La courbe bleue de sinus et la courbe rouge de cosinus'),
      dit: 'Le sinus se dérive en cosinus. Le cosinus se dérive en moins sinus : attention à ce signe. Regarde les courbes : là où le sinus bleu est au sommet, sa pente est nulle, et le cosinus rouge coupe l’axe. Tout se tient.' },
    { t: 'Les variations', texte: 'Sur $[0 ; \\pi]$ :\n\n- $\\cos$ **décroît** de 1 à −1 ;\n- $\\sin$ **croît** de 0 à 1, puis **décroît** de 1 à 0.\n\n$\\cos$ est paire, $\\sin$ est impaire, et la période est $2\\pi$.',
      dit: 'Il suffit d’étudier entre zéro et pi. Ensuite, la parité donne le côté négatif : symétrie par rapport à l’axe pour le cosinus, par rapport à l’origine pour le sinus. Et la période recopie le motif à l’infini.' },
    { t: 'Résoudre cos x = a', texte: '$\\cos x = \\frac{1}{2}$ sur $]{-\\pi} ; \\pi]$ : on trace la **verticale** d’abscisse $\\frac{1}{2}$.\n\nDeux solutions : $\\frac{\\pi}{3}$ et $-\\frac{\\pi}{3}$.', schema: cercle([[Math.PI / 3, 'π/3'], [-Math.PI / 3, '−π/3']], 'Le cercle trigonométrique avec les angles π/3 et −π/3', { proj: Math.PI / 3 }),
      dit: 'Le cosinus se lit sur l’axe horizontal. Je me place à un demi, et je trace la verticale. Elle coupe le cercle en deux points, symétriques. Les deux solutions sont opposées.' },
    { t: 'Résoudre sin x = a', texte: '$\\sin x = \\frac{1}{2}$ : on trace l’**horizontale** de hauteur $\\frac{1}{2}$.\n\nDeux solutions : $\\frac{\\pi}{6}$ et $\\pi - \\frac{\\pi}{6} = \\frac{5\\pi}{6}$.', schema: cercle([[Math.PI / 6, 'π/6'], [5 * Math.PI / 6, '5π/6']], 'Le cercle trigonométrique avec les angles π/6 et 5π/6', { proj: Math.PI / 6 }),
      dit: 'Le sinus se lit sur l’axe vertical. Je trace l’horizontale à la hauteur un demi. Deux points encore, symétriques par rapport à l’axe vertical. L’autre solution est donc pi moins la première.' },
    { t: 'Une inéquation', texte: '$\\cos x \\geq \\frac{1}{2}$ sur $]{-\\pi} ; \\pi]$ : les points du cercle **à droite** de la verticale.\n\nSolution : $[{-\\frac{\\pi}{3}} ; \\frac{\\pi}{3}]$.',
      dit: 'Pour une inéquation, commence par l’équation, puis colorie l’arc qui convient. Cosinus supérieur à un demi : c’est la partie droite du cercle. De moins pi sur trois à pi sur trois. Toujours un dessin, jamais de mémoire.' },
  ],
  retenir: ['$\\sin\' = \\cos$ et $\\cos\' = -\\sin$', '$\\cos x = \\cos a$ : $x = a$ ou $x = -a$ (à $2\\pi$ près).', '$\\sin x = \\sin a$ : $x = a$ ou $x = \\pi - a$ (à $2\\pi$ près).'],
  exos: [
    { type: 'paires', q: 'Relie chaque fonction à sa dérivée.', paires: [['$\\sin x$', '$\\cos x$'], ['$\\cos x$', '$-\\sin x$'], ['$\\sin(2x)$', '$2\\cos(2x)$'], ['$-\\cos x$', '$\\sin x$']], aide: 'Attention au signe pour le cosinus.', explique: '$(\\sin u)\' = u\'\\cos u$.' },
    { type: 'choix', q: 'Résous $\\cos x = \\frac{\\sqrt{2}}{2}$ sur $]{-\\pi} ; \\pi]$.', choix: ['$\\frac{\\pi}{4}$ et $-\\frac{\\pi}{4}$', '$\\frac{\\pi}{4}$ et $\\frac{3\\pi}{4}$', '$\\frac{\\pi}{4}$ seulement', '$\\frac{\\pi}{3}$ et $-\\frac{\\pi}{3}$'], bon: 0, aide: 'Une verticale sur le cercle.', explique: 'Pour le cosinus, les solutions sont opposées.' },
    { type: 'choix', q: 'Résous $\\sin x = \\frac{\\sqrt{3}}{2}$ sur $]{-\\pi} ; \\pi]$.', choix: ['$\\frac{\\pi}{3}$ et $\\frac{2\\pi}{3}$', '$\\frac{\\pi}{3}$ et $-\\frac{\\pi}{3}$', '$\\frac{\\pi}{6}$ et $\\frac{5\\pi}{6}$', '$\\frac{\\pi}{3}$ seulement'], bon: 0, aide: 'L’autre solution est $\\pi - a$.', explique: '$\\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3}$.' },
    { type: 'choix', q: 'Combien de solutions a $\\cos x = 2$ ?', choix: ['aucune', 'une', 'deux', 'une infinité'], bon: 0, aide: 'Entre quelles valeurs varie un cosinus ?', explique: 'Un cosinus est toujours entre −1 et 1.' },
    { type: 'choix', q: 'Quelle courbe est celle de la **dérivée** de la courbe bleue ?', schema: graph([[Math.cos, 'bleu'], [x => -Math.sin(x), 'rouge']], 'La courbe bleue de cosinus et une courbe rouge'), choix: ['la rouge, car $\\cos\' = -\\sin$', 'aucune, la dérivée de $\\cos$ est $\\sin$', 'la bleue elle-même'], bon: 0, aide: 'La courbe bleue descend entre 0 et $\\pi$.', explique: 'Là où la bleue descend, la rouge est négative.' },
    { type: 'choix', q: 'Résous $\\sin x \\geq 0$ sur $]{-\\pi} ; \\pi]$.', choix: ['$[0 ; \\pi]$', '$[{-\\frac{\\pi}{2}} ; \\frac{\\pi}{2}]$', '$[0 ; \\frac{\\pi}{2}]$', '$]{-\\pi} ; 0]$'], bon: 0, aide: 'La moitié haute du cercle.', explique: 'De 0 à $\\pi$, le sinus est positif ou nul.' },
    { type: 'choix', q: 'Dérive $f(x) = x\\cos x$.', choix: ['$\\cos x - x\\sin x$', '$-\\sin x$', '$\\cos x + x\\sin x$', '$-x\\sin x$'], bon: 0, aide: '$u\'v + uv\'$', explique: '$1 \\times \\cos x + x \\times (-\\sin x)$.' },
    { type: 'choix', q: '$f(x) = x + \\sin x$ est-elle croissante sur $\\R$ ?', choix: ['Oui', 'Non'], fixe: 1, bon: 0, aide: '$f\'(x) = 1 + \\cos x$', explique: '$\\cos x \\geq -1$, donc $f\'(x) \\geq 0$ partout.' },
  ],
};
