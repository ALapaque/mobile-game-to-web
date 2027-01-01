import { tableau } from '../../../../js/schemas.js';
import { py } from '../../_outils.js';
export default {
  but: 'Lire et écrire un programme Python simple.',
  tuto: [
    { t: 'Des variables', texte: 'Le signe = **range** une valeur dans une variable : c’est une affectation, pas une égalité.\n\n« x = x + 1 » veut dire : augmente x de 1.', schema: py('x = 5\nx = x + 1\nprint(x)   # affiche 6'),
      dit: 'En Python, le signe égal est une flèche vers la gauche. X égale x plus un : prends la valeur de x, ajoute un, et range le résultat dans x. En mathématiques, ce serait absurde. En programmation, c’est quotidien.' },
    { t: 'Les types', texte: 'Chaque valeur a un type.', schema: tableau([['Type', 'En Python', 'Exemple'], ['entier', 'int', '7'], ['décimal', 'float', '3.5'], ['texte', 'str', '"abc"'], ['vrai ou faux', 'bool', 'True']]),
      dit: 'Un entier, un nombre à virgule, un texte, un vrai ou faux : ce sont des types différents. En Python, la virgule s’écrit avec un point. Et attention : le texte sept, entre guillemets, n’est pas le nombre sept.' },
    { t: 'Les opérations', texte: 'Certaines écritures sont propres à Python.', schema: tableau([['Python', 'Sens', '17 et 5'], ['a ** b', 'puissance', '1419857'], ['a // b', 'quotient entier', '3'], ['a % b', 'reste', '2'], ['a == b', 'est-ce égal ?', 'False'], ['a != b', 'différent ?', 'True']]),
      dit: 'Deux étoiles pour une puissance. Deux barres pour le quotient entier, pourcent pour le reste. Et pour tester une égalité, il faut deux signes égal. Un seul, c’est une affectation : c’est l’erreur numéro un des débutants.' },
    { t: 'Si, sinon', texte: 'Les deux-points et le **décalage** (l’indentation) disent ce qui dépend de la condition.', schema: py('age = 15\nif age < 12:\n    prix = 5\nelif age < 18:\n    prix = 7\nelse:\n    prix = 10\nprint(prix)   # 7'),
      dit: 'If, si. Elif, sinon si. Else, sinon. Les lignes décalées vers la droite dépendent de la condition. En Python, le décalage n’est pas décoratif, il a un sens ! Quinze ans : pas moins de douze, mais moins de dix-huit. Sept euros.' },
    { t: 'Les boucles', texte: '**for** : on sait combien de fois. « range(5) » donne 0, 1, 2, 3, 4.\n\n**while** : tant qu’une condition est vraie.', schema: py('s = 0\nfor i in range(5):\n    s = s + i\nprint(s)      # 10\n\nn = 0\nwhile 2**n < 100:\n    n = n + 1\nprint(n)      # 7'),
      dit: 'La boucle for répète un nombre de fois connu. Attention, range cinq commence à zéro et s’arrête à quatre. La boucle while continue tant que la condition est vraie. Ici, elle cherche la première puissance de deux qui dépasse cent : deux puissance sept.' },
  ],
  retenir: ['Un seul signe égal **range** une valeur, deux signes égal **testent** une égalité.', 'L’**indentation** délimite les blocs.', '**range(n)** : de 0 à n − 1. **while** : tant que.'],
  exos: [
    h => { const a = h.entier(2, 9), b = h.entier(2, 9); return { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py(`a = ${a}\nb = a + ${b}\na = 2 * b\nprint(a)`), bon: 2 * (a + b), aide: 'Note les valeurs après chaque ligne.', explique: `b vaut ${a + b}, puis a vaut ${2 * (a + b)}.` }; },
    { type: 'paires', q: 'Relie chaque écriture Python à son sens.', paires: [['x // 2', 'le quotient par 2'], ['x % 2', 'le reste par 2'], ['x == 2', 'x vaut-il 2 ?'], ['x = 2', 'mettre 2 dans x'], ['x != 2', 'x différent de 2 ?']], aide: 'Un ou deux signes égal ?', explique: 'Le double égal pose une question.' },
    h => { const n = h.entier(4, 7), k = h.entier(2, 5); return { type: 'saisie', q: 'Que vaut **s** à la fin ?', schema: py(`s = 1\nfor i in range(${n}):\n    s = s + ${k}`), bon: 1 + n * k, aide: `La boucle tourne ${n} fois.`, explique: `1 + ${n} × ${k} = ${1 + n * k}.` }; },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('x = 14\nif x % 2 == 0:\n    x = x // 2\nelse:\n    x = 3 * x + 1\nprint(x)'), bon: 7, aide: '14 est-il pair ?', explique: 'Le reste par 2 est 0 : on prend la moitié.' },
    { type: 'choix', q: 'Combien de fois ce message s’affiche-t-il ?', schema: py('for i in range(3, 8):\n    print("Salut")'), choix: ['5 fois', '8 fois', '3 fois', '6 fois'], bon: 0, aide: 'i va de 3 à…', explique: 'i prend les valeurs 3, 4, 5, 6, 7 : la dernière borne est exclue.' },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('c = 1000\nn = 0\nwhile c > 300:\n    c = c / 2\n    n = n + 1\nprint(n)'), bon: 2, aide: '1000, 500, …', explique: '1000, puis 500, puis 250 : on s’arrête après 2 tours.' },
    { type: 'choix', q: 'Ce programme ne s’arrête **jamais**. Pourquoi ?', schema: py('x = 10\nwhile x > 0:\n    print(x)'), choix: ['x ne change pas dans la boucle', 'Il manque un else', 'print est interdit dans while', 'x devrait commencer à 0'], bon: 0, aide: 'La condition peut-elle devenir fausse ?', explique: 'x reste égal à 10. Il manque par exemple « x = x − 1 ».' },
    { type: 'ordre', q: 'Construis un programme qui calcule 1 + 2 + … + 10.', bon: ['s = 0', 'for i in range(1, 11):', 's = s + i', 'print(s)'], pieges: ['for i in range(10):'], aide: 'Il faut atteindre 10, et la borne finale est exclue.', explique: 'range(1, 11) va de 1 à 10. Le programme affiche 55.' },
    { type: 'saisie', q: 'Un capital de 100 € augmente de 50 % par an. Après combien d’années ce programme s’arrête-t-il ?', schema: py('c = 100\nn = 0\nwhile c < 300:\n    c = c * 1.5\n    n = n + 1\nprint(n)'), bon: 3, aide: '100, 150, 225…', explique: '100, 150, 225, 337,5 : trois ans.' },
  ],
};
