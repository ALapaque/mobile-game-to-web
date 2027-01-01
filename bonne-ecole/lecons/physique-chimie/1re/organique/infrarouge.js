import { tableau } from '../../../../js/schemas.js';
import { graphe } from '../../_outils.js';
const ir = (pics, alt) => graphe({ x: [-4000, -1000, 500], y: [0, 100, 25], nx: 'nombre d’onde (cm⁻¹)', ny: 'transmittance (%)', courbes: [[x => Math.max(3, 92 - pics.reduce((a, [c, l, h]) => a + h * Math.exp(-(((-x - c) / l) ** 2)), 0))]], alt, H: 200 }).replace(/>−(\d)/g, '>$1');
const alcool = ir([[3340, 130, 70], [2930, 50, 45], [1100, 40, 60]], 'Spectre infrarouge avec une bande large vers 3340 et pas de bande vers 1715');
const cetone = ir([[2950, 45, 40], [1715, 22, 85], [1200, 30, 40]], 'Spectre infrarouge avec une bande forte et fine vers 1715 et rien vers 3300');
const acide = ir([[3000, 280, 62], [1710, 24, 85], [1250, 35, 50]], 'Spectre infrarouge avec une bande très large de 2500 à 3300 et une bande forte vers 1710');
export default {
  but: 'Identifier un groupe caractéristique dans un spectre infrarouge.',
  tuto: [
    { t: 'Des liaisons qui vibrent', texte: 'Les liaisons d’une molécule **vibrent**, comme des ressorts. Chacune absorbe un **infrarouge** bien précis.\n\nLe spectre donne la **transmittance** (ce qui passe) selon le **nombre d’onde** $\\sigma = \\frac{1}{\\lambda}$, en $\\text{cm}^{-1}$.',
      dit: 'Les atomes d’une molécule sont reliés comme par des ressorts, qui vibrent. Chaque type de liaison absorbe un infrarouge bien précis. On envoie donc tous les infrarouges, et on regarde ceux qui manquent à la sortie.' },
    { t: 'Lire le spectre', texte: 'Attention, deux surprises :\n\nl’axe va de **4000** à gauche vers **1000** à droite ;\n\nles **bandes pointent vers le bas** : creux profond = forte absorption.',
      schema: alcool,
      dit: 'Le spectre se lit à l’envers. L’axe horizontal diminue de gauche à droite, et les bandes pointent vers le bas. Un creux profond signifie que presque tout a été absorbé. Ici, un large creux vers trois mille trois cents : c’est une liaison O H. C’est un alcool.' },
    { t: 'La table', texte: 'On compare avec une table, toujours fournie.',
      schema: tableau([['Liaison', 'Position (cm⁻¹)', 'Allure'], ['O‑H alcool', '3200 à 3600', 'forte, large'], ['O‑H acide', '2500 à 3300', 'forte, très large'], ['C‑H', '2850 à 3100', 'moyenne'], ['C=O', '1650 à 1750', 'forte, fine']]),
      dit: 'La table est toujours donnée, pas besoin de l’apprendre. Mais deux bandes reviennent sans cesse : O H d’un alcool, large, vers trois mille trois cents. Et C double O, forte et fine, vers mille sept cents.' },
    { t: 'Conclure', texte: '**C=O** seule : aldéhyde ou cétone.\n\n**O‑H** seule : alcool.\n\n**Les deux**, avec O‑H très large : acide carboxylique.\n\n==L’absence d’une bande est aussi une information== : ici, pas de O‑H.',
      schema: cetone,
      dit: 'Regarde ce spectre : une bande forte vers mille sept cents, donc une liaison C double O. Et rien vers trois mille trois cents, donc pas de O H. C’est un aldéhyde ou une cétone, pas un acide. Ce qui manque compte autant que ce qui est là. À toi !' },
  ],
  retenir: ['Chaque liaison absorbe un **infrarouge** précis : la bande pointe vers le **bas**.', '**O‑H** alcool : large, vers 3300 cm⁻¹. **C=O** : forte et fine, vers 1700 cm⁻¹.', 'Les deux ensemble : **acide carboxylique**.'],
  exos: [
    { type: 'choix', q: 'Sur un spectre infrarouge, une forte absorption apparaît comme :', choix: ['un creux profond', 'un pic vers le haut', 'une ligne plate', 'une couleur'], bon: 0, aide: 'On trace ce qui passe.', explique: 'La transmittance est faible là où la molécule absorbe.' },
    { type: 'paires', q: 'Relie.', paires: [['vers 3300, large', 'O‑H alcool'], ['vers 1700, fine', 'C=O'], ['de 2500 à 3300', 'O‑H acide']], aide: 'Relis la table de la leçon.', explique: 'Ce sont les bandes les plus utiles.' },
    { type: 'choix', q: 'Ce spectre est celui :', schema: cetone, choix: ['d’une cétone', 'd’un alcool', 'd’un acide carboxylique', 'd’un alcane'], bon: 0, aide: 'C=O présente ? O‑H présente ?', explique: 'Bande C=O vers 1715, pas de bande O‑H : cétone (ou aldéhyde).' },
    { type: 'choix', q: 'Et celui-ci ?', schema: acide, choix: ['D’un acide carboxylique', 'D’un alcool', 'D’une cétone', 'D’un alcane'], bon: 0, aide: 'Bande très large à gauche, et bande vers 1710.', explique: 'O‑H très large et C=O : acide carboxylique.' },
    { type: 'choix', q: 'On oxyde le propan-2-ol en propanone. Comment vérifier que la réaction est complète ?', choix: ['La bande O‑H a disparu, la bande C=O est apparue', 'La bande C=O a disparu', 'Le spectre n’a pas changé', 'La bande C‑H a disparu'], bon: 0, aide: 'D’un alcool à une cétone.', explique: 'L’alcool a un O‑H, la cétone un C=O.' },
    { type: 'trous', q: 'Éthanol CH₃‑CH₂‑OH ou éthanal CH₃‑CHO ?', texte: 'Une bande vers 1730 et rien vers 3300 : c’est {l’éthanal|l’éthanol}.', aide: 'Lequel a une liaison C=O ?', explique: 'L’éthanal est un aldéhyde : C=O, mais pas O‑H.' },
    { type: 'saisie', q: 'Une radiation a un nombre d’onde de 2 000 cm⁻¹. Quelle est sa longueur d’onde, en **μm** ?', unite: 'μm', bon: 5, aide: '$\\lambda = \\frac{1}{2000}$ cm, et 1 cm = 10 000 μm.', explique: '$\\lambda = \\frac{10000}{2000} = 5$ μm : bien dans l’infrarouge.' },
    { type: 'choix', q: 'Le spectre IR permet-il de distinguer seul le butan-1-ol du pentan-1-ol ?', choix: ['Difficilement : ils ont les mêmes types de liaisons', 'Oui, grâce à la bande O‑H', 'Oui, grâce à la bande C=O', 'Oui, ils n’ont pas la même couleur'], bon: 0, aide: 'Le spectre montre les groupes.', explique: 'L’infrarouge révèle les groupes caractéristiques, pas la longueur de la chaîne. D’autres méthodes complètent.' },
  ],
};
