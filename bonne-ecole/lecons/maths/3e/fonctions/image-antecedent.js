import { tableau } from '../../../../js/schemas.js';
import { fig, P, T, V, n, plus } from '../../_outils.js';
const machine = (a, b, f = 'f') => fig(330, 90, [T(38, 52, a, 'bleu'), V(62, 46, 108, 46, ''), P([[112, 18], [218, 18], [218, 74], [112, 74]], 'jaune'), T(165, 52, f), V(222, 46, 268, 46, ''), T(296, 52, b, 'rouge')], `Une machine ${f} : on entre ${a}, il sort ${b}`);
export default {
  but: 'Comprendre f(x), calculer une image et un antécédent.',
  tuto: [
    { t: 'Une machine à nombres', texte: 'Une **fonction** est une machine : on entre un nombre $x$, il en sort **un seul**, noté $f(x)$.\n\nOn lit « f de x ».', schema: machine('x', 'f(x)'),
      dit: 'Une fonction, c’est une machine. Tu entres un nombre, elle le transforme, et il sort un seul résultat. On écrit f de x. Attention, ce n’est pas f multiplié par x ! C’est le nombre qui sort quand on entre x.' },
    { t: 'Calculer une image', texte: '$f(x) = 3x - 5$\n\nImage de 4 : on **remplace** $x$ par 4.\n\n$f(4) = 3 \\times 4 - 5 = 7$\n\n7 est l’**image** de 4.', schema: machine('4', '7', '3x − 5'),
      dit: 'La machine fait : fois trois, moins cinq. J’entre quatre : douze, moins cinq, sept. On dit que sept est l’image de quatre. Pour une image, c’est toujours la même chose : je remplace x.' },
    { t: 'Trouver un antécédent', texte: 'Quel nombre donne 16 ? On résout $f(x) = 16$.\n\n$3x - 5 = 16$\n\n$3x = 21$, donc $x = 7$\n\n7 est l’**antécédent** de 16.', schema: machine('?', '16', '3x − 5'),
      dit: 'À l’envers : seize est sorti de la machine. Qu’avait-on entré ? Il faut résoudre une équation. Trois x moins cinq égale seize. Donc sept. Sept est un antécédent de seize. Anté, comme avant : le nombre d’avant la machine.' },
    { t: 'Zéro, un ou plusieurs', texte: 'Un nombre a **une seule** image. Mais il peut avoir zéro, un ou plusieurs **antécédents**.\n\n$g(x) = x^2$ : 9 a deux antécédents, 3 et −3. Et −1 n’en a aucun.',
      dit: 'Il sort toujours un seul nombre. Mais deux entrées différentes peuvent donner la même sortie. Avec le carré, trois et moins trois donnent tous les deux neuf. Et moins un ne sort jamais !' },
    { t: 'Lire un tableau', texte: 'La première ligne donne les $x$, la deuxième leurs **images**.\n\n$f(2) = 5$. Et −1 a deux antécédents : 0 et 4.', schema: tableau([['$x$', '0', '2', '4', '6'], ['$f(x)$', '−1', '5', '−1', '3']]),
      dit: 'Dans un tableau, les x sont en haut, les images en bas. Je lis de haut en bas pour une image, de bas en haut pour un antécédent. Ici, moins un apparaît deux fois en bas : il a deux antécédents, zéro et quatre.' },
  ],
  retenir: ['$f(4) = 7$ : 7 est l’**image** de 4, et 4 est un **antécédent** de 7.', 'Image : on **remplace**. Antécédent : on **résout**.', 'Une seule image, mais zéro, un ou plusieurs antécédents.'],
  exos: [
    { type: 'choix', q: '$f(3) = 8$. Quelle phrase est juste ?', choix: ['8 est l’image de 3', '3 est l’image de 8', '8 est un antécédent de 3', '$f$ vaut 24'], bon: 0, aide: 'Entre parenthèses : ce qui entre.', explique: 'On entre 3, il sort 8. Et 3 est un antécédent de 8.' },
    h => { const a = h.entier(2, 6), b = h.signe() * h.entier(1, 9), x = h.entier(2, 9); return { type: 'saisie', q: `$f(x) = ${a}x ${plus(b)}$. Calcule $f(${x})$.`, bon: a * x + b, aide: `Remplace $x$ par ${x}.`, explique: `$${a} \\times ${x} ${plus(b)} = ${n(a * x + b)}$.` }; },
    h => { const x = h.entier(2, 9), b = h.entier(1, 9); return { type: 'saisie', q: `$g(x) = x^2 + ${b}$. Calcule $g(${-x})$.`, bon: x * x + b, aide: 'Un nombre négatif au carré est positif.', explique: `$(${-x})^2 + ${b} = ${x * x} + ${b} = ${x * x + b}$.` }; },
    h => { const a = h.entier(2, 6), b = h.entier(1, 9), x = h.entier(-5, 9); return { type: 'saisie', q: `$f(x) = ${a}x + ${b}$. Quel est l’**antécédent** de ${n(a * x + b)} ?`, bon: x, aide: `Résous $${a}x + ${b} = ${n(a * x + b)}$.`, explique: `$${a}x = ${n(a * x)}$, donc $x = ${n(x)}$.` }; },
    { type: 'choix', q: 'D’après ce tableau, quels sont les antécédents de 2 ?', schema: tableau([['$x$', '−3', '0', '2', '5'], ['$f(x)$', '2', '4', '−3', '2']]), choix: ['−3 et 5', '−3 seulement', '2', '4'], bon: 0, aide: 'Cherche 2 dans la ligne du bas.', explique: '$f(-3) = 2$ et $f(5) = 2$.' },
    { type: 'choix', q: 'Combien d’antécédents le nombre −4 a-t-il par la fonction qui à $x$ associe $x^2$ ?', choix: ['0', '1', '2'], fixe: 1, bon: 0, aide: 'Un carré peut-il être négatif ?', explique: 'Aucun carré n’est négatif.' },
    { type: 'choix', q: 'Choisir un nombre, le multiplier par 2, ajouter 7. Quelle fonction traduit ce programme ?', choix: ['$f(x) = 2x + 7$', '$f(x) = 2(x + 7)$', '$f(x) = 9x$', '$f(x) = x^2 + 7$'], bon: 0, aide: 'Suis les étapes avec $x$.', explique: '$x$, puis $2x$, puis $2x + 7$.' },
    { type: 'saisie', q: '$h(x) = (x - 4)(x + 6)$. Quel est l’antécédent **positif** de 0 ?', bon: 4, aide: 'Un produit est nul quand…', explique: '$x = 4$ ou $x = -6$. Le positif est 4.' },
    { type: 'saisie', q: 'Dans un tableur, la cellule B1 contient =3*A1−2. On écrit 10 dans A1. Que s’affiche-t-il en B1 ?', bon: 28, aide: 'A1 joue le rôle de $x$.', explique: '3 × 10 − 2 = 28.' },
  ],
};
