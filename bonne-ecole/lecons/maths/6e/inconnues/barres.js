import { tableau } from '../../../../js/schemas.js';
import { enBarre, blocs } from '../../_outils.js';
export default {
  but: 'Trouver un nombre caché à l’aide d’un schéma ou en remontant les calculs.',
  tuto: [
    { t: 'Dessiner l’énigme', texte: 'Léa a 5 billes **de plus** que Tom. À eux deux, ils en ont 23. Combien en a Tom ?\n\nOn ne connaît pas le nombre de Tom : on dessine une **barre**. Celle de Léa est la même, avec un morceau de 5 en plus.',
      schema: enBarre([['Tom', [[9, '?']]], ['Léa', [[9, '?'], [5, '5', 'jaune']]]], 'La barre de Tom, et celle de Léa qui a 5 de plus'),
      dit: 'Voici une énigme. Léa a cinq billes de plus que Tom. À eux deux, ils en ont vingt-trois. Combien Tom en a-t-il ? On ne le sait pas, alors on dessine une barre. Celle de Léa est pareille, avec un morceau de cinq en plus.' },
    { t: 'Lire le schéma', texte: 'Tout ensemble fait 23. On **enlève** le morceau de 5 : il reste deux barres égales, et $23 - 5 = 18$.\n\nUne barre vaut donc $18 \\div 2 = 9$.\n\nTom a ==9 billes== et Léa 14. Vérifions : $9 + 14 = 23$.',
      schema: enBarre([['23', [[9, '?'], [9, '?'], [5, '5', 'jaune']]]], 'Deux barres égales et un morceau de 5 font 23'),
      dit: 'Mettons tout bout à bout : cela fait vingt-trois. J’enlève le morceau de cinq, il reste dix-huit. Dix-huit, c’est deux barres égales. Donc une barre vaut neuf. Tom a neuf billes, Léa en a quatorze. Et on vérifie toujours : neuf plus quatorze, vingt-trois.' },
    { t: 'Trois fois plus', texte: 'Un livre coûte **3 fois plus** qu’un stylo. Ensemble, ils coûtent 12 €.\n\nLe schéma montre **4** barres égales pour 12 € : une barre vaut 3 €. Le stylo coûte 3 € et le livre 9 €.',
      schema: enBarre([['Stylo', [[3, '?']]], ['Livre', [[3, '?'], [3, '?'], [3, '?']]]], 'Une barre pour le stylo, trois pour le livre', 12),
      dit: 'Autre cas : un livre coûte trois fois plus qu’un stylo. Ensemble, douze euros. Une barre pour le stylo, trois barres pour le livre : quatre barres en tout. Attention, quatre et pas trois ! Une barre vaut trois euros. Le stylo coûte trois euros, le livre neuf.' },
    { t: 'Un programme de calcul', texte: 'On suit les étapes dans l’ordre. Avec 4 au départ : $4 \\times 3 = 12$, puis $12 + 2 = 14$.',
      schema: blocs([['e', 'Choisir un nombre'], ['v', 'Multiplier par 3'], ['v', 'Ajouter 2']]),
      dit: 'Voici un programme de calcul. On suit les étapes dans l’ordre. Je choisis quatre. Je multiplie par trois : douze. J’ajoute deux : quatorze. Facile dans ce sens !' },
    { t: 'Remonter le programme', texte: 'Et si on connaît l’arrivée, 20, mais pas le départ ? On remonte **de la fin vers le début**, avec l’opération contraire.\n\n$20 - 2 = 18$, puis $18 \\div 3 = 6$. On était parti de ==6==.',
      schema: tableau([['À l’aller', 'Au retour'], ['ajouter', 'soustraire'], ['multiplier', 'diviser']]),
      dit: 'Et dans l’autre sens ? On est arrivé à vingt, mais d’où est-on parti ? On remonte le programme, de la fin vers le début, et on fait le contraire. On avait ajouté deux, j’enlève deux : dix-huit. On avait multiplié par trois, je divise par trois : six. On était parti de six !' },
  ],
  retenir: ['Une **barre** représente un nombre qu’on ne connaît pas encore. Des barres égales représentent le même nombre.', 'Pour remonter un programme de calcul, on part **de la fin** et on fait les opérations **contraires**.', 'On vérifie toujours la réponse dans l’énoncé.'],
  exos: [
    h => { const a = h.entier(4, 12), d = h.entier(3, 9); return { type: 'saisie', q: 'Combien vaut **une barre bleue** ?', schema: enBarre([[String(2 * a + d), [[8, '?'], [8, '?'], [4, d, 'jaune']]]], `Deux barres égales et ${d} font ${2 * a + d}`), bon: a, aide: `Enlève d’abord le morceau de ${d}.`, explique: `${2 * a + d} − ${d} = ${2 * a}, puis ${2 * a} ÷ 2 = ${a}.` }; },
    h => { const x = h.entier(3, 9), m = h.entier(2, 5), b = h.entier(2, 9); return { type: 'saisie', q: `Je choisis ${x}. Quel résultat donne ce programme ?`, schema: blocs([['e', 'Choisir un nombre'], ['v', `Multiplier par ${m}`], ['v', `Ajouter ${b}`]]), bon: x * m + b, aide: 'Suis les étapes dans l’ordre.', explique: `${x} × ${m} = ${x * m}, puis ${x * m} + ${b} = ${x * m + b}.` }; },
    h => { const x = h.entier(3, 12), b = h.entier(2, 9); return { type: 'saisie', q: `Je pense à un nombre. Je le double, puis j’ajoute ${b}. J’obtiens ${2 * x + b}. Quel est mon nombre ?`, bon: x, aide: `Commence par enlever ${b}.`, explique: `${2 * x + b} − ${b} = ${2 * x}, et la moitié de ${2 * x} est ${x}.` }; },
    { type: 'ordre', q: 'Pour remonter ce programme, remets les étapes dans l’ordre.\n\n*Multiplier par 5, puis soustraire 3.*', bon: ['partir du résultat', 'ajouter 3', 'diviser par 5'], aide: 'La dernière étape de l’aller est la première du retour.', explique: 'On défait d’abord « soustraire 3 » en ajoutant 3, puis « multiplier par 5 » en divisant par 5.' },
    h => { const x = h.entier(5, 15), k = h.entier(2, 4); return { type: 'saisie', q: `Un pull coûte ${k} fois plus cher qu’un bonnet. Ensemble, ils coûtent ${x * (k + 1)} €. Quel est le prix du bonnet ?`, unite: '€', bon: x, aide: `Une barre pour le bonnet, ${k} pour le pull. Combien de barres en tout ?`, explique: `Il y a ${k + 1} barres égales : ${x * (k + 1)} ÷ ${k + 1} = ${x} €.` }; },
    { type: 'choix', q: 'Sara a 8 € de moins que Nino. Ensemble ils ont 30 €. Quel schéma convient ?', choix: ['Sara : une barre. Nino : la même barre et 8 de plus', 'Nino : une barre. Sara : la même barre et 8 de plus', 'Sara : une barre. Nino : 8 barres'], bon: 0, aide: 'Si Sara a moins, c’est Nino qui a plus.', explique: 'Nino a 8 € de plus que Sara. Ensuite : (30 − 8) ÷ 2 = 11. Sara a 11 €, Nino 19 €.' },
    { type: 'saisie', q: 'Trois nombres entiers **qui se suivent** ont pour somme 36. Quel est le plus petit ?', bon: 11, aide: 'Dessine une barre, puis la même avec 1 en plus, puis avec 2 en plus.', explique: 'Trois barres et 1 + 2 = 3 font 36. Donc trois barres font 33, et une barre 11 : 11 + 12 + 13 = 36.' },
    h => { const x = h.entier(2, 9), a = h.entier(1, 6), m = h.entier(2, 5); return { type: 'saisie', q: `Ce programme a donné ${(x + a) * m}. De quel nombre est-on parti ?`, schema: blocs([['e', 'Choisir un nombre'], ['v', `Ajouter ${a}`], ['v', `Multiplier par ${m}`]]), bon: x, aide: 'Commence par défaire la dernière étape.', explique: `${(x + a) * m} ÷ ${m} = ${x + a}, puis ${x + a} − ${a} = ${x}.` }; },
    { type: 'choix', q: '2 croissants et 1 jus coûtent 5 €. 2 croissants et 3 jus coûtent 9 €. Combien coûte un jus ?', choix: ['2 €', '1 €', '4 €', '3 €'], bon: 0, aide: 'Qu’est-ce qui a changé entre les deux achats ?', explique: 'Il y a 2 jus de plus, et 4 € de plus. Un jus coûte donc 2 €, et un croissant 1,50 €.' },
  ],
};
