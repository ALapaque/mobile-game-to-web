import { py } from '../../_outils.js';
export default {
  but: 'Créer, parcourir et utiliser des listes en Python.',
  tuto: [
    { t: 'Une file de valeurs', texte: 'Une **liste** range plusieurs valeurs, entre crochets. Chaque case a un numéro, l’**indice**, qui commence à **0**.', schema: py('L = [7, 3, 9, 5]\nprint(L[0])    # 7\nprint(L[2])    # 9\nprint(len(L))  # 4'),
      dit: 'Une liste, c’est une file de casiers. Le premier casier porte le numéro zéro, pas un ! L de deux, c’est donc le troisième élément. Et len donne la longueur. Le dernier indice, c’est la longueur moins un.' },
    { t: 'Modifier, ajouter', texte: '**append** ajoute une valeur à la fin.', schema: py('L = [7, 3]\nL.append(8)   # [7, 3, 8]\nL[1] = 0      # [7, 0, 8]'),
      dit: 'On peut changer le contenu d’un casier, en écrivant L de un égale zéro. Et pour ajouter un casier au bout, on utilise append. C’est la façon la plus courante de construire une liste, petit à petit, dans une boucle.' },
    { t: 'Trois façons de créer', texte: '- En **extension** : on écrit tout.\n- Par **ajouts** successifs, dans une boucle.\n- En **compréhension** : une règle entre crochets.', schema: py('A = [0, 1, 4, 9]\n\nB = []\nfor k in range(4):\n    B.append(k**2)\n\nC = [k**2 for k in range(4)]'),
      dit: 'Ces trois listes sont identiques. La première, on écrit tout à la main. La deuxième se construit dans une boucle. La troisième tient en une ligne : k au carré, pour k allant de zéro à trois. Cela se lit presque comme du français.' },
    { t: 'Parcourir', texte: 'On peut parcourir les **éléments**, ou les **indices**.', schema: py('notes = [12, 15, 9]\n\ns = 0\nfor x in notes:\n    s = s + x\nprint(s / len(notes))  # 12.0\n\nfor i in range(len(notes)):\n    print(i, notes[i])'),
      dit: 'Pour calculer une somme, seuls les éléments comptent : for x in notes. Mais si tu as besoin de connaître la position, parcours les indices, avec range de la longueur. Choisis selon ta question.' },
    { t: 'Une suite dans une liste', texte: 'Les premiers termes de $u_0 = 2$ et $u_{n+1} = 3u_n - 1$.', schema: py('def termes(n):\n    u = 2\n    L = [u]\n    for k in range(n):\n        u = 3 * u - 1\n        L.append(u)\n    return L\n\nprint(termes(3))\n# [2, 5, 14, 41]'),
      dit: 'Une liste est parfaite pour garder les termes d’une suite. On range le premier, puis à chaque tour on calcule le suivant et on l’ajoute. Avec trois tours, on obtient quatre termes, car u zéro était déjà dedans.' },
  ],
  retenir: ['Le premier indice est **0**, le dernier est len(L) − 1.', '**append** ajoute à la fin.', 'Compréhension : [expression for k in range(n)].'],
  exos: [
    h => { const l = h.melange([2, 4, 5, 7, 8, 9]).slice(0, 5), i = h.entier(0, 4); return { type: 'saisie', q: `Que vaut L[${i}] ?`, schema: py(`L = [${l.join(', ')}]`), bon: l[i], aide: 'Le premier élément a l’indice 0.', explique: `L[${i}] est l’élément numéro ${i + 1} de la liste.` }; },
    { type: 'paires', q: 'L = [4, 8, 6]. Relie chaque écriture à sa valeur.', paires: [['L[0]', '4'], ['L[1]', '8'], ['len(L)', '3'], ['L[2]', '6']], aide: 'len donne la longueur.', explique: 'Trois éléments, d’indices 0, 1 et 2.' },
    { type: 'choix', q: 'Que contient [2*k for k in range(4)] ?', choix: ['0, 2, 4, 6', '2, 4, 6, 8', '0, 2, 4, 6, 8', '2, 2, 2, 2'], bon: 0, aide: 'range(4) donne 0, 1, 2, 3.', explique: 'On double chaque valeur de k.' },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('L = [5, 1]\nL.append(3)\nL[0] = 2\nprint(L[0] + L[2])'), bon: 5, aide: 'Écris la liste après chaque ligne.', explique: 'La liste devient [2, 1, 3], et 2 + 3 = 5.' },
    { type: 'saisie', q: 'Que renvoie f([3, 8, 2, 6]) ?', schema: py('def f(L):\n    m = L[0]\n    for x in L:\n        if x > m:\n            m = x\n    return m'), bon: 8, aide: 'm change quand on trouve plus grand.', explique: 'Cette fonction cherche le maximum.' },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('L = [k for k in range(20)\n     if k % 3 == 0]\nprint(len(L))'), bon: 7, aide: 'Les multiples de 3, de 0 à 19.', explique: '0, 3, 6, 9, 12, 15, 18 : sept nombres.' },
    { type: 'choix', q: 'Pourquoi ce programme provoque-t-il une erreur ?', schema: py('L = [10, 20, 30]\nprint(L[3])'), choix: ['Il n’y a pas d’indice 3', 'print n’accepte pas les listes', 'Il manque une boucle', '30 est trop grand'], bon: 0, aide: 'Quels sont les indices valables ?', explique: 'Trois éléments : indices 0, 1 et 2.' },
    { type: 'ordre', q: 'Construis la liste des 5 premiers termes de la suite $u_0 = 1$, $u_{n+1} = 2u_n$.', bon: ['u = 1', 'L = [u]', 'for k in range(4):', 'u = 2 * u', 'L.append(u)'], pieges: ['for k in range(5):'], aide: 'Le premier terme est déjà dans la liste.', explique: 'Il reste 4 termes à calculer : [1, 2, 4, 8, 16].' },
    { type: 'choix', q: 'Que calcule cette fonction ?', schema: py('# V : valeurs, P : probabilités\ndef g(V, P):\n    s = 0\n    for i in range(len(V)):\n        s = s + V[i] * P[i]\n    return s'), choix: ['une espérance', 'une variance', 'le nombre de valeurs', 'la plus grande probabilité'], bon: 0, aide: 'Valeur × probabilité, puis on ajoute.', explique: 'C’est la définition de l’espérance d’une variable aléatoire.' },
  ],
};
