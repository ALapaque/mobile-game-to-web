import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Calculer l’énergie d’une combustion à partir des énergies de liaison.',
  tuto: [
    { t: 'Combustion complète', texte: 'Un combustible organique brûle dans assez de $\\ch{O2}$ : on obtient **seulement** $\\ch{CO2}$ et $\\ch{H2O}$.\n\nPropane : $\\ch{C3H8} + 5\\,\\ch{O2} \\to 3\\,\\ch{CO2} + 4\\,\\ch{H2O}$\n\nOn ajuste C, puis H, puis O.',
      dit: 'Quand une molécule organique brûle complètement, elle donne seulement du dioxyde de carbone et de l’eau. Pour ajuster, garde l’ordre : d’abord les carbones, puis les hydrogènes, et les oxygènes en dernier.' },
    { t: 'L’énergie de liaison', texte: 'L’**énergie de liaison** est l’énergie qu’il faut **fournir** pour **rompre** une mole de liaisons, à l’état gazeux.\n\nRompre une liaison **coûte** de l’énergie. En former une en **libère**.',
      dit: 'D’où vient la chaleur d’une flamme ? Des liaisons. Pour casser une liaison, il faut fournir de l’énergie. Quand une liaison se forme, elle en rend. Si l’on gagne plus en formant qu’on ne dépense en cassant, la réaction chauffe.' },
    { t: 'Le calcul', texte: '$E_r$ = énergie des liaisons **rompues** − énergie des liaisons **formées**\n\nUn résultat **négatif** : la réaction **libère** de l’énergie, elle est **exothermique**.',
      schema: tableau([['Liaison', 'kJ/mol'], ['C‑H', '415'], ['O=O', '498'], ['C=O (CO₂)', '804'], ['O‑H', '463']]),
      dit: 'On fait comme si l’on cassait tout, puis que l’on reconstruisait. Énergie de la réaction : liaisons rompues, moins liaisons formées. Si le résultat est négatif, l’énergie part vers l’extérieur : c’est exothermique.' },
    { t: 'L’exemple du méthane', texte: '$\\ch{CH4} + 2\\,\\ch{O2} \\to \\ch{CO2} + 2\\,\\ch{H2O}$\n\nRompues : $4 \\times 415 + 2 \\times 498 = 2656$\n\nFormées : $2 \\times 804 + 4 \\times 463 = 3460$\n\n$E_r = 2656 - 3460 = -804 \\text{ kJ/mol}$',
      dit: 'Avec le méthane. On casse quatre liaisons C H et deux liaisons O double O : deux mille six cent cinquante-six. On forme deux liaisons C double O, et quatre liaisons O H, car il y a deux molécules d’eau : trois mille quatre cent soixante. La différence : moins huit cent quatre kilojoules par mole de méthane brûlée.' },
    { t: 'Le pouvoir calorifique', texte: 'Le **pouvoir calorifique** est l’énergie libérée par **kilogramme** de combustible, en MJ/kg.\n\nEssence : 44. Bois sec : 18. Dihydrogène : 120.\n\nLa combustion des ressources **fossiles** rejette du $\\ch{CO2}$, un gaz à effet de serre.',
      dit: 'Pour comparer des combustibles, on regarde l’énergie libérée par kilogramme : le pouvoir calorifique. Environ quarante-quatre mégajoules pour l’essence, dix-huit pour le bois sec, cent vingt pour le dihydrogène. Lui ne rejette que de l’eau en brûlant. À toi !' },
  ],
  retenir: ['Combustion complète : seulement $\\ch{CO2}$ et $\\ch{H2O}$.', 'Rompre une liaison **coûte**, la former **libère**.', '$E_r$ = rompues − formées. **Négatif : exothermique**.', 'Énergie libérée : $E = m \\times PC$.'],
  exos: [
    { type: 'trous', q: 'Ajuste la combustion de l’éthanol.', texte: 'C₂H₆O + {3|2|4} O₂ → {2|1|3} CO₂ + {3|6|2} H₂O', aide: 'L’éthanol contient déjà un O.', explique: 'À droite : $2 \\times 2 + 3 = 7$ O. L’éthanol en apporte 1, il en faut 6 : 3 O₂.' },
    { type: 'choix', q: 'Former une liaison :', choix: ['libère de l’énergie', 'coûte de l’énergie', 'ne change rien', 'crée des atomes'], bon: 0, aide: 'C’est l’inverse de la rompre.', explique: 'Il faut fournir de l’énergie pour rompre, on la récupère en formant.' },
    { type: 'choix', q: 'On calcule $E_r = -1300$ kJ/mol. La réaction est :', choix: ['exothermique', 'endothermique', 'impossible', 'athermique'], bon: 0, aide: 'Le signe moins : l’énergie part.', explique: 'Le système cède de l’énergie à l’extérieur.' },
    h => { const [f, k] = h.un([['CH4', 4], ['C2H6', 6], ['C3H8', 8]]); return { type: 'saisie', q: `Combien de liaisons C‑H y a-t-il dans $\\ch{${f}}$ ?`, bon: k, aide: 'Chaque H est lié à un seul C.', explique: `Autant que de H : ${k}.` }; },
    { type: 'choix', q: '$\\ch{H2} + \\ch{Cl2} \\to 2\\,\\ch{HCl}$. Énergies de liaison : H‑H 436, Cl‑Cl 242, H‑Cl 431 kJ/mol. Calcule $E_r$.', choix: ['$-184$ kJ/mol', '$+184$ kJ/mol', '$+247$ kJ/mol', '$-862$ kJ/mol'], bon: 0, aide: 'Il se forme 2 liaisons H‑Cl.', explique: '$436 + 242 - 2 \\times 431 = -184$ kJ/mol : exothermique.' },
    h => { const m = h.un([2, 5, 10, 0.5]), [c, p] = h.un([['bois sec', 18], ['essence', 44], ['dihydrogène', 120]]); return { type: 'saisie', q: `Quelle énergie libère la combustion de ${n(m)} kg de ${c} (${p} MJ/kg) ?`, unite: 'MJ', bon: n(m * p), aide: 'Masse fois pouvoir calorifique.', explique: `$${n(m)} \\times ${p} = ${n(m * p)}$ MJ.` }; },
    { type: 'choix', q: '$2\\,\\ch{H2} + \\ch{O2} \\to 2\\,\\ch{H2O}$. H‑H 436, O=O 498, O‑H 463 kJ/mol. L’énergie de cette réaction vaut :', choix: ['$-482$ kJ', '$+482$ kJ', '$+444$ kJ', '$-1852$ kJ'], bon: 0, aide: '2 H₂O contiennent 4 liaisons O‑H.', explique: '$2 \\times 436 + 498 - 4 \\times 463 = -482$ kJ, pour 2 mol de $\\ch{H2}$.' },
    { type: 'saisie', q: 'Brûler 1 mol de méthane (16 g) libère environ 800 kJ. Quelle énergie pour **1 kg** de méthane, en MJ ?', unite: 'MJ', bon: 50, aide: '1 000 g contiennent combien de moles ?', explique: '$\\frac{1000}{16} = 62,5$ mol, et $62,5 \\times 0,8 = 50$ MJ.' },
    { type: 'choix', q: 'Brûler 1 mol d’octane $\\ch{C8H18}$ (114 g) produit quelle masse de $\\ch{CO2}$ (44 g/mol) ?', choix: ['352 g', '114 g', '44 g', '792 g'], bon: 0, aide: '8 carbones donnent 8 CO₂.', explique: '$8 \\times 44 = 352$ g : trois fois la masse du carburant, car l’oxygène vient de l’air.' },
  ],
};
