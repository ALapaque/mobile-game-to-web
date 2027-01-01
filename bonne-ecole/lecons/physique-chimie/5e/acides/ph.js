import { droite, tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Mesurer un pH, classer les solutions et connaître les dangers.',
  tuto: [
    { t: 'Le citron et le savon', texte: 'Le jus de citron pique la langue : il est **acide**. L’eau savonneuse est glissante : elle est **basique**. L’eau pure est **neutre**.\n\nOn ne goûte ==jamais== pour savoir : on mesure le **pH**.',
      dit: 'Le citron pique la langue : il est acide. L’eau savonneuse glisse entre les doigts : elle est basique. L’eau pure n’est ni l’un ni l’autre : elle est neutre. Mais attention, on ne goûte jamais un produit inconnu ! Pour savoir, on mesure son pH.' },
    { t: 'Une échelle de 0 à 14', texte: 'Le **pH** est un nombre **sans unité**, le plus souvent entre 0 et 14.\n\nMoins de 7 : acide. Égal à 7 : neutre. Plus de 7 : basique.',
      schema: droite({ de: 0, a: 14, points: [[2, 'citron'], [7, 'eau pure'], [12, 'déboucheur']], alt: 'Échelle de pH de 0 à 14 : citron 2, eau pure 7, déboucheur 12' }),
      dit: 'Le pH est un nombre sans unité, le plus souvent entre zéro et quatorze. Plus petit que sept : c’est acide. Égal à sept : c’est neutre. Plus grand que sept : c’est basique. Le citron est vers deux, l’eau pure à sept, et le déboucheur de canalisations au-dessus de douze.' },
    { t: 'Comment le mesurer', texte: 'Avec du **papier pH** : on dépose une goutte avec une baguette en verre, et on compare la couleur au modèle.\n\nAvec un **pH-mètre** : plus précis, il affiche le nombre.',
      dit: 'Pour mesurer, on peut utiliser du papier pH. On dépose une goutte avec une baguette en verre, et la couleur du papier donne le pH. Pour être plus précis, on utilise un pH-mètre : sa sonde trempe dans la solution, et il affiche le nombre.' },
    { t: 'Plus loin de 7, plus dangereux', texte: 'Les solutions **très acides** (pH 0, 1) et **très basiques** (pH 13, 14) sont **corrosives** : elles brûlent la peau et les yeux.\n\nOn porte une blouse, des lunettes et des gants.',
      schema: tableau([['Produit', 'pH environ'], ['détartrant', '1'], ['vinaigre', '3'], ['eau de pluie', '5,6'], ['sang', '7,4'], ['eau de Javel', '11'], ['déboucheur', '13']]),
      dit: 'Plus le pH est loin de sept, plus la solution est dangereuse. Un détartrant très acide ronge la peau. Et un déboucheur très basique aussi ! On croit souvent que seuls les acides brûlent : c’est faux. Il faut porter une blouse, des lunettes et des gants.' },
    { t: 'Ajouter de l’eau', texte: 'Quand on **dilue** une solution, son pH se **rapproche de 7** : elle est moins acide, ou moins basique.\n\nRègle de sécurité : ==on verse l’acide dans l’eau, jamais l’eau dans l’acide==.',
      dit: 'Si on ajoute de l’eau, on dilue la solution. Son pH se rapproche de sept : elle devient moins acide, ou moins basique. Mais attention au geste : on verse toujours l’acide dans l’eau, jamais l’inverse. Sinon, cela chauffe si fort que le liquide peut gicler. À toi !' },
  ],
  retenir: ['pH < 7 : **acide**. pH = 7 : **neutre**. pH > 7 : **basique**.', 'On mesure le pH avec du **papier pH** ou un **pH-mètre**.', 'Très acide ou très basique : **corrosif**. Diluer rapproche le pH de 7.'],
  exos: [
    h => { const [p, v] = h.un([['Le vinaigre', 3], ['L’eau de Javel', 11], ['Le soda', 2.5], ['Une lessive', 10], ['Le lait', 6.5]]), a = v < 7; return { type: 'choix', q: `${p} a un pH de ${n(v)}. La solution est :`, choix: ['acide', 'neutre', 'basique'], bon: a ? 0 : 2, fixe: 1, aide: 'Compare à 7.', explique: `${n(v)} est plus ${a ? 'petit' : 'grand'} que 7 : la solution est ${a ? 'acide' : 'basique'}.` }; },
    { type: 'place', q: 'Touche le pH d’une solution neutre.', droite: { de: 0, a: 14 }, bon: 7, aide: 'C’est celui de l’eau pure.', explique: 'Le pH neutre est 7, au milieu de l’échelle.' },
    { type: 'paires', q: 'Relie chaque pH à sa description.', paires: [['pH = 1', 'très acide'], ['pH = 6', 'un peu acide'], ['pH = 8', 'un peu basique'], ['pH = 13', 'très basique']], aide: 'Regarde la distance à 7.', explique: 'Plus on s’éloigne de 7, plus la solution est acide (en dessous) ou basique (au-dessus).' },
    { type: 'choix', q: 'Avec quel appareil mesure-t-on un pH au dixième près ?', choix: ['Un pH-mètre', 'Une balance', 'Un thermomètre', 'Du papier filtre'], bon: 0, aide: 'Son nom le dit.', explique: 'Le papier pH donne une valeur approchée, le pH-mètre est plus précis.' },
    { type: 'ordre', q: 'Range ces produits, du plus acide au plus basique.', bon: ['détartrant (1)', 'vinaigre (3)', 'eau pure (7)', 'déboucheur (13)'], aide: 'Le plus acide a le plus petit pH.', explique: 'Plus le pH est petit, plus c’est acide.' },
    { type: 'choix', q: 'On ajoute beaucoup d’eau à du vinaigre de pH 3. Son pH peut devenir :', choix: ['4', '2', '9', '0'], bon: 0, aide: 'Diluer rapproche de 7.', explique: 'Le pH monte vers 7 : 4 est possible. Il ne dépassera jamais 7, car la solution reste un peu acide.' },
    { type: 'choix', q: 'Le déboucheur a un pH de 13. « Ce n’est pas un acide, donc il est sans danger », dit Paul. Tu lui réponds :', choix: ['Faux : les bases fortes brûlent aussi', 'Vrai : seuls les acides brûlent', 'Vrai : 13 est proche de 7', 'Faux : 13, c’est très acide'], bon: 0, aide: 'Que veut dire corrosif ?', explique: 'Une solution très basique est aussi corrosive qu’une solution très acide.' },
    { type: 'choix', q: 'Comment diluer un acide concentré sans danger ?', choix: ['Verser l’acide dans l’eau, doucement', 'Verser l’eau dans l’acide', 'Mélanger avec le doigt', 'Chauffer d’abord l’acide'], bon: 0, aide: 'Il doit toujours y avoir beaucoup d’eau.', explique: 'Le mélange chauffe. S’il y a déjà beaucoup d’eau, elle absorbe la chaleur et rien ne gicle.' },
    { type: 'trous', q: 'Complète.', texte: 'Plus une solution est acide, plus son pH est {petit|grand}. En la diluant, son pH {augmente|diminue}.', aide: 'Citron : 2. Eau : 7.', explique: 'Très acide : pH proche de 0. Diluée, elle se rapproche de 7 : le pH augmente.' },
  ],
};
