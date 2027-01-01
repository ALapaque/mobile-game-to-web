import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Calculer une vitesse, et rédiger le calcul comme un physicien.',
  tuto: [
    { t: 'L’éclair et le tonnerre', texte: 'Tu vois l’éclair tout de suite, mais le tonnerre arrive plus tard. La lumière est beaucoup plus rapide que le son.\n\nPour comparer des vitesses, il faut savoir les **calculer**.',
      dit: 'Un orage. Tu vois l’éclair tout de suite, mais le tonnerre n’arrive que quelques secondes après. C’est que la lumière va beaucoup plus vite que le son. Pour comparer des vitesses, apprenons à les calculer.' },
    { t: 'La relation', texte: '$v = \\frac{d}{t}$\n\n$v$ : la vitesse. $d$ : la distance. $t$ : la durée.\n\nC’est la distance parcourue pendant **une unité de temps** : une heure, ou une seconde.',
      dit: 'La vitesse est égale à la distance, divisée par la durée. On écrit : v égale d sur t. Cela donne la distance parcourue pendant une unité de temps, c’est-à-dire en une heure, ou en une seconde.' },
    { t: 'Rédiger le calcul', texte: 'Une gazelle parcourt 200 m en 8 s.\n\n1. La relation : $v = \\frac{d}{t}$\n\n2. Les valeurs : $v = \\frac{200}{8}$\n\n3. Le résultat et l’unité : $v = 25 \\text{ m/s}$',
      dit: 'Voici comment rédiger. Une gazelle parcourt deux cents mètres en huit secondes. Un : j’écris la relation. Deux : je remplace par les valeurs, deux cents divisé par huit. Trois : je donne le résultat avec son unité, vingt-cinq mètres par seconde. Trois lignes, toujours les mêmes.' },
    { t: 'Vitesse moyenne', texte: 'En voiture, tu freines, tu t’arrêtes, tu repars. En divisant la distance totale par la durée totale, tu trouves la **vitesse moyenne**.\n\nLe compteur, lui, donne la vitesse **à l’instant** où tu le lis.',
      dit: 'Pendant un trajet, la voiture freine, s’arrête, repart. Si tu divises la distance totale par la durée totale, tu obtiens la vitesse moyenne. Le compteur, lui, affiche la vitesse à un instant précis. Les deux sont rarement égales.' },
    { t: 'Des vitesses à connaître', texte: 'Quelques repères.',
      schema: tableau([['Qui ?', 'Vitesse'], ['marcheur', '1,4 m/s, soit 5 km/h'], ['sprinteur', '10 m/s'], ['son dans l’air', '340 m/s'], ['lumière dans le vide', '300 000 km/s']]),
      dit: 'Voici quelques repères. Un marcheur avance d’un mètre quarante chaque seconde. Un grand sprinteur, de dix mètres. Le son parcourt trois cent quarante mètres par seconde. Et la lumière, trois cent mille kilomètres en une seule seconde : plus de sept fois le tour de la Terre ! À toi de calculer.' },
  ],
  retenir: ['$v = \\frac{d}{t}$ : la distance divisée par la durée.', 'd en **m** et t en **s** : v en **m/s**. d en **km** et t en **h** : v en **km/h**.', 'Sur tout un trajet, on obtient une vitesse **moyenne**.'],
  exos: [
    { type: 'choix', q: 'Quelle est la bonne relation ?', choix: ['$v = \\frac{d}{t}$', '$v = \\frac{t}{d}$', '$v = d \\times t$', '$v = d - t$'], bon: 0, aide: 'Des km/h : des kilomètres par heure.', explique: 'La vitesse est une distance divisée par une durée.' },
    h => { const t = h.un([2, 4, 5, 10]), v = h.un([3, 6, 12, 15, 25]); return { type: 'saisie', q: `Un animal parcourt ${v * t} m en ${t} s. Calcule sa vitesse.`, unite: 'm/s', bon: v, aide: 'Divise la distance par la durée.', explique: `$v = \\frac{d}{t} = \\frac{${v * t}}{${t}} = ${v}$ m/s.` }; },
    h => { const t = h.un([2, 3, 4]), v = h.un([50, 75, 90, 110, 300]); return { type: 'saisie', q: `Un train parcourt ${v * t} km en ${t} h. Calcule sa vitesse moyenne.`, unite: 'km/h', bon: v, aide: 'Distance totale sur durée totale.', explique: `$v = \\frac{${v * t}}{${t}} = ${v}$ km/h.` }; },
    { type: 'paires', q: 'Relie chaque vitesse à son propriétaire.', paires: [['5 km/h', 'un marcheur'], ['340 m/s', 'le son'], ['300 000 km/s', 'la lumière'], ['10 m/s', 'un sprinteur']], aide: 'Rien ne va plus vite que la lumière.', explique: 'Marcheur 5 km/h, sprinteur 10 m/s, son 340 m/s, lumière 300 000 km/s.' },
    { type: 'ordre', q: 'Remets dans l’ordre la rédaction du calcul.', bon: ['$v = \\frac{d}{t}$', '$v = \\frac{120}{2}$', '$v = 60$ km/h'], aide: 'Relation, valeurs, résultat.', explique: 'On écrit d’abord la relation, puis les valeurs, puis le résultat avec l’unité.' },
    { type: 'choix', q: 'Nina fait 30 km à vélo en 2 h, dont une pause d’une demi-heure. Sa vitesse moyenne sur tout le trajet est de :', choix: ['15 km/h', '20 km/h', '12 km/h', '60 km/h'], bon: 0, aide: 'Durée totale : la pause compte.', explique: '$\\frac{30}{2} = 15$ km/h. La pause fait partie de la durée totale.' },
    { type: 'choix', q: 'Qui est le plus rapide ?', choix: ['Une autruche : 100 m en 5 s', 'Un cheval : 180 m en 10 s', 'Un lion : 66 m en 3 s', 'Un chien : 64 m en 4 s'], bon: 2, aide: 'Calcule chaque vitesse en m/s.', explique: 'Autruche 20 m/s, cheval 18 m/s, lion 22 m/s, chien 16 m/s.' },
    h => { const t = h.un([2, 3, 5, 10]); return { type: 'saisie', q: `Le son parcourt 340 m chaque seconde. Tu entends le tonnerre ${t} s après l’éclair. À quelle distance est l’orage ?`, unite: 'm', bon: 340 * t, aide: '340 m pour chaque seconde.', explique: `$340 \\times ${t} = ${n(340 * t)}$ m.` }; },
    h => { const a = h.un([100, 120, 150]), t = h.un([2, 3]), d = h.un([1, 2]); const D = a * t, T = t + d; const v = Math.round(D / T * 10) / 10; return { type: 'saisie', q: `Une voiture parcourt ${D} km. Elle part à 8 h et arrive à ${8 + T} h. Calcule sa vitesse moyenne, arrondie au dixième si besoin.`, unite: 'km/h', bon: n(v), aide: 'Quelle est la durée du trajet ?', explique: `Durée : $${8 + T} - 8 = ${T}$ h. Donc $v = \\frac{${D}}{${T}}$, soit environ ${n(v)} km/h.` }; },
  ],
};
