import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Écrire l’équation d’une désintégration alpha, bêta moins ou bêta plus.',
  tuto: [
    { t: 'Des noyaux instables', texte: 'Certains noyaux sont **instables** : ils se **désintègrent** spontanément, au hasard, en émettant une particule.\n\nSur le diagramme **(N, Z)**, les noyaux stables forment la **vallée de stabilité**.',
      dit: 'Certains noyaux ont trop de protons, trop de neutrons, ou sont trop gros. Ils sont instables. Un jour, sans prévenir, ils se désintègrent, et deviennent un autre noyau. C’est la radioactivité. On ne peut pas prévoir quand un noyau donné va se désintégrer.' },
    { t: 'Trois types', texte: 'On conserve la somme des **A** et la somme des **Z**.',
      schema: tableau([['Type', 'Particule émise', 'Effet'], ['α', '⁴₂He', 'A − 4, Z − 2'], ['β⁻', 'électron ⁰₋₁e', 'Z + 1'], ['β⁺', 'positon ⁰₁e', 'Z − 1']]),
      dit: 'Trois types à connaître. Alpha : le noyau éjecte un noyau d’hélium. Bêta moins : un neutron devient un proton, et un électron est éjecté. Bêta plus : un proton devient un neutron, et un positon est éjecté, un électron positif.' },
    { t: 'Exemples', texte: 'α : $^{226}_{88}\\text{Ra} \\to {}^{222}_{86}\\text{Rn} + {}^{4}_{2}\\text{He}$\n\nβ⁻ : $^{14}_{6}\\text{C} \\to {}^{14}_{7}\\text{N} + {}^{0}_{-1}\\text{e}$\n\nβ⁺ : $^{18}_{9}\\text{F} \\to {}^{18}_{8}\\text{O} + {}^{0}_{1}\\text{e}$',
      dit: 'Le radium deux cent vingt-six perd un noyau d’hélium et devient du radon. Le carbone quatorze devient de l’azote quatorze, en émettant un électron. Le fluor dix-huit devient de l’oxygène dix-huit, en émettant un positon. Ce dernier est utilisé à l’hôpital, pour les images médicales.' },
    { t: 'Le rayonnement gamma', texte: 'Le noyau fils est souvent **excité**. Il se débarrasse de son surplus d’énergie en émettant un photon **γ**, très énergétique.\n\n**Protection** : papier pour α, aluminium pour β, plomb ou béton épais pour γ.',
      dit: 'Après la désintégration, le nouveau noyau a souvent trop d’énergie. Il l’évacue sous forme de rayonnement gamma, une lumière très énergétique et très pénétrante. Une feuille de papier arrête les alpha, une plaque d’aluminium les bêta. Pour les gamma, il faut du plomb ou du béton. À toi !' },
  ],
  retenir: ['**α** : ⁴₂He. **β⁻** : électron, Z augmente de 1. **β⁺** : positon, Z diminue de 1.', 'Conservation de la somme des **A** et de la somme des **Z**.', '**γ** : photon émis par un noyau excité.'],
  exos: [
    { type: 'paires', q: 'Relie chaque type à sa particule.', paires: [['α', 'noyau d’hélium'], ['β⁻', 'électron'], ['β⁺', 'positon'], ['γ', 'photon']], aide: 'β⁻ : charge négative.', explique: 'Le positon est l’antiparticule de l’électron.' },
    h => { const [s, A, Z] = h.un([['U', 238, 92], ['Po', 210, 84], ['Ra', 226, 88], ['Th', 232, 90]]); return { type: 'saisie', q: `$^{${A}}_{${Z}}\\text{${s}}$ subit une désintégration α. Combien de nucléons a le noyau fils ?`, bon: A - 4, aide: 'L’hélium emporte 4 nucléons.', explique: `$${A} - 4 = ${A - 4}$ nucléons (et $${Z} - 2 = ${Z - 2}$ protons).` }; },
    h => { const [s, A, Z] = h.un([['I', 131, 53], ['Co', 60, 27], ['C', 14, 6], ['Cs', 137, 55]]); return { type: 'saisie', q: `$^{${A}}_{${Z}}\\text{${s}}$ subit une désintégration β⁻. Quel est le numéro atomique du noyau fils ?`, bon: Z + 1, aide: '$Z = Z\' - 1$.', explique: `$${Z} = ${Z + 1} - 1$ : le noyau fils a ${Z + 1} protons. A ne change pas.` }; },
    { type: 'choix', q: 'Lors d’une désintégration β⁻, dans le noyau :', choix: ['un neutron devient un proton', 'un proton devient un neutron', 'un électron du nuage part', 'le noyau se casse en deux'], bon: 0, aide: 'Z augmente de 1, A ne change pas.', explique: 'L’électron est créé dans le noyau, au moment de la transformation.' },
    { type: 'trous', q: 'L’oxygène 15 (Z = 8) donne de l’azote 15 (Z = 7).', texte: 'Désintégration {β⁺|β⁻|α}, avec émission d’un {positon|électron|hélium}.', aide: 'Z diminue de 1, A est constant.', explique: '$8 = 7 + 1$ : la particule porte une charge $+1$.' },
    { type: 'choix', q: 'Quel rayonnement est arrêté par une simple feuille de papier ?', choix: ['α', 'β⁻', 'γ', 'aucun'], bon: 0, aide: 'La particule la plus grosse.', explique: 'Les particules α s’arrêtent vite, mais sont très dangereuses si la source est avalée ou respirée.' },
    { type: 'choix', q: 'Peut-on prévoir l’instant où un noyau donné va se désintégrer ?', choix: ['Non, c’est aléatoire', 'Oui, avec un thermomètre', 'Oui, s’il est vieux', 'Oui, en le chauffant'], bon: 0, aide: 'Comme un dé.', explique: 'On ne connaît que la **probabilité** de désintégration, la même pour tous les noyaux identiques, quel que soit leur âge.' },
    { type: 'saisie', q: 'L’uranium 238 ($Z = 92$) devient plomb 206 ($Z = 82$) par une suite de désintégrations α et β⁻. Combien de désintégrations α ?', bon: 8, aide: 'Seules les α changent A, de 4 à chaque fois.', explique: '$\\frac{238 - 206}{4} = 8$ désintégrations α (et 6 β⁻).' },
  ],
};
