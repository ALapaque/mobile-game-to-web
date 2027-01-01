import { tableau } from '../../../../js/schemas.js';
import { n, circuit } from '../../_outils.js';
const der = circuit([['G'], ['L:L1'], ['L:L2']], 'Une pile et deux lampes en dérivation');
export default {
  but: 'Mesurer une intensité et utiliser la loi des nœuds.',
  tuto: [
    { t: 'Un débit d’électrons', texte: 'Dans un fil, de minuscules grains se déplacent : les **électrons**. L’**intensité** dit s’il en passe beaucoup ou peu, comme le débit d’une rivière.\n\nOn la note $I$. Son unité est l’**ampère** (A).',
      dit: 'Dans un fil électrique, de minuscules grains se déplacent : les électrons. L’intensité du courant nous dit s’il en passe beaucoup ou peu. C’est un peu comme le débit d’une rivière. On la note avec un grand I, et on la mesure en ampères.' },
    { t: 'L’ampèremètre', texte: 'L’**ampèremètre** se branche **en série** : il faut **ouvrir** le circuit, car tout le courant doit le traverser.\n\nOn relie la borne **A** du côté +, la borne **COM** du côté −.',
      schema: circuit([['G'], ['A', 'L']], 'Une pile, un ampèremètre et une lampe dans une seule boucle'),
      dit: 'Pour mesurer l’intensité, on utilise un ampèremètre. Le courant doit le traverser. On ouvre donc le circuit, et on place l’ampèremètre dans la boucle, en série. On commence par le plus grand calibre, pour ne pas l’abîmer.' },
    { t: 'Milliampères', texte: 'Une petite lampe demande environ 0,2 A. On utilise souvent le **milliampère** :\n\n==1 A = 1 000 mA==',
      schema: tableau([['A', 'mA'], ['1', '1 000'], ['0,25', '250'], ['0,02', '20']]),
      dit: 'Les courants des petits circuits sont faibles. On utilise donc souvent le milliampère. Un ampère, c’est mille milliampères. Zéro virgule vingt-cinq ampère, c’est deux cent cinquante milliampères.' },
    { t: 'En série : partout la même', texte: 'Dans une boucle en série, l’intensité est **la même partout**, avant et après la lampe.\n\nLe courant n’est ==pas consommé== par la lampe !',
      dit: 'Beaucoup croient que la lampe mange une partie du courant. C’est faux ! Mets un ampèremètre avant la lampe, puis après : il affiche la même valeur. Dans un circuit en série, l’intensité est la même partout. Ce que la lampe utilise, c’est de l’énergie, pas du courant.' },
    { t: 'La loi des nœuds', texte: 'À un **nœud**, le courant se partage :\n\n$I = I_1 + I_2$\n\nCe qui arrive au nœud est égal à ce qui en repart.',
      schema: der,
      dit: 'En dérivation, le courant arrive à un nœud, et se partage entre les branches. Comme une rivière qui se sépare en deux bras. L’intensité qui arrive est égale à la somme des intensités qui repartent. C’est la loi des nœuds. À toi !' },
  ],
  retenir: ['L’**intensité** se mesure en **ampères** (A) avec un **ampèremètre** branché en **série**.', '1 A = 1 000 mA.', 'En **série**, l’intensité est la même partout.', 'En **dérivation** : $I = I_1 + I_2$ (loi des **nœuds**).'],
  exos: [
    { type: 'choix', q: 'Comment brancher un ampèremètre ?', choix: ['En série', 'En dérivation', 'Aux bornes de la pile seule', 'Peu importe'], bon: 0, aide: 'Le courant doit le traverser.', explique: 'On ouvre la boucle et on l’y insère. Branché directement aux bornes de la pile, il la mettrait en court-circuit.' },
    h => { const m = h.un([50, 120, 250, 400, 35]); return { type: 'saisie', q: `Convertis ${m} mA en ampères.`, unite: 'A', bon: n(m / 1000), aide: '1 000 mA = 1 A.', explique: `$\\frac{${m}}{1000} = ${n(m / 1000)}$ A.` }; },
    { type: 'choix', q: 'Avant la lampe, l’ampèremètre affiche 0,3 A. Après la lampe, il affiche :', schema: circuit([['G'], ['A', 'L', 'A']], 'Une pile, puis un ampèremètre, une lampe et un autre ampèremètre en série'), choix: ['0,3 A', 'moins de 0,3 A', '0 A', '0,6 A'], bon: 0, aide: 'La lampe consomme-t-elle le courant ?', explique: 'Dans un circuit en série, l’intensité est la même partout.' },
    h => { const a = h.un([0.2, 0.3, 0.15]), b = h.un([0.1, 0.25, 0.4]); return { type: 'saisie', q: `Dans L1 passe ${n(a)} A, dans L2 passe ${n(b)} A. Quelle intensité traverse la pile ?`, schema: der, unite: 'A', bon: n(a + b), aide: 'Loi des nœuds : on ajoute.', explique: `$I = I_1 + I_2$, soit $${n(a)} + ${n(b)} = ${n(a + b)}$ A.` }; },
    { type: 'paires', q: 'Relie.', paires: [['intensité', 'ampèremètre, en série'], ['tension', 'voltmètre, en dérivation'], ['température', 'thermomètre']], aide: 'Ampère va avec intensité.', explique: 'L’ampèremètre est traversé par le courant, le voltmètre se place aux bornes du dipôle.' },
    h => { const t = h.un([500, 800, 650]), a = h.un([200, 350, 120]); return { type: 'saisie', q: `La pile débite ${t} mA. L1 est traversée par ${a} mA. Quelle intensité traverse L2 ?`, schema: der, unite: 'mA', bon: t - a, aide: 'Le reste du courant passe dans L2.', explique: `$I_2 = I - I_1$, soit $${t} - ${a} = ${t - a}$ mA.` }; },
    { type: 'trous', q: 'Dans une boucle en série, on ajoute une lampe.', texte: 'L’intensité {diminue|augmente}. Elle est {la même partout|plus petite après la lampe}.', aide: 'Les lampes brillent-elles plus ou moins ?', explique: 'Une lampe de plus gêne davantage le courant : l’intensité baisse, et reste identique en tout point de la boucle.' },
    h => { const l = [h.un([2, 3]), h.un([8, 9]), h.un([5, 4])]; return { type: 'saisie', q: `Sur une multiprise, on branche une lampe (${l[0]} A), un radiateur (${l[1]} A) et un aspirateur (${l[2]} A). Quelle intensité traverse le câble de la multiprise ?`, unite: 'A', bon: l[0] + l[1] + l[2], aide: 'Les appareils sont en dérivation.', explique: `$${l.join(' + ')} = ${l[0] + l[1] + l[2]}$ A. Une multiprise supporte 16 A au maximum${l[0] + l[1] + l[2] > 16 ? ' : c’est trop !' : ' : on en est tout près.'}` }; },
    { type: 'choix', q: 'L’ampèremètre affiche 0 A alors que l’interrupteur est fermé. Que vérifier ?', choix: ['Si la boucle est coupée quelque part', 'Si la pile est trop forte', 'Si la lampe est trop brillante', 'Si l’ampèremètre est bien en dérivation'], bon: 0, aide: 'Aucun courant ne passe.', explique: '0 A veut dire que le courant ne circule pas : lampe grillée, fil débranché ou pile vide.' },
  ],
};
