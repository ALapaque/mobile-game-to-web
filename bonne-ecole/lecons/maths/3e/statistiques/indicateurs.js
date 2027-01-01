import { tableau } from '../../../../js/schemas.js';
import { barres, n, arr } from '../../_outils.js';
const tri = l => [...l].sort((a, b) => a - b), som = l => l.reduce((a, b) => a + b, 0);
export default {
  but: 'Résumer une série : moyenne, médiane, étendue, histogramme.',
  tuto: [
    { t: 'Deux archers', texte: 'Yanis : 4 ; 5 ; 5 ; 5 ; 6.\n\nZoé : 1 ; 2 ; 5 ; 8 ; 9.\n\nMême moyenne : **5**. Même médiane : **5**. Pourtant, Yanis est bien plus **régulier** !',
      dit: 'Deux archers ont tous les deux cinq de moyenne, et cinq de médiane. Ont-ils le même niveau ? Regarde bien : Yanis tire toujours autour de cinq. Zoé fait tantôt un, tantôt neuf. Il manque une information : la dispersion.' },
    { t: 'L’étendue', texte: '**Étendue** = plus grande valeur − plus petite valeur.\n\nYanis : 6 − 4 = **2**.\n\nZoé : 9 − 1 = **8**.\n\nPlus l’étendue est petite, plus les valeurs sont resserrées.',
      dit: 'L’étendue mesure l’écart entre les deux extrêmes. Deux pour Yanis, huit pour Zoé. Plus elle est petite, plus la série est régulière. C’est tout simple : la plus grande moins la plus petite.' },
    { t: 'Médiane dans un tableau', texte: 'Il y a 25 élèves. La médiane est la **13e** valeur, car 12 avant et 12 après.\n\nOn cumule les effectifs : 4, puis 11, puis 20. La 13e valeur est donc **2**.', schema: tableau([['Frères et sœurs', '0', '1', '2', '3'], ['Effectif', '4', '7', '9', '5'], ['Cumulé', '4', '11', '20', '25']]),
      dit: 'Dans un tableau, on ne peut pas tout écrire. Alors on cumule. Vingt-cinq élèves, donc la médiane est la treizième valeur. Les onze premiers ont zéro ou un. De la douzième à la vingtième, c’est deux. Donc la médiane est deux.' },
    { t: 'L’histogramme', texte: 'Pour des tailles, des durées, on regroupe en **classes** : de 150 à 160 cm, de 160 à 170 cm…\n\nDans un histogramme, les barres se **touchent**.', schema: barres([['150-160', 5], ['160-170', 12], ['170-180', 8]], 2, 'De 150 à 160 cm : 5 élèves. De 160 à 170 : 12. De 170 à 180 : 8', { titre: 'élèves' }).replace(/rect class="couleur" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"/g, (_, x, y, w) => `rect class="couleur" x="${arr(x - w * .28, 1)}" y="${y}" width="${arr(w * 1.56, 1)}" stroke="#fff"`),
      dit: 'Quand il y a trop de valeurs différentes, comme des tailles, on fait des groupes qu’on appelle des classes. Dans l’histogramme, les barres se touchent, car les tailles se suivent sans trou.' },
    { t: 'Moyenne avec des classes', texte: 'On fait comme si tout le monde était au **centre** de sa classe : 155, 165, 175.\n\n$\\frac{155 \\times 5 + 165 \\times 12 + 175 \\times 8}{25} = 166,2$\n\nC’est une valeur approchée.',
      dit: 'Pour estimer la moyenne avec des classes, on remplace chaque élève par le centre de sa classe. Cent cinquante-cinq, cent soixante-cinq, cent soixante-quinze. Puis on calcule une moyenne pondérée. Environ un mètre soixante-six.' },
  ],
  retenir: ['**Étendue** = maximum − minimum : elle mesure la dispersion.', 'Médiane : on **range**, ou on **cumule** les effectifs.', 'Avec des classes, on calcule avec les **centres**.'],
  exos: [
    h => { const l = h.melange([7, 9, 10, 12, 13, 15, 16, 18]).slice(0, 5); return { type: 'saisie', q: `Calcule l’**étendue** de cette série : ${l.join(' ; ')}`, bon: Math.max(...l) - Math.min(...l), aide: 'La plus grande moins la plus petite.', explique: `${Math.max(...l)} − ${Math.min(...l)} = ${Math.max(...l) - Math.min(...l)}.` }; },
    h => { const l = h.melange([7, 9, 10, 12, 13, 15, 16, 18]).slice(0, 7), t = tri(l); return { type: 'saisie', q: `Quelle est la **médiane** ? ${l.join(' ; ')}`, bon: t[3], aide: 'Range les 7 valeurs, prends la 4e.', explique: `${t.join(' ; ')} : la 4e est ${t[3]}.` }; },
    { type: 'paires', q: 'Relie chaque indicateur à ce qu’il mesure.', paires: [['moyenne', 'le partage équitable'], ['médiane', 'la valeur du milieu'], ['étendue', 'l’écart entre les extrêmes'], ['effectif', 'combien de fois']], aide: 'Une seule mesure la dispersion.', explique: 'Moyenne et médiane indiquent une position, l’étendue une dispersion.' },
    { type: 'saisie', q: 'Pointures de 21 élèves. Quelle est la pointure **médiane** ?', schema: tableau([['Pointure', '37', '38', '39', '40'], ['Effectif', '3', '6', '8', '4']]), bon: 39, aide: 'C’est la 11e valeur. Cumule les effectifs.', explique: '3 + 6 = 9 élèves chaussent 38 ou moins. De la 10e à la 17e valeur : 39.' },
    { type: 'saisie', q: 'Calcule la moyenne de cette série.', schema: tableau([['Valeur', '2', '5', '10'], ['Effectif', '3', '4', '1']]), bon: 4.5, aide: 'Il y a 8 valeurs en tout.', explique: '(2 × 3 + 5 × 4 + 10) ÷ 8 = 36 ÷ 8 = 4,5.' },
    { type: 'choix', q: 'Équipe A : moyenne 12, étendue 3. Équipe B : moyenne 12, étendue 14. Que peut-on dire ?', choix: ['A est plus régulière', 'B est plus régulière', 'B est meilleure', 'Elles sont identiques'], bon: 0, aide: 'Que mesure l’étendue ?', explique: 'Même niveau moyen, mais les résultats de A sont bien plus resserrés.' },
    { type: 'choix', q: 'On ajoute 2 points à toutes les notes d’un contrôle. Que devient l’étendue ?', choix: ['Elle ne change pas', 'Elle augmente de 2', 'Elle double', 'Elle augmente de 4'], bon: 0, aide: 'Que deviennent la plus grande et la plus petite ?', explique: 'Les deux extrêmes augmentent de 2, leur écart reste le même. La moyenne, elle, augmente de 2.' },
    { type: 'saisie', q: 'Durée de trajet : 10 élèves entre 0 et 10 min, 10 élèves entre 10 et 20 min. Estime la durée **moyenne**.', unite: 'min', bon: 10, aide: 'Les centres sont 5 et 15.', explique: '(5 × 10 + 15 × 10) ÷ 20 = 10 min.' },
    { type: 'saisie', q: 'Dans un tableur, les notes sont de B2 à B11. Combien de notes la formule =MOYENNE(B2:B11) prend-elle en compte ?', bon: 10, aide: 'De 2 à 11, les deux comprises.', explique: '11 − 2 + 1 = 10 cellules.' },
  ],
};
