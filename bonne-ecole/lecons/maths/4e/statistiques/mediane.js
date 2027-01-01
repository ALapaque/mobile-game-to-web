import { tableau } from '../../../../js/schemas.js';
import { barres, n, arr } from '../../_outils.js';
const tri = l => [...l].sort((a, b) => a - b), som = l => l.reduce((a, b) => a + b, 0);
export default {
  but: 'Comparer la moyenne et la médiane d’une série.',
  tuto: [
    { t: 'La moyenne trompe parfois', texte: 'Dans une petite entreprise, les salaires sont : 1 500 €, 1 600 €, 1 600 €, 1 700 €, 9 600 €.\n\nMoyenne : 16 000 ÷ 5 = **3 200 €**.\n\nPourtant, 4 personnes sur 5 gagnent bien moins !',
      dit: 'Dans cette entreprise, le salaire moyen est de trois mille deux cents euros. Impressionnant ! Sauf que quatre personnes sur cinq gagnent à peu près la moitié. Une seule très grosse valeur a tiré la moyenne vers le haut.' },
    { t: 'La médiane', texte: 'La **médiane** coupe la série **rangée** en deux moitiés : autant de valeurs avant qu’après.\n\n1 500 € ; 1 600 € ; **1 600 €** ; 1 700 € ; 9 600 €\n\nLa médiane est 1 600 €.',
      dit: 'Pour mieux décrire, on prend la médiane. Range les valeurs dans l’ordre, et prends celle du milieu. Il y en a autant avant qu’après. Ici, mille six cents euros. La grosse valeur ne la perturbe pas.' },
    { t: 'Nombre pair de valeurs', texte: 'Série rangée : 4 ; 7 ; 8 ; 12 ; 13 ; 20.\n\nDeux valeurs se partagent le milieu : 8 et 12. On prend leur **moyenne** :\n\n$\\frac{8 + 12}{2} = 10$',
      dit: 'Et s’il y a six valeurs ? Le milieu tombe entre la troisième et la quatrième. Alors on prend la moyenne des deux. Entre huit et douze, la médiane est dix.' },
    { t: 'Moyenne pondérée', texte: 'Quand une valeur revient plusieurs fois, on la multiplie par son **effectif**.\n\n$\\frac{10 \\times 2 + 12 \\times 5 + 15 \\times 3}{10} = 12,5$', schema: tableau([['Note', '10', '12', '15'], ['Effectif', '2', '5', '3']]),
      dit: 'Dans un tableau, chaque valeur compte autant de fois que son effectif. Deux fois dix, cinq fois douze, trois fois quinze. Et on divise par le nombre total d’élèves, dix. Pas par trois !' },
    { t: 'Que dit chacune ?', texte: '- **Moyenne** : la valeur de chacun si tout était partagé également.\n- **Médiane** : au moins la moitié des valeurs sont en dessous ou égales, au moins la moitié au-dessus ou égales.\n\nComparer les deux apprend beaucoup.',
      dit: 'Retiens bien la différence. La moyenne, c’est le partage équitable. La médiane, c’est la personne du milieu. Si elles sont très éloignées, c’est qu’il y a des valeurs extrêmes. Un bon réflexe quand tu lis un journal !' },
  ],
  retenir: ['Médiane : la valeur **du milieu**, une fois la série **rangée**.', 'Nombre pair de valeurs : **moyenne des deux** du milieu.', 'Une valeur extrême change la moyenne, mais presque pas la médiane.'],
  exos: [
    h => { const l = h.melange([3, 5, 6, 8, 9, 11, 14, 17, 19]).slice(0, 5), t = tri(l); return { type: 'saisie', q: `Quelle est la **médiane** de cette série ? ${l.join(' ; ')}`, bon: t[2], aide: 'Range d’abord les valeurs.', explique: `Rangée : ${t.join(' ; ')}. Celle du milieu est ${t[2]}.` }; },
    { type: 'ordre', q: 'Comment trouver une médiane ?', bon: ['Ranger les valeurs', 'Compter les valeurs', 'Chercher le milieu', 'Lire la valeur à cette place'], aide: 'On ne cherche jamais dans une série en désordre.', explique: 'Ranger est l’étape que l’on oublie le plus souvent.' },
    h => { const a = h.entier(2, 6), b = a + h.entier(1, 3), c = b + 2 * h.entier(1, 4), d = c + h.entier(1, 5); return { type: 'saisie', q: `Série déjà rangée : ${a} ; ${b} ; ${c} ; ${d}. Quelle est la médiane ?`, bon: (b + c) / 2, aide: 'Il y a deux valeurs au milieu.', explique: `(${b} + ${c}) ÷ 2 = ${n((b + c) / 2)}.` }; },
    h => { const e = h.un([[2, 5, 3], [4, 4, 2], [1, 6, 3], [3, 2, 5]]), v = [8, 12, 16], s = som(e.map((x, i) => x * v[i])); return { type: 'saisie', q: 'Calcule la note moyenne.', schema: tableau([['Note', ...v.map(String)], ['Effectif', ...e.map(String)]]), bon: arr(s / 10), aide: 'Multiplie chaque note par son effectif, puis divise par 10.', explique: `${e.map((x, i) => `${v[i]} × ${x}`).join(' + ')} = ${s}, puis ${s} ÷ 10 = ${n(s / 10)}.` }; },
    { type: 'choix', q: 'Série : 10 ; 11 ; 12 ; 13 ; 14. On remplace 14 par 94. Que se passe-t-il ?', choix: ['La moyenne change, pas la médiane', 'La médiane change, pas la moyenne', 'Les deux changent', 'Rien ne change'], bon: 0, aide: 'Quelle est la valeur du milieu, avant et après ?', explique: 'La médiane reste 12. La moyenne passe de 12 à 28.' },
    { type: 'saisie', q: 'Ce diagramme montre le nombre d’enfants dans 9 familles. Quel est le nombre **médian** d’enfants ?', schema: barres([['0', 1], ['1', 2], ['2', 4], ['3', 2]], 1, '1 famille sans enfant, 2 avec un enfant, 4 avec deux, 2 avec trois', { titre: 'familles' }), bon: 2, aide: 'Écris les 9 valeurs rangées. Quelle est la 5e ?', explique: '0 ; 1 ; 1 ; 2 ; **2** ; 2 ; 2 ; 3 ; 3. La 5e valeur est 2.' },
    { type: 'saisie', q: 'Après 4 contrôles, Maé a 12 de moyenne. Quelle note lui faut-il au 5e pour atteindre **13** de moyenne ?', bon: 17, aide: 'Quel est le total des points pour 13 de moyenne sur 5 contrôles ?', explique: 'Il faut 13 × 5 = 65 points. Il y en a déjà 12 × 4 = 48. Il manque 17.' },
    { type: 'choix', q: 'La médiane des notes de la classe est 11. Que peut-on dire ?', choix: ['Au moins la moitié a 11 ou plus', 'La moyenne est 11', 'Quelqu’un a forcément eu 11', 'Tout le monde a la moyenne'], bon: 0, aide: 'La médiane partage la classe en deux.', explique: 'Attention, personne n’a forcément eu 11 : ce peut être la moyenne de 10 et 12.' },
  ],
};
