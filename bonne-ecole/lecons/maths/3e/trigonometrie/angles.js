import { tableau } from '../../../../js/schemas.js';
import { tr } from './_figures.js';
export default {
  but: 'Retrouver un angle à partir de deux longueurs.',
  tuto: [
    { t: 'Le chemin inverse', texte: 'AB = 5 et BC = 8. Quel est l’angle C ?\n\nOpposé et hypoténuse : $\\sin \\widehat{C} = \\frac{5}{8} = 0,625$.\n\nIl reste à trouver **quel angle** a ce sinus.', schema: tr('?', '', '8', '5'),
      dit: 'Cette fois, on connaît deux longueurs et on cherche l’angle. Opposé, hypoténuse : sinus. Cinq huitièmes, zéro virgule six cent vingt-cinq. Mais quel angle a ce sinus ? Il faut faire le chemin à l’envers.' },
    { t: 'La touche inverse', texte: 'La calculatrice a trois touches : **arccos**, **arcsin**, **arctan** (ou $\\cos^{-1}$, $\\sin^{-1}$, $\\tan^{-1}$).\n\n$\\widehat{C} = \\text{arcsin}(0,625) \\approx 39°$',
      dit: 'La calculatrice sait le faire, avec la touche arc sinus. Souvent, c’est seconde, puis sinus. Elle répond : environ trente-neuf degrés. Vérifie qu’elle est en mode degrés !' },
    { t: 'Le troisième angle', texte: 'Dans un triangle rectangle, les deux angles aigus font **90°** à eux deux.\n\nSi $\\widehat{C} \\approx 39°$, alors $\\widehat{B} \\approx 90 - 39 = 51°$.',
      dit: 'Et l’autre angle aigu ? Pas besoin de tout recommencer. Les deux angles aigus d’un triangle rectangle font ensemble quatre-vingt-dix degrés. Une soustraction suffit : cinquante et un degrés.' },
    { t: 'Deux formules amies', texte: 'Pour tout angle aigu $x$ :\n\n$(\\cos x)^2 + (\\sin x)^2 = 1$\n\n$\\tan x = \\frac{\\sin x}{\\cos x}$\n\nLa première, c’est Pythagore déguisé !',
      dit: 'Deux relations toujours vraies. Le carré du cosinus plus le carré du sinus font un. C’est le théorème de Pythagore, dans un triangle dont l’hypoténuse vaut un. Et la tangente, c’est le sinus divisé par le cosinus.' },
    { t: 'Quel outil ?', texte: 'Face à un triangle **rectangle**, demande-toi ce que tu as et ce que tu cherches.', schema: tableau([['J’ai', 'Je cherche', 'Outil'], ['2 côtés', '1 côté', 'Pythagore'], ['1 côté, 1 angle', '1 côté', 'cos, sin, tan'], ['2 côtés', '1 angle', 'arccos…']]),
      dit: 'Au brevet, le plus difficile est de choisir l’outil. Deux côtés connus, je cherche le troisième : Pythagore. Un angle et un côté : trigonométrie. Deux côtés, et je cherche un angle : les touches inverses.' },
  ],
  retenir: ['Pour trouver un **angle** : arccos, arcsin ou arctan.', 'Les deux angles aigus font **90°** ensemble.', '$(\\cos x)^2 + (\\sin x)^2 = 1$'],
  exos: [
    { type: 'choix', q: 'On connaît AB et AC. Quel rapport donne l’angle C ?', schema: tr('?', '7', '', '4'), choix: ['$\\tan \\widehat{C} = \\frac{4}{7}$', '$\\sin \\widehat{C} = \\frac{4}{7}$', '$\\cos \\widehat{C} = \\frac{4}{7}$', '$\\tan \\widehat{C} = \\frac{7}{4}$'], bon: 0, aide: 'Opposé et adjacent.', explique: 'L’opposé mesure 4, l’adjacent 7.' },
    { type: 'saisie', q: 'Le côté adjacent mesure 6 cm et l’hypoténuse 12 cm. Combien mesure l’angle ? ($\\cos 60° = 0,5$)', unite: '°', bon: 60, aide: '6 ÷ 12 = ?', explique: 'Le cosinus vaut 0,5 : l’angle mesure 60°.' },
    h => { const a = h.entier(15, 75); return { type: 'saisie', q: `Dans un triangle rectangle, un angle aigu mesure ${a}°. Combien mesure l’autre ?`, unite: '°', bon: 90 - a, aide: 'À eux deux, ils font 90°.', explique: `90 − ${a} = ${90 - a}°.` }; },
    { type: 'paires', q: 'Quel outil pour chaque problème, dans un triangle rectangle ?', paires: [['2 côtés, trouver le 3e', 'Pythagore'], ['1 angle et l’hypoténuse, trouver l’adjacent', 'cosinus'], ['1 angle et l’adjacent, trouver l’opposé', 'tangente'], ['2 côtés, trouver un angle', 'arcsin ou autre']], aide: 'Que cherche-t-on ?', explique: 'Pythagore ne parle que de longueurs. Dès qu’il y a un angle, c’est la trigonométrie.' },
    { type: 'saisie', q: 'Le côté opposé et le côté adjacent mesurent tous les deux 9 cm. Combien mesure l’angle ?', unite: '°', bon: 45, aide: 'La tangente vaut 1. Ou pense au triangle isocèle.', explique: 'Un triangle rectangle isocèle a deux angles de 45°.' },
    { type: 'choix', q: 'Un angle aigu a pour cosinus 0,6. Quel est son **sinus** ?', choix: ['0,8', '0,4', '0,64', '1,6'], bon: 0, aide: '$0,6^2 + (\\sin x)^2 = 1$', explique: '$1 - 0,36 = 0,64$, et $\\sqrt{0,64} = 0,8$.' },
    { type: 'choix', q: 'Une rampe d’accès monte de 5 cm pour 100 cm **à l’horizontale**. Comment trouver son angle avec le sol ?', choix: ['arctan(0,05)', 'arcsin(0,05)', 'arccos(0,05)', 'tan(0,05)'], bon: 0, aide: 'On connaît l’opposé et l’adjacent.', explique: '$\\tan = \\frac{5}{100} = 0,05$. L’angle mesure environ 3°.' },
    { type: 'choix', q: 'La calculatrice affiche « erreur » pour arcsin(1,25). Pourquoi ?', choix: ['Un sinus ne dépasse jamais 1', 'Elle n’est pas en degrés', 'Il faut arrondir'], bon: 0, aide: 'Compare le côté opposé et l’hypoténuse.', explique: 'L’hypoténuse est le côté le plus long. Le rapport a sans doute été écrit à l’envers.' },
  ],
};
