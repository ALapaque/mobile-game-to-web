import { n, circuit, graphe } from '../../_outils.js';
export default {
  but: 'Décrire un courant par ses porteurs de charge et modéliser une pile réelle.',
  tuto: [
    { t: 'Un flux de charges', texte: 'Le courant est un déplacement de **porteurs de charge** : **électrons** dans un métal, **ions** dans une solution.\n\n$I = \\frac{Q}{\\Delta t}$\n\n$Q$ en **coulombs**, $\\Delta t$ en **secondes**, $I$ en **ampères**.',
      dit: 'Le courant, c’est un flux de charges, comme le débit d’une rivière. Dans un fil, ce sont les électrons qui avancent. Dans une solution, ce sont les ions. L’intensité est la charge qui passe, divisée par la durée. Un ampère, c’est un coulomb par seconde.' },
    { t: 'La source idéale', texte: 'Une source **idéale** garderait une tension **constante**, quel que soit le courant demandé.\n\nMais mesure une vraie pile : sa tension **baisse** quand elle débite.',
      dit: 'Une pile idéale donnerait toujours la même tension. Mais une vraie pile, c’est différent. Plus on lui demande de courant, plus sa tension baisse. C’est pour cela que les phares faiblissent quand on démarre la voiture.' },
    { t: 'Le modèle', texte: 'On modélise une source réelle par une source **idéale** $E$ en série avec une résistance **interne** $r$ :\n\n$U = E - r \\times I$',
      schema: circuit([['S:E', 'R:r'], ['R:R']], 'Une source idéale E et sa résistance interne r, branchées sur une résistance R'),
      dit: 'On imagine donc qu’à l’intérieur de la pile se cache une petite résistance. On l’appelle la résistance interne. La tension disponible est celle de la source idéale, moins ce que perd cette résistance. U égale E moins r fois I.' },
    { t: 'La caractéristique', texte: 'Le graphique de $U$ selon $I$ est une droite qui **descend**.\n\nOrdonnée à l’origine : $E = 4,5 \\text{ V}$. Pente : $-r$.\n\nIci, U perd 1,5 V pour 1 A : $r = 1,5 \\text{ Ω}$.',
      schema: graphe({ x: [0, 1, 0.2], y: [0, 5, 1], nx: 'I (A)', ny: 'U (V)', courbes: [[[[0, 4.5], [1, 3]]]], points: [[0, 4.5, '']], alt: 'Une droite qui descend de 4,5 V pour 0 A à 3 V pour 1 A' }),
      dit: 'Sur un graphique, on lit tout. Quand le courant est nul, la tension est égale à E : ici, quatre virgule cinq volts. Et la pente de la droite donne la résistance interne. Entre zéro et un ampère, on perd un virgule cinq volt : r vaut un virgule cinq ohm. À toi !' },
  ],
  retenir: ['$I = \\frac{Q}{\\Delta t}$ : 1 A = 1 C par seconde.', 'Source réelle : $U = E - r \\times I$', 'E se lit quand **I = 0** ; r est l’opposé de la **pente**.'],
  exos: [
    { type: 'paires', q: 'Qui transporte le courant ?', paires: [['fil de cuivre', 'électrons'], ['eau salée', 'ions']], aide: 'Un métal a des électrons libres.', explique: 'Dans une solution, il n’y a pas d’électrons libres : ce sont les ions.' },
    h => { const I = h.un([0.5, 2, 0.2]), t = h.un([10, 60, 30]); return { type: 'saisie', q: `Un courant de ${n(I)} A passe pendant ${t} s. Quelle charge a circulé ?`, unite: 'C', bon: n(I * t), aide: '$Q = I \\times \\Delta t$.', explique: `$${n(I)} \\times ${t} = ${n(I * t)}$ C.` }; },
    h => { const E = h.un([4.5, 9, 12]), r = h.un([0.5, 1, 1.5]), I = h.un([0.2, 1, 2]); return { type: 'saisie', q: `Une pile a $E = ${n(E)}$ V et $r = ${n(r)}$ Ω. Elle débite ${n(I)} A. Quelle tension fournit-elle ?`, unite: 'V', bon: n(E - r * I), aide: '$U = E - r \\times I$.', explique: `$${n(E)} - ${n(r)} \\times ${n(I)} = ${n(E - r * I)}$ V.` }; },
    { type: 'choix', q: 'Un voltmètre branché seul sur une pile (I presque nul) mesure :', choix: ['E', 'r', '0 V', '$r \\times I$'], bon: 0, aide: 'Remplace I par 0.', explique: '$U = E - r \\times 0 = E$.' },
    { type: 'saisie', q: 'Lis la valeur de E sur cette caractéristique.', schema: graphe({ x: [0, 2, 0.5], y: [0, 10, 2], nx: 'I (A)', ny: 'U (V)', courbes: [[[[0, 8], [2, 6]]]], alt: 'Une droite qui descend de 8 V à 6 V pour 2 A' }), unite: 'V', bon: 8, aide: 'Où la droite coupe-t-elle l’axe vertical ?', explique: 'Pour I = 0, U = 8 V.' },
    { type: 'saisie', q: 'Et la résistance interne de cette source ?', schema: graphe({ x: [0, 2, 0.5], y: [0, 10, 2], nx: 'I (A)', ny: 'U (V)', courbes: [[[[0, 8], [2, 6]]]], alt: 'Une droite qui descend de 8 V à 6 V pour 2 A' }), unite: 'Ω', bon: 1, aide: 'De combien U baisse-t-elle pour 2 A ?', explique: '$r = \\frac{8 - 6}{2} = 1$ Ω.' },
    { type: 'choix', q: 'Une batterie est marquée 3 000 mAh. Quelle charge contient-elle ?', choix: ['10 800 C', '3 000 C', '180 C', '3 C'], bon: 0, aide: '3 A pendant 1 h.', explique: '$3 \\times 3600 = 10 800$ C.' },
    h => { const R = h.un([4, 8, 9]), r = 1, I = h.un([0.5, 1]); const E = (R + r) * I; return { type: 'saisie', q: `Une source ($E = ${n(E)}$ V, $r = 1$ Ω) alimente une résistance de ${R} Ω. Calcule l’intensité.`, unite: 'A', bon: n(I), aide: '$E - r \\times I = R \\times I$.', explique: `$I = \\frac{E}{R + r} = \\frac{${n(E)}}{${R + r}} = ${n(I)}$ A.` }; },
  ],
};
