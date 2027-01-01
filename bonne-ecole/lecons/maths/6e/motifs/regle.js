import { tableau } from '../../../../js/schemas.js';
import { fig, P, T } from '../../_outils.js';
// Trois étapes d'un motif, en petits carrés. f(k) rend les cases [x, y] de l'étape k.
const motif = (f, alt, noms = [1, 2, 3], c = 19) => { let x = 6; const s = [], m = noms.map(f), H = Math.max(...m.flat().map(q => q[1])) + 1; m.forEach((l, i) => { const w = Math.max(...l.map(q => q[0])) + 1; for (const [a, b] of l) s.push(P([[x + a * c, (H - b - 1) * c + 4], [x + a * c + c, (H - b - 1) * c + 4], [x + a * c + c, (H - b) * c + 4], [x + a * c, (H - b) * c + 4]])); s.push(T(x + w * c / 2, H * c + 26, 'Étape ' + noms[i])); x += Math.max(w * c, 58) + 22; }); return fig(Math.max(x - 16, 200), H * c + 32, s, alt); };
const L1 = k => [...[...Array(k + 1)].map((_, i) => [i, 0]), ...[...Array(k)].map((_, i) => [0, i + 1])];
const T1 = k => [...[...Array(k)].map((_, i) => [1, i]), ...[0, 1, 2].map(i => [i, k])];
const E1 = k => [...Array(k)].flatMap((_, i) => [...Array(i + 1)].map((_, j) => [i, j]));
export default {
  but: 'Trouver la règle d’une suite de motifs et prévoir n’importe quelle étape.',
  tuto: [
    { t: 'Un motif qui grandit', texte: 'Chaque étape est construite de la même façon. Compte les carrés : **3**, puis **5**, puis **7**.\n\nOn ajoute **2 carrés** à chaque étape : un à droite, un en haut.', schema: motif(L1, 'Des équerres de 3, 5 et 7 carrés'),
      dit: 'Regarde ce motif. Il grandit toujours de la même façon. Compte les carrés : trois, puis cinq, puis sept. À chaque étape, on en ajoute deux : un à droite, et un en haut. On a trouvé la régularité.' },
    { t: 'Étape après étape', texte: 'Pour connaître la suite, on continue d’ajouter 2.',
      schema: tableau([['Étape', 'Carrés'], ['1', '3'], ['2', '5'], ['3', '7'], ['4', '9'], ['5', '==11==']]),
      dit: 'Pour trouver les étapes suivantes, il suffit de continuer. Étape quatre, neuf carrés. Étape cinq, onze carrés. Mais si je te demande l’étape cent ? Ajouter deux, cent fois, ce serait bien trop long !' },
    { t: 'Voir la structure', texte: 'Regarde l’équerre de l’étape 3 : **un carré dans le coin**, et **deux branches de 3**.\n\n$1 + 2 \\times 3 = 7$\n\nÀ l’étape 100 : deux branches de 100 et le coin.\n\n$1 + 2 \\times 100 = 201$', schema: motif(L1, 'L’étape 3 : un coin et deux branches de 3 carrés', [3]),
      dit: 'Il vaut mieux regarder comment le motif est construit. À l’étape trois, je vois un carré dans le coin, et deux branches de trois carrés. Alors à l’étape cent, il y aura deux branches de cent, plus le coin. Deux cent un carrés ! On a trouvé sans compter.' },
    { t: 'Dire la règle', texte: 'La règle, avec des mots :\n\n==nombre de carrés = 2 × numéro de l’étape + 1==\n\nOn la **teste** sur une étape connue : étape 2, $2 \\times 2 + 1 = 5$. C’est bien ça !',
      dit: 'On peut maintenant dire la règle avec des mots. Le nombre de carrés, c’est deux fois le numéro de l’étape, plus un. Et on la teste sur une étape connue. Étape deux : deux fois deux, plus un, cinq. C’est bien ça !' },
    { t: 'Attention aux motifs qui accélèrent', texte: 'Ici, on ajoute 2, puis 3, puis 4 : on n’ajoute **pas toujours pareil**. Regarde bien avant de conclure.\n\n1, puis $1 + 2 = 3$, puis $1 + 2 + 3 = 6$.', schema: motif(E1, 'Des escaliers de 1, 3 et 6 carrés'),
      dit: 'Attention, tous les motifs n’avancent pas au même rythme. Voici un escalier. Un carré, puis trois, puis six. On a ajouté deux, puis trois. La prochaine fois, on ajoutera quatre. Regarde toujours plusieurs étapes avant de conclure.' },
  ],
  retenir: ['On cherche ce qui **change** et ce qui **reste** d’une étape à l’autre.', 'Une bonne règle donne le nombre **directement** à partir du numéro de l’étape.', 'On teste toujours sa règle sur une étape connue.'],
  exos: [
    { type: 'saisie', q: 'Combien de carrés y aura-t-il à l’étape **4** ?', schema: motif(T1, 'Des T de 4, 5 et 6 carrés'), bon: 7, aide: 'Combien de carrés ajoute-t-on à chaque fois ?', explique: '4, 5, 6 : on ajoute 1 à chaque étape. À l’étape 4, il y en a 7.' },
    { type: 'choix', q: 'Pour ce même motif, quelle est la règle ?', schema: motif(T1, 'Des T de 4, 5 et 6 carrés'), choix: ['numéro de l’étape + 3', '3 × numéro de l’étape', '4 × numéro de l’étape', 'numéro de l’étape + 4'], bon: 0, aide: 'La barre du haut a toujours 3 carrés.', explique: 'La barre du haut compte 3 carrés, le pied en compte autant que le numéro de l’étape.' },
    h => { const a = h.entier(1, 5), r = h.entier(3, 7); return { type: 'saisie', q: `Une suite commence par ${a}, ${a + r}, ${a + 2 * r}, ${a + 3 * r}… Quel est le nombre suivant ?`, bon: a + 4 * r, aide: 'De combien avance-t-on à chaque fois ?', explique: `On ajoute ${r} à chaque fois : ${a + 3 * r} + ${r} = ${a + 4 * r}.` }; },
    { type: 'saisie', q: 'Une frise se répète : rouge, bleu, vert, rouge, bleu, vert… De quelle couleur est la **30e** case ?', clavier: 'texte', bon: ['vert', 'verte', 'verts'], aide: 'Le motif compte 3 couleurs. 30 est-il dans la table de 3 ?', explique: 'La 3e, la 6e, la 9e case sont vertes : toutes les cases de la table de 3. 30 en fait partie.' },
    { type: 'saisie', q: 'Avec la règle « 2 × numéro de l’étape + 1 », combien y a-t-il de carrés à l’étape **50** ?', bon: 101, aide: 'Remplace le numéro de l’étape par 50.', explique: '2 × 50 + 1 = 101.' },
    { type: 'saisie', q: 'Voici un escalier. Combien de carrés à l’étape **5** ?', schema: motif(E1, 'Des escaliers de 1, 3 et 6 carrés'), bon: 15, aide: 'On ajoute 4, puis 5.', explique: '1 + 2 + 3 + 4 + 5 = 15.' },
    { type: 'saisie', q: 'On aligne des tables carrées, collées l’une à l’autre. 1 table : 4 places. 2 tables : 6 places. 3 tables : 8 places. Combien de places pour **10 tables** ?', bon: 22, aide: 'Chaque table a 2 places sur les côtés. Et aux deux bouts ?', explique: '2 places par table et 2 aux bouts : 2 × 10 + 2 = 22.' },
    { type: 'choix', q: 'Avec la règle « 2 × numéro de l’étape + 1 », quelle étape compte **41** carrés ?', choix: ['20', '21', '40', '83'], bon: 0, aide: 'Remonte la règle : enlève 1, puis…', explique: '41 − 1 = 40, et 40 ÷ 2 = 20.' },
    { type: 'choix', q: 'Un motif compte 2 carrés, puis 4, puis 8, puis 16. Que fait-on à chaque étape ?', choix: ['On double', 'On ajoute 2', 'On ajoute 4', 'On ajoute 8'], bon: 0, aide: 'Essaie « ajouter 2 » : 2, 4, 6… Est-ce que ça marche ?', explique: '2 × 2 = 4, 4 × 2 = 8, 8 × 2 = 16. Ajouter toujours le même nombre ne convient pas.' },
  ],
};
