import { tableau } from '../../../../js/schemas.js';
import { repere, n, plus } from '../../_outils.js';
const d = (l, pts = [], alt = 'Une droite') => repere({ x: [-3, 4], y: [-4, 5], courbes: l, points: pts, nx: 'x', ny: 'y', h: 300 }, alt);
const taxi = repere({ x: [0, 12], y: [0, 24], px: 2, py: 4, courbes: [[x => 4 + 1.5 * x, 'bleu'], [x => 2 * x, 'rouge']], nx: 'km', ny: '€', h: 280 }, 'La bleue part de 4 euros et monte moins vite ; la rouge part de zéro. Elles se croisent à 8 km');
export default {
  but: 'Utiliser les fonctions affines, avec leur droite.',
  tuto: [
    { t: 'Un prix fixe en plus', texte: 'Un taxi : 4 € de prise en charge, puis 1,50 € par kilomètre.\n\n$f(x) = 1,5x + 4$\n\nC’est une fonction **affine**. Forme générale : $f(x) = ax + b$.',
      dit: 'Dans un taxi, on paie quatre euros avant même de rouler, puis un euro cinquante par kilomètre. F de x égale un virgule cinq x, plus quatre. Il y a une partie qui dépend de x, et une partie fixe. C’est une fonction affine.' },
    { t: 'Deux nombres qui parlent', texte: '$f(x) = ax + b$\n\n- $b$, l’**ordonnée à l’origine** : là où la droite coupe l’axe vertical.\n- $a$, le **coefficient directeur** : la pente.', schema: d([[x => 2 * x - 1, 'bleu']], [[0, -1]], 'La droite de 2x moins 1 coupe l’axe vertical en moins 1'),
      dit: 'Deux nombres suffisent pour tout dire. B, c’est le départ, la hauteur quand x vaut zéro. A, c’est la pente, ce que l’on gagne à chaque pas. Ici, on part de moins un, et on monte de deux à chaque carreau.' },
    { t: 'Tracer la droite', texte: 'Deux points suffisent. Pour $f(x) = -x + 3$ :\n\n$f(0) = 3$ et $f(3) = 0$.\n\nOn relie (0 ; 3) et (3 ; 0) à la règle.', schema: d([[x => 3 - x, 'bleu']], [[0, 3], [3, 0]], 'La droite de moins x plus 3, qui descend'),
      dit: 'Pour tracer, choisis deux valeurs faciles, comme zéro et trois. Calcule leurs images, place les points, et relie à la règle. Un troisième point permet de vérifier : il doit être aligné.' },
    { t: 'Comparer deux offres', texte: 'Taxi bleu : $1,5x + 4$. Taxi rouge : $2x$.\n\nMême prix quand $1,5x + 4 = 2x$, donc $x = 8$ km.\n\nAu-delà de 8 km, le bleu est moins cher.', schema: taxi,
      dit: 'Voici une question classique du brevet : quel tarif choisir ? Trace les deux droites. Elles se croisent à huit kilomètres. Avant, le rouge est moins cher. Après, c’est le bleu. L’équation confirme le dessin.' },
    { t: 'Bien reconnaître', texte: 'Toutes les linéaires sont affines, avec $b = 0$. L’inverse est faux.', schema: tableau([['Fonction', 'Nom', 'Graphique'], ['$3x$', 'linéaire', 'droite par l’origine'], ['$3x + 2$', 'affine', 'droite'], ['$5$', 'constante', 'droite horizontale'], ['$x^2$', 'ni l’une ni l’autre', 'pas une droite']]),
      dit: 'Pour ranger tout ça : a x tout seul, c’est linéaire. Avec un nombre en plus, c’est affine. Si a vaut zéro, la fonction est constante, et sa droite est plate. Et dès qu’il y a un carré, ce n’est plus une droite.' },
  ],
  retenir: ['Affine : $f(x) = ax + b$. Sa courbe est une **droite**.', '$b$ : hauteur en $x = 0$. $a$ : ce dont on monte quand on avance de 1.', 'Comparer deux tarifs : là où les droites **se croisent**.'],
  exos: [
    h => { const a = h.signe() * h.entier(2, 6), b = h.signe() * h.entier(1, 9); return { type: 'saisie', q: `$f(x) = ${n(a)}x ${plus(b)}$. Quelle est l’ordonnée à l’origine ?`, bon: b, aide: 'C’est $f(0)$.', explique: `$f(0) = ${n(b)}$.` }; },
    { type: 'paires', q: 'Relie chaque fonction à sa nature.', paires: [['$5x$', 'linéaire'], ['$5x - 2$', 'affine, pas linéaire'], ['$5$', 'constante'], ['$5x^2$', 'pas affine']], aide: 'Cherche la forme $ax + b$.', explique: 'Une fonction constante est affine avec $a = 0$.' },
    { type: 'choix', q: 'Quelle fonction est représentée ?', schema: d([[x => x + 2, 'bleu']], [[0, 2]]), choix: ['$x + 2$', '$2x$', '$-x + 2$', '$2x + 1$'], bon: 0, aide: 'Hauteur en 0, puis pente.', explique: 'Elle coupe l’axe en 2, et monte de 1 quand on avance de 1.' },
    { type: 'choix', q: 'Quelle fonction a pour courbe cette droite ?', schema: d([[x => -2 * x + 1, 'bleu']], [[0, 1]]), choix: ['$-2x + 1$', '$2x + 1$', '$x - 2$', '$-x + 1$'], bon: 0, aide: 'Elle monte ou elle descend ? De combien ?', explique: 'Elle part de 1, et descend de 2 à chaque pas.' },
    h => { const a = h.entier(2, 5), b = h.signe() * h.entier(1, 8), x = h.entier(-4, 6); return { type: 'saisie', q: `$f(x) = ${a}x ${plus(b)}$. Quel est l’antécédent de ${n(a * x + b)} ?`, bon: x, aide: 'Résous une équation.', explique: `$${a}x = ${n(a * x)}$, donc $x = ${n(x)}$.` }; },
    h => { const a = h.entier(2, 6), b = h.entier(1, 9); return { type: 'saisie', q: `$f$ est affine, $f(0) = ${b}$ et $f(1) = ${a + b}$. Que vaut $f(5)$ ?`, bon: 5 * a + b, aide: 'De combien monte-t-on à chaque pas ?', explique: `$a = ${a}$ et $b = ${b}$ : $${a} \\times 5 + ${b} = ${5 * a + b}$.` }; },
    { type: 'saisie', q: 'Salle A : 30 € d’inscription puis 5 € la séance. Salle B : 8 € la séance. À partir de combien de séances les deux prix sont-ils **égaux** ?', bon: 10, unite: 'séances', aide: '$30 + 5x = 8x$', explique: '$3x = 30$, donc $x = 10$. Au-delà, la salle A est moins chère.' },
    { type: 'choix', q: 'Deux fonctions affines ont le **même** coefficient directeur et des ordonnées à l’origine différentes. Leurs droites sont…', choix: ['parallèles', 'perpendiculaires', 'sécantes', 'confondues'], bon: 0, aide: 'Elles ont la même pente.', explique: 'Elles montent pareil, sans jamais se rencontrer.' },
    { type: 'saisie', q: 'Une droite passe par (1 ; 5) et (3 ; 11). Quel est son **coefficient directeur** ?', bon: 3, aide: 'On avance de 2. De combien monte-t-on ?', explique: '(11 − 5) ÷ (3 − 1) = 6 ÷ 2 = 3.' },
  ],
};
