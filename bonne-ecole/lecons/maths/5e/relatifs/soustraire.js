import { droite, tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
const s = v => v < 0 ? `−${-v}` : `+${v}`, p = v => `(${s(v)})`;
export default {
  but: 'Soustraire un nombre relatif et simplifier une suite de calculs.',
  tuto: [
    { t: 'L’écart entre deux nombres', texte: 'De −2 à 5, il y a combien de pas ? **7**.\n\nOr $5 - (-2)$ cherche justement cet écart. Donc $5 - (-2) = 7$, c’est-à-dire $5 + 2$.', schema: droite({ de: -3, a: 6, points: [[-2, '']], sauts: [[-2, 5, '7']], alt: 'Un saut de −2 à 5' }),
      dit: 'Soustraire, c’est chercher un écart. Quel est l’écart entre moins deux et cinq ? Compte les pas : sept. Donc cinq moins moins deux, égale sept. C’est la même chose que cinq plus deux !' },
    { t: 'La règle', texte: 'Soustraire un nombre, c’est **ajouter son opposé**.\n\n$(+3) - (+8) = (+3) + (-8) = -5$\n\n$(-4) - (-6) = (-4) + (+6) = +2$',
      dit: 'D’où la règle, toute simple : soustraire un nombre, c’est ajouter son opposé. Trois moins huit, c’est trois plus moins huit. Moins quatre, moins moins six, c’est moins quatre plus six. Et additionner, tu sais déjà faire.' },
    { t: 'Écrire plus court', texte: 'On enlève les parenthèses en regardant les **deux signes** qui se suivent :', schema: tableau([['On voit', 'On écrit', 'Exemple'], ['+ (+', '+', '$5 + (+2) = 5 + 2$'], ['+ (−', '−', '$5 + (-2) = 5 - 2$'], ['− (+', '−', '$5 - (+2) = 5 - 2$'], ['− (−', '+', '$5 - (-2) = 5 + 2$']]),
      dit: 'On peut écrire plus court, en enlevant les parenthèses. Regarde les deux signes qui se suivent. S’ils sont pareils, écris plus. S’ils sont différents, écris moins. Moins suivi de moins, cela donne plus !' },
    { t: 'Un long calcul', texte: '$-3 + 8 - 5 + 2$\n\nOn regroupe les positifs, puis les négatifs :\n\n$(8 + 2) - (3 + 5) = 10 - 8 = 2$',
      dit: 'Et pour un long calcul ? Regroupe. D’un côté, ce que tu gagnes : huit et deux, dix. De l’autre, ce que tu perds : trois et cinq, huit. Dix moins huit, deux. C’est plus rapide, et on se trompe moins.' },
  ],
  retenir: ['Soustraire un nombre, c’est **ajouter son opposé** : $a - (-b) = a + b$.', 'Deux signes pareils qui se suivent donnent **+**, deux signes différents donnent **−**.', 'L’écart entre deux nombres, c’est **le plus grand moins le plus petit**.'],
  exos: [
    h => { const a = h.entier(1, 9), b = h.entier(1, 9); return { type: 'saisie', q: `$${p(a)} - ${p(-b)} =$`, bon: a + b, aide: 'Ajoute l’opposé.', explique: `${s(a)} + ${b} = ${n(a + b)}.` }; },
    h => { const a = h.entier(1, 6), b = a + h.entier(1, 8); return { type: 'saisie', q: `$${a} - ${b} =$`, bon: a - b, aide: `On part de ${a} et on descend de ${b}.`, explique: `On passe sous zéro : ${a} − ${b} = ${n(a - b)}.` }; },
    { type: 'paires', q: 'Relie chaque calcul à son écriture simplifiée.', paires: [['$7 + (-3)$', '$7 - 3$'], ['$7 - (-3)$', '$7 + 3$'], ['$-7 - (+3)$', '$-7 - 3$'], ['$-7 - (-3)$', '$-7 + 3$']], aide: 'Signes pareils : plus. Signes différents : moins.', explique: 'On ne touche pas au premier nombre, seulement aux deux signes qui se suivent.' },
    h => { const a = h.entier(1, 9), b = h.entier(1, 9); return { type: 'saisie', q: `$${p(-a)} - ${p(b)} =$`, bon: -a - b, aide: 'On est déjà sous zéro, et on descend encore.', explique: `−${a} − ${b} = ${n(-a - b)}.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9), c = h.entier(2, 9); return { type: 'saisie', q: `$-${a} + ${b} - ${c} =$`, bon: -a + b - c, aide: `Regroupe ce qu’on perd : ${a} et ${c}.`, explique: `${b} − (${a} + ${c}) = ${b} − ${a + c} = ${n(b - a - c)}.` }; },
    h => { const a = h.entier(3, 12), b = h.entier(5, 20); return { type: 'saisie', q: `La nuit, il fait −${a} °C. Le jour, il fait ${b} °C. Quel est l’**écart** de température ?`, unite: '°C', bon: a + b, aide: 'Le plus grand moins le plus petit.', explique: `$${b} - (-${a}) = ${b} + ${a} = ${a + b}$ °C.` }; },
    { type: 'choix', q: 'L’empereur Auguste est né en −63 et mort en 14. Il n’y a pas eu d’année 0. À quel âge environ est-il mort ?', choix: ['76 ans', '49 ans', '63 ans', '50 ans'], bon: 0, aide: 'Calcule $14 - (-63)$, puis pense à l’année qui manque.', explique: '$14 + 63 = 77$, et on enlève 1 car l’année 0 n’existe pas : environ 76 ans.' },
    { type: 'saisie', q: '$5 - (-2) + (-9) - (+1) =$', bon: -3, aide: 'Enlève d’abord les parenthèses.', explique: '5 + 2 − 9 − 1 = 7 − 10 = −3.' },
    { type: 'choix', q: 'Nina écrit $-8 - (-5) = -13$. Où est l’erreur ?', choix: ['Soustraire −5, c’est ajouter 5 : on trouve −3', 'Il fallait trouver 13', 'Il n’y a pas d’erreur'], bon: 0, aide: 'Regarde les deux signes qui se suivent.', explique: '$-8 - (-5) = -8 + 5 = -3$.' },
  ],
};
