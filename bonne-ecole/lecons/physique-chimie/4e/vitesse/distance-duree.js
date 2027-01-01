import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Utiliser v = d / t dans les trois sens.',
  tuto: [
    { t: 'Une relation, trois questions', texte: '$v = \\frac{d}{t}$ permet de trouver une vitesse. Mais aussi une distance, ou une durée :\n\n$d = v \\times t$\n\n$t = \\frac{d}{v}$',
      dit: 'Tu connais la relation : la vitesse est la distance divisée par la durée. Mais on peut la retourner. La distance, c’est la vitesse multipliée par la durée. Et la durée, c’est la distance divisée par la vitesse. Une seule relation, trois questions.' },
    { t: 'Trouver une distance', texte: 'Un TGV roule à 300 km/h pendant 2,5 h.\n\n$d = v \\times t$\n\n$d = 300 \\times 2,5 = 750 \\text{ km}$',
      dit: 'Un TGV roule à trois cents kilomètres par heure pendant deux heures et demie. Quelle distance parcourt-il ? J’écris : d égale v fois t. Trois cents fois deux virgule cinq : sept cent cinquante kilomètres. À peu près Paris Marseille.' },
    { t: 'Trouver une durée', texte: 'Le Soleil est à 150 000 000 km. La lumière va à 300 000 km/s.\n\n$t = \\frac{d}{v} = \\frac{150 000 000}{300 000} = 500 \\text{ s}$\n\n500 s, c’est 8 min 20 s.',
      dit: 'Combien de temps la lumière du Soleil met-elle pour arriver ? La durée, c’est la distance divisée par la vitesse. Cent cinquante millions de kilomètres, divisés par trois cent mille kilomètres par seconde : cinq cents secondes. Soit huit minutes et vingt secondes. Tu vois donc le Soleil tel qu’il était il y a huit minutes !' },
    { t: 'Accorder les unités', texte: 'Avant de calculer, vérifie que les unités vont ensemble.\n\nv en **km/h** : d en **km** et t en **h**.\n\nv en **m/s** : d en **m** et t en **s**.',
      schema: tableau([['On a', 'On convertit'], ['20 min, v en km/h', '$\\frac{20}{60}$ h'], ['1 h 15 min', '1,25 h'], ['2 km, v en m/s', '2 000 m']]),
      dit: 'Avant tout calcul, vérifie les unités. Si la vitesse est en kilomètres par heure, la distance doit être en kilomètres, et la durée en heures. Une heure quinze, c’est un virgule vingt-cinq heure. Si la vitesse est en mètres par seconde, il faut des mètres et des secondes.' },
    { t: 'La distance d’arrêt', texte: 'Une voiture ne s’arrête pas d’un coup.\n\ndistance d’arrêt = distance de **réaction** + distance de **freinage**\n\nÀ 50 km/h, pendant 1 s de réaction, elle parcourt déjà **14 m**.',
      dit: 'Une application qui sauve des vies. Avant de freiner, le conducteur met environ une seconde à réagir. À cinquante kilomètres par heure, la voiture parcourt déjà quatorze mètres pendant cette seconde ! Ensuite seulement, elle freine. Téléphone et alcool allongent encore ce temps. À toi !' },
  ],
  retenir: ['$d = v \\times t$ et $t = \\frac{d}{v}$', 'Les **unités** doivent aller ensemble : km, h et km/h, ou m, s et m/s.', 'Distance d’arrêt = distance de réaction + distance de freinage.'],
  exos: [
    { type: 'paires', q: 'Relie ce que l’on cherche à la bonne relation.', paires: [['la vitesse', '$\\frac{d}{t}$'], ['la distance', '$v \\times t$'], ['la durée', '$\\frac{d}{v}$']], aide: 'Pense aux unités : km/h × h = km.', explique: 'km/h multipliés par des h donnent des km : $d = v \\times t$.' },
    h => { const v = h.un([60, 80, 90, 120]), t = h.un([2, 3, 1.5, 2.5]); return { type: 'saisie', q: `Une voiture roule à ${v} km/h pendant ${n(t)} h. Quelle distance parcourt-elle ?`, unite: 'km', bon: n(v * t), aide: '$d = v \\times t$.', explique: `$d = v \\times t = ${v} \\times ${n(t)} = ${n(v * t)}$ km.` }; },
    h => { const v = h.un([5, 8, 10]), t = h.un([20, 30, 50]); return { type: 'saisie', q: `Un cycliste roule à ${v} m/s. Combien de secondes met-il pour parcourir ${v * t} m ?`, unite: 's', bon: t, aide: '$t = \\frac{d}{v}$.', explique: `$t = \\frac{d}{v} = \\frac{${v * t}}{${v}} = ${t}$ s.` }; },
    h => { const v = h.un([12, 60, 90, 120]), m = h.un([20, 15, 45, 10].filter(m => v * m % 60 === 0)); return { type: 'saisie', q: `Un véhicule roule à ${v} km/h pendant ${m} min. Quelle distance parcourt-il ?`, unite: 'km', bon: v * m / 60, aide: `${m} min, c’est $\\frac{${m}}{60}$ h.`, explique: `$d = ${v} \\times \\frac{${m}}{60} = ${v * m / 60}$ km.` }; },
    { type: 'choix', q: 'Un bus fait 20 km à 40 km/h. Combien de temps met-il ?', choix: ['30 min', '2 h', '20 min', '40 min'], bon: 0, aide: '$t = \\frac{d}{v}$, en heures.', explique: '$t = \\frac{20}{40} = 0,5$ h, soit 30 min.' },
    h => { const v = h.un([30, 50, 90, 130]), d = Math.round(v / 3.6); return { type: 'saisie', q: `Une voiture roule à ${v} km/h. Quelle distance parcourt-elle pendant 1 s de réaction ? Arrondis au mètre.`, unite: 'm', bon: d, aide: 'Convertis la vitesse en m/s : divise par 3,6.', explique: `$\\frac{${v}}{3,6} = ${n(v / 3.6, 1)}$, donc environ ${d} m en une seconde.` }; },
    { type: 'choix', q: 'À 50 km/h, sur route sèche : 14 m de réaction et 14 m de freinage. La distance d’arrêt est de :', choix: ['28 m', '14 m', '50 m', '196 m'], bon: 0, aide: 'On additionne.', explique: '$14 + 14 = 28$ m : presque trois bus mis bout à bout.' },
    h => { const t = h.un([2, 4, 6]); return { type: 'saisie', q: `Un sonar de bateau envoie un son vers le fond. L’écho revient après ${t} s. Dans l’eau, le son va à 1 500 m/s. Quelle est la profondeur ?`, unite: 'm', bon: 1500 * t / 2, aide: 'Le son fait l’aller **et** le retour.', explique: `Aller-retour : $1500 \\times ${t} = ${n(1500 * t)}$ m. Profondeur : la moitié, ${n(750 * t)} m.` }; },
    { type: 'choix', q: 'Alice part à 14 h 10 et roule 90 km à 60 km/h de moyenne. Elle arrive à :', choix: ['15 h 40', '15 h 60', '15 h 10', '16 h 10'], bon: 0, aide: 'Trouve la durée en heures, puis en h et min.', explique: '$t = \\frac{90}{60} = 1,5$ h, soit 1 h 30 min. 14 h 10 + 1 h 30 = 15 h 40.' },
  ],
};
