import { tableau } from '../../../../js/schemas.js';
import { fig, L, T, P, C } from '../../_outils.js';
// Une balance : ce qu'il y a sur chaque plateau ('x' ou un nombre)
const balance = (g, d, alt) => { const pl = (l, cx) => l.map((t, i) => { const x = cx + (i - (l.length - 1) / 2) * 34; return (t === 'x' ? P([[x - 14, 62], [x + 14, 62], [x + 14, 90], [x - 14, 90]], 'teinte') : C(x, 76, 14, 'jaune')) + T(x, 82, t); }).join(''); return fig(340, 150, [L(20, 92, 150, 92), L(190, 92, 320, 92), L(85, 92, 85, 104), L(255, 92, 255, 104), L(85, 104, 255, 104), P([[170, 104], [152, 142], [188, 142]], 'blanc'), pl(g, 85), pl(d, 255)], alt); };
export default {
  but: 'Trouver le nombre caché dans une égalité.',
  tuto: [
    { t: 'Une balance en équilibre', texte: 'Une **équation** est une égalité avec un nombre **inconnu**, souvent noté $x$.\n\n$x + 5 = 12$\n\nLa résoudre, c’est trouver la valeur de $x$ qui rend l’égalité vraie.', schema: balance(['x', '5'], ['12'], 'Une balance : x et 5 à gauche, 12 à droite'),
      dit: 'Une équation, c’est une balance en équilibre. À gauche, une boîte mystère x, et un poids de cinq. À droite, douze. Combien pèse la boîte ? Trouver ce nombre, c’est résoudre l’équation.' },
    { t: 'Enlever la même chose', texte: 'Si on enlève 5 **des deux côtés**, la balance reste en équilibre.\n\n$x + 5 - 5 = 12 - 5$\n\n$x = 7$', schema: balance(['x'], ['7'], 'Une balance : x à gauche, 7 à droite'),
      dit: 'Le secret : faire la même chose des deux côtés. J’enlève cinq à gauche, j’enlève cinq à droite. La balance reste en équilibre. Il reste x d’un côté, et sept de l’autre. Donc x vaut sept !' },
    { t: 'Partager', texte: '$3x = 24$ : trois boîtes identiques pèsent 24. On **divise** les deux côtés par 3.\n\n$x = 24 \\div 3 = 8$', schema: balance(['x', 'x', 'x'], ['24'], 'Une balance : trois x à gauche, 24 à droite'),
      dit: 'Autre cas : trois boîtes identiques pèsent vingt-quatre. Combien pèse une seule boîte ? On divise les deux côtés par trois. Une boîte pèse huit.' },
    { t: 'L’opération contraire', texte: 'Pour libérer $x$, on fait l’opération **contraire**.', schema: tableau([['Équation', 'On…', 'Solution'], ['$x + 9 = 15$', 'soustrait 9', '$x = 6$'], ['$x - 4 = 10$', 'ajoute 4', '$x = 14$'], ['$5x = 35$', 'divise par 5', '$x = 7$']]),
      dit: 'Pour libérer x, fais toujours l’opération contraire. On a ajouté neuf ? Soustrais neuf. On a soustrait quatre ? Ajoute quatre. On a multiplié par cinq ? Divise par cinq.' },
    { t: 'Vérifier, toujours', texte: 'On remet la solution dans l’équation de départ.\n\n$5x = 35$ avec $x = 7$ : $5 \\times 7 = 35$. C’est juste !\n\nUne équation vérifiée, c’est un point gagné à coup sûr.',
      dit: 'Le meilleur, avec les équations, c’est qu’on peut toujours vérifier. Remets ta solution à la place de x. Cinq fois sept, trente-cinq. C’est bon ! Prends cette habitude : c’est un point gagné à coup sûr.' },
  ],
  retenir: ['**Résoudre** une équation, c’est trouver la valeur de l’inconnue qui rend l’égalité vraie.', 'On fait **la même opération des deux côtés**.', 'On **vérifie** en remplaçant l’inconnue par la valeur trouvée.'],
  exos: [
    h => { const x = h.entier(3, 15), b = h.entier(2, 12); return { type: 'saisie', q: `Résous $x + ${b} = ${x + b}$. Combien vaut $x$ ?`, bon: x, aide: `Enlève ${b} des deux côtés.`, explique: `$x = ${x + b} - ${b} = ${x}$.` }; },
    h => { const x = h.entier(3, 12), a = h.entier(2, 9); return { type: 'saisie', q: `Résous $${a}x = ${a * x}$. Combien vaut $x$ ?`, bon: x, aide: `Divise les deux côtés par ${a}.`, explique: `$x = ${a * x} \\div ${a} = ${x}$.` }; },
    { type: 'choix', q: 'Le nombre 5 est-il solution de $3x - 4 = 11$ ?', choix: ['Oui : $3 \\times 5 - 4 = 11$', 'Non : $35 - 4 = 31$', 'On ne peut pas savoir'], bon: 0, aide: 'Remplace $x$ par 5, avec le signe ×.', explique: '15 − 4 = 11 : l’égalité est vraie.' },
    h => { const b = h.entier(2, 9), x = b + h.entier(2, 12); return { type: 'saisie', q: `Résous $x - ${b} = ${x - b}$. Combien vaut $x$ ?`, bon: x, aide: `Ajoute ${b} des deux côtés.`, explique: `$x = ${x - b} + ${b} = ${x}$.` }; },
    { type: 'paires', q: 'Relie chaque équation à sa solution.', paires: [['$x + 3 = 9$', '6'], ['$3x = 9$', '3'], ['$x - 3 = 9$', '12'], ['$2x = 9$', '4,5']], aide: 'Fais l’opération contraire.', explique: '9 − 3, 9 ÷ 3, 9 + 3 et 9 ÷ 2.' },
    { type: 'choix', q: 'Un rectangle de largeur 6 cm a une aire de 54 cm². Quelle équation donne sa longueur $x$ ?', choix: ['$6x = 54$', '$x + 6 = 54$', '$2x + 12 = 54$', '$54x = 6$'], bon: 0, aide: 'Aire = longueur × largeur.', explique: '$6 \\times x = 54$, donc $x = 9$ cm.' },
    { type: 'saisie', q: 'J’ai acheté 4 places de concert, toutes au même prix, pour 90 €. Quel est le prix d’une place ?', unite: '€', bon: 22.5, aide: '$4x = 90$', explique: '$x = 90 \\div 4 = 22,5$, soit 22,50 €.' },
    h => { const x = h.entier(3, 9), a = h.entier(2, 5), b = h.entier(2, 9); return { type: 'saisie', q: `Un cran plus loin : résous $${a}x + ${b} = ${a * x + b}$.`, bon: x, aide: `Enlève d’abord ${b} des deux côtés.`, explique: `$${a}x = ${a * x}$, puis $x = ${a * x} \\div ${a} = ${x}$.` }; },
    { type: 'saisie', q: 'Résous $x + 8 = 3$. Combien vaut $x$ ?', bon: -5, aide: 'Enlève 8 des deux côtés. Le résultat peut être négatif.', explique: '$x = 3 - 8 = -5$. Vérifions : $-5 + 8 = 3$.' },
  ],
};
