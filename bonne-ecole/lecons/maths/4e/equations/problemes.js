import { enBarre, fig, P, T } from '../../_outils.js';
export default {
  but: 'Transformer un problème en équation.',
  tuto: [
    { t: 'Le problème', texte: 'Un club propose deux tarifs :\n\n- tarif A : 4 € la séance ;\n- tarif B : 30 € de carte, puis 1,50 € la séance.\n\nPour combien de séances paie-t-on **le même prix** ?',
      dit: 'Un club de sport propose deux tarifs. Quatre euros la séance, ou bien une carte à trente euros, puis un euro cinquante la séance. À partir de quand la carte devient-elle intéressante ? On pourrait tâtonner. Mais une équation répond en trois lignes.' },
    { t: '1. Choisir x', texte: 'On donne un nom à ce que l’on cherche, et on l’**écrit** :\n\n« Soit $x$ le nombre de séances. »',
      dit: 'Étape un : choisir l’inconnue. Que cherche-t-on ? Un nombre de séances. Alors j’écris : soit x le nombre de séances. Cette phrase est obligatoire, car elle dit de quoi on parle.' },
    { t: '2. Traduire', texte: 'On traduit chaque phrase avec $x$.\n\nTarif A : $4x$\n\nTarif B : $30 + 1,5x$\n\nLe même prix : $4x = 30 + 1,5x$',
      dit: 'Étape deux : traduire. Avec le tarif A, x séances coûtent quatre x. Avec le tarif B, trente plus un virgule cinq x. Le même prix, c’est le signe égal. Voilà l’équation !' },
    { t: '3. Résoudre, 4. Conclure', texte: '$4x - 1,5x = 30$\n\n$2,5x = 30$\n\n$x = 12$\n\nOn **vérifie** : 4 × 12 = 48 et 30 + 1,5 × 12 = 48.\n\nOn **conclut** : « Pour 12 séances, les deux tarifs sont égaux. »',
      dit: 'Étape trois, je résous : x vaut douze. Étape quatre, je vérifie avec le problème, puis je réponds par une phrase. Pour douze séances, les deux tarifs coûtent quarante-huit euros. Au-delà, la carte est plus avantageuse.' },
    { t: 'Un dessin aide', texte: 'Léa a 7 ans de plus que Tom. À eux deux, ils ont 31 ans.\n\n$x + (x + 7) = 31$, donc $x = 12$ : Tom a 12 ans, Léa 19.', schema: enBarre([['Tom', [[12, 'x']]], ['Léa', [[12, 'x'], [7, '7', 'jaune']]]], 'La barre de Tom mesure x, celle de Léa x plus 7'),
      dit: 'Si tu bloques, dessine des barres. Tom, c’est x. Léa, c’est x et encore sept. Les deux ensemble font trente et un. Donc deux x valent vingt-quatre, et Tom a douze ans.' },
  ],
  retenir: ['**Choisir** l’inconnue, **traduire**, **résoudre**, **conclure** par une phrase.', 'On vérifie avec l’**histoire**, pas seulement avec l’équation.'],
  exos: [
    { type: 'ordre', q: 'Remets les étapes dans l’ordre.', bon: ['Choisir l’inconnue', 'Écrire l’équation', 'Résoudre', 'Vérifier et répondre'], aide: 'On nomme avant de calculer.', explique: 'C’est toujours le même plan.' },
    { type: 'paires', q: 'Relie chaque phrase à sa traduction.', paires: [['le double de $x$', '$2x$'], ['2 de plus que $x$', '$x + 2$'], ['la moitié de $x$', '$\\frac{x}{2}$'], ['le carré de $x$', '$x^2$'], ['2 de moins que $x$', '$x - 2$']], aide: '« Double » multiplie, « de plus » ajoute.', explique: 'Le double multiplie par 2, le carré multiplie $x$ par lui-même.' },
    { type: 'choix', q: 'Un cinéma vend $x$ places à 8 € et 15 places à 5 €. La recette est 395 €. Quelle est la bonne équation ?', choix: ['$8x + 75 = 395$', '$8x + 15 = 395$', '$13x = 395$', '$8(x + 15) = 395$'], bon: 0, aide: '15 places à 5 € font combien ?', explique: 'Les places à 5 € rapportent 75 €, et les autres $8x$.' },
    h => { const x = h.entier(8, 20), d = h.entier(3, 9); return { type: 'saisie', q: `Sam a ${d} billes de plus que Nour. Ensemble, ils en ont ${2 * x + d}. Combien de billes a **Nour** ?`, bon: x, aide: `$x + (x + ${d}) = ${2 * x + d}$`, explique: `$2x = ${2 * x}$, donc Nour a ${x} billes.` }; },
    h => { const a = h.entier(3, 9), x = h.entier(4, 12), b = h.entier(5, 20); return { type: 'saisie', q: `Je pense à un nombre. Je le multiplie par ${a}, puis j’ajoute ${b}. Je trouve ${a * x + b}. Quel est ce nombre ?`, bon: x, aide: `$${a}x + ${b} = ${a * x + b}$`, explique: `$${a}x = ${a * x}$, donc $x = ${x}$.` }; },
    { type: 'saisie', q: 'Ce rectangle a un périmètre de 46 cm. Combien vaut $x$ ?', unite: 'cm', schema: fig(300, 140, [P([[50, 25], [250, 25], [250, 110], [50, 110]]), T(150, 132, 'x + 5', 'bleu'), T(32, 72, 'x', 'bleu')], 'Un rectangle de largeur x et de longueur x plus 5'), bon: 9, aide: '$2x + 2(x + 5) = 46$', explique: '$4x + 10 = 46$, puis $4x = 36$, donc $x = 9$.' },
    { type: 'saisie', q: 'Location de vélo. Magasin A : 6 € de l’heure. Magasin B : 10 € de frais puis 4 € de l’heure. Pour combien d’heures les prix sont-ils égaux ?', unite: 'heures', bon: 5, aide: '$6x = 10 + 4x$', explique: '$2x = 10$, donc $x = 5$. Les deux coûtent alors 30 €.' },
    { type: 'saisie', q: 'Inès a 12 ans et sa mère 40 ans. Dans combien d’années sa mère aura-t-elle **le double** de son âge ?', unite: 'ans', bon: 16, aide: 'Dans $x$ années : $40 + x = 2(12 + x)$.', explique: '$40 + x = 24 + 2x$, donc $x = 16$. Inès aura 28 ans et sa mère 56.' },
    { type: 'choix', q: 'Quatre amis partagent une addition. Sans le dessert à 6 €, chacun aurait payé 11 €. Quel est le total avec le dessert ?', choix: ['50 €', '44 €', '38 €', '68 €'], bon: 0, aide: 'Traduis : $\\frac{x - 6}{4} = 11$', explique: '$x - 6 = 44$, donc $x = 50$.' },
  ],
};
