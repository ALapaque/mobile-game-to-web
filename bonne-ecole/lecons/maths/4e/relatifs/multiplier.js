import { tableau } from '../../../../js/schemas.js';
import { n, par } from '../../_outils.js';
export default {
  but: 'Multiplier et diviser des nombres relatifs.',
  tuto: [
    { t: 'Plusieurs dettes', texte: 'Trois amis te réclament chacun 5 €. Tu as 3 dettes de 5 € :\n\n$3 \\times (-5) = (-5) + (-5) + (-5) = -15$\n\nPositif fois négatif donne **négatif**.',
      dit: 'Trois amis te réclament chacun cinq euros. Trois fois moins cinq, cela fait moins quinze. Tu as quinze euros de dettes. Un positif multiplié par un négatif donne donc un négatif.' },
    { t: 'Et deux négatifs ?', texte: 'Regarde la suite des résultats :\n\n$2 \\times (-5) = -10$\n\n$1 \\times (-5) = -5$\n\n$0 \\times (-5) = 0$\n\n$(-1) \\times (-5) = ?$\n\nÀ chaque ligne, on ajoute 5. La suivante est donc **+5** !',
      dit: 'Et négatif fois négatif ? Regarde la suite : moins dix, moins cinq, zéro. À chaque ligne on monte de cinq. La ligne d’après, c’est donc plus cinq. Deux négatifs multipliés donnent un positif !' },
    { t: 'La règle des signes', texte: 'Même signe : résultat **positif**.\n\nSignes contraires : résultat **négatif**.\n\nEnsuite, on multiplie les distances à zéro.', schema: tableau([['×', '+', '−'], ['+', '+', '−'], ['−', '−', '+']]),
      dit: 'Voici la règle des signes. Deux signes pareils, c’est positif. Deux signes différents, c’est négatif. Décide le signe d’abord, puis multiplie les nombres sans t’occuper des signes.' },
    { t: 'Diviser, c’est pareil', texte: 'La règle est **la même** pour une division.\n\n$\\frac{-12}{4} = -3$\n\n$\\frac{-12}{-4} = 3$',
      dit: 'Bonne nouvelle : pour diviser, la règle est exactement la même. Moins douze divisé par quatre, moins trois. Moins douze divisé par moins quatre, plus trois.' },
    { t: 'Un long produit', texte: 'Compte les facteurs **négatifs** :\n\n- un nombre **pair** : le produit est positif ;\n- un nombre **impair** : le produit est négatif.\n\n$(-2) \\times (-3) \\times (-5) = -30$\n\nTrois facteurs négatifs : résultat négatif.',
      dit: 'Et quand il y a beaucoup de facteurs ? Compte les négatifs. Ils s’annulent deux par deux. S’il y en a un nombre pair, c’est positif. S’il en reste un tout seul, c’est négatif. Attention, cette règle ne marche pas pour les additions !' },
  ],
  retenir: ['Signes **pareils** : produit positif. Signes **contraires** : produit négatif.', 'Même règle pour la **division**.', 'Ces règles ne servent **pas** pour l’addition : $-2 + (-3) = -5$.'],
  exos: [
    { type: 'paires', q: 'Relie chaque calcul à son résultat.', paires: [['$(-6) \\times 2$', '−12'], ['$(-6) \\times (-2)$', '12'], ['$(-6) \\div 2$', '−3'], ['$(-6) \\div (-2)$', '3']], aide: 'Le signe d’abord.', explique: 'Signes pareils : positif. Signes contraires : négatif.' },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9); return { type: 'saisie', q: `Calcule $${-a} \\times ${b}$.`, bon: -a * b, aide: 'Un seul facteur est négatif.', explique: `${a} × ${b} = ${a * b}, et les signes sont contraires : ${n(-a * b)}.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9); return { type: 'saisie', q: `Calcule $(${-a}) \\times (${-b})$.`, bon: a * b, aide: 'Les deux facteurs ont le même signe.', explique: `Deux signes pareils : le produit est positif, ${a * b}.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9), s = h.signe(); return { type: 'saisie', q: `Calcule $\\frac{${n(-a * b)}}{${n(s * b)}}$.`, bon: -a * s, aide: 'Même règle que pour la multiplication.', explique: `${a * b} ÷ ${b} = ${a}, et les signes sont ${s < 0 ? 'pareils' : 'contraires'} : ${n(-a * s)}.` }; },
    { type: 'choix', q: 'Quel est le signe de $(-1) \\times (-2) \\times 3 \\times (-4) \\times (-5)$ ?', choix: ['Positif', 'Négatif'], bon: 0, fixe: 1, aide: 'Compte les facteurs négatifs.', explique: 'Il y a 4 facteurs négatifs, un nombre pair : le produit est positif.' },
    { type: 'choix', q: 'Un seul calcul donne un résultat **positif**. Lequel ?', choix: ['$(-7) \\times (-3)$', '$-7 + (-3)$', '$(-7) \\times 3$', '$-7 - 3$'], bon: 0, aide: 'Attention : additions et multiplications n’ont pas la même règle.', explique: '$(-7) \\times (-3) = 21$. Les autres valent −10, −21 et −10.' },
    h => { const a = h.entier(2, 9), b = h.entier(2, 6), c = h.entier(2, 6); return { type: 'saisie', q: `Calcule $${a} + (${-b}) \\times ${c}$.`, bon: a - b * c, aide: 'La multiplication est prioritaire.', explique: `$(${-b}) \\times ${c} = ${-b * c}$, puis $${a} + (${-b * c}) = ${a - b * c}$.` }; },
    h => { const a = h.entier(2, 6), b = h.entier(2, 5), c = h.entier(1, 9); return { type: 'saisie', q: `Calcule $(${-a}) \\times (${-b}) - ${c}$.`, bon: a * b - c, aide: 'Le produit d’abord.', explique: `$(${-a}) \\times (${-b}) = ${a * b}$, puis ${a * b} − ${c} = ${n(a * b - c)}.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9), s = h.signe(); return { type: 'saisie', q: `Trouve le nombre caché : $(${-a}) \\times ? = ${s * a * b}$`, bon: -s * b, aide: 'Quel signe faut-il pour obtenir ce résultat ?', explique: `$(${-a}) \\times ${par(-s * b)} = ${s * a * b}$.` }; },
  ],
};
