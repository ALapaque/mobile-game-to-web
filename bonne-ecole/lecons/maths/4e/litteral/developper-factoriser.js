import { tableau } from '../../../../js/schemas.js';
import { n, poly } from '../../_outils.js';
const d = a => `$${poly(a)}$`;
export default {
  but: 'Développer, réduire et factoriser, même avec des signes moins.',
  tuto: [
    { t: 'Le moins devant', texte: 'Un moins devant une parenthèse change **tous** les signes à l’intérieur.\n\n$-(x - 4) = -x + 4$\n\n$8 - (x + 3) = 8 - x - 3 = 5 - x$',
      dit: 'Un signe moins devant une parenthèse, c’est comme multiplier par moins un. Tous les signes à l’intérieur changent. Le plus devient moins, et le moins devient plus. Ne change pas seulement le premier !' },
    { t: 'Développer avec des relatifs', texte: 'Le facteur multiplie chaque terme, **avec son signe**.\n\n$-3(2x - 5)$\n\n$= -3 \\times 2x + (-3) \\times (-5)$\n\n$= -6x + 15$',
      dit: 'Pour développer moins trois fois deux x moins cinq, on distribue moins trois à chacun. Moins trois fois deux x, moins six x. Moins trois fois moins cinq, plus quinze. La règle des signes sert ici !' },
    { t: 'Multiplier des x', texte: '$x \\times x = x^2$\n\n$3x \\times 2x = 6x^2$\n\n$2x(x + 5) = 2x^2 + 10x$', schema: tableau([['On ajoute', 'On multiplie'], ['$x + x = 2x$', '$x \\times x = x^2$'], ['$3x + 2x = 5x$', '$3x \\times 2x = 6x^2$'], ['$x^2 + x$ : rien à faire', '$x^2 \\times x = x^3$']]),
      dit: 'Attention à ne pas mélanger. X plus x, c’est deux x. X fois x, c’est x au carré. Quand on multiplie trois x par deux x, on multiplie les nombres, six, puis les lettres, x au carré.' },
    { t: 'Réduire', texte: 'On regroupe **par famille** : les $x^2$, les $x$, les nombres.\n\n$4x^2 + 3x - 1 - x^2 + 5x = 3x^2 + 8x - 1$',
      dit: 'Pour réduire, range par familles. Les x au carré ensemble, les x ensemble, les nombres ensemble. Une famille ne se mélange jamais avec une autre. Souligne-les avec des couleurs, ça aide.' },
    { t: 'Factoriser', texte: 'Cherche ce qui est commun à tous les termes : un nombre, une lettre, ou les deux.\n\n$5x^2 - 15x = 5x \\times x - 5x \\times 3$\n\n$5x^2 - 15x = 5x(x - 3)$',
      dit: 'Pour factoriser, cherche le facteur commun. Dans cinq x au carré moins quinze x, il y a cinq, et il y a x. Je sors cinq x. Il reste x moins trois. Vérifie toujours en développant !' },
  ],
  retenir: ['$-(a - b) = -a + b$ : **tous** les signes changent.', '$x \\times x = x^2$, mais $x + x = 2x$.', 'Factoriser : sortir le facteur **commun**, puis vérifier en développant.'],
  exos: [
    h => { const a = h.entier(2, 9); return { type: 'choix', q: `Supprime les parenthèses : $-(x - ${a})$`, choix: [`$-x + ${a}$`, `$-x - ${a}$`, `$x + ${a}$`, `$x - ${a}$`], bon: 0, aide: 'Tous les signes changent.', explique: `$-1 \\times x = -x$ et $-1 \\times (-${a}) = +${a}$.` }; },
    h => { const k = h.entier(2, 6), a = h.entier(2, 5), b = h.entier(6, 9); return { type: 'choix', q: `Développe $${-k}(${a}x - ${b})$.`, choix: [d([-k * a, k * b]), d([-k * a, -k * b]), d([-k * a, -b]), d([k * a, -k * b])], bon: 0, aide: 'Moins fois moins donne plus.', explique: `$${-k} \\times ${a}x = ${-k * a}x$ et $${-k} \\times (-${b}) = ${k * b}$.` }; },
    { type: 'paires', q: 'Relie les expressions égales.', paires: [['$x + x$', '$2x$'], ['$x \\times x$', '$x^2$'], ['$2x \\times 3x$', '$6x^2$'], ['$2x + 3x$', '$5x$']], aide: 'Additionner ou multiplier ?', explique: 'Un produit de deux $x$ donne $x^2$, une somme donne des $x$.' },
    h => { const [a, b, c] = [h.entier(3, 9), h.entier(2, 9), h.entier(2, 9)]; return { type: 'choix', q: `Réduis $${a}x^2 + ${b}x - x^2 + ${c}x$.`, choix: [d([a - 1, b + c, 0]), d([a, b + c, 0]), `$${a - 1 + b + c}x^2$`, d([a + 1, b + c, 0])], bon: 0, aide: '$-x^2$, c’est $-1x^2$.', explique: `${a} − 1 = ${a - 1} pour les $x^2$, ${b} + ${c} = ${b + c} pour les $x$.` }; },
    { type: 'choix', q: 'Factorise $7x^2 + 14x$ le plus possible.', choix: ['$7x(x + 2)$', '$7(x^2 + 14x)$', '$x(7x + 7)$', '$7x(x + 14)$'], bon: 0, aide: '7 et $x$ sont communs.', explique: '$7x \\times x = 7x^2$ et $7x \\times 2 = 14x$.' },
    h => { const k = h.entier(3, 7), a = h.entier(2, 9); return { type: 'choix', q: `Factorise $${k}x - ${k * a}$.`, choix: [`$${k}(x - ${a})$`, `$${k}(x - ${k * a})$`, `$${k}(x + ${a})$`, `$x(${k} - ${k * a})$`], bon: 0, aide: `${k * a} = ${k} × ?`, explique: `$${k} \\times x - ${k} \\times ${a} = ${k}(x - ${a})$.` }; },
    { type: 'choix', q: 'Développe et réduis $10 - 2(x - 3)$.', choix: ['$16 - 2x$', '$4 - 2x$', '$8x - 24$', '$7 - 2x$'], bon: 0, aide: 'La multiplication passe avant la soustraction.', explique: '$10 - 2x + 6 = 16 - 2x$.' },
    h => { const x = h.entier(-5, -2), a = h.entier(2, 4), b = h.entier(1, 9); return { type: 'saisie', q: `Calcule $${a}x^2 + ${b}x$ pour $x = ${x}$.`, bon: a * x * x + b * x, aide: 'Remplace $x$ en gardant les parenthèses. Le carré d’abord.', explique: `$${a} \\times ${x * x} + ${b} \\times (${x}) = ${a * x * x} ${n(b * x).replace('−', '- ')} = ${a * x * x + b * x}$.` }; },
    { type: 'choix', q: 'Choisis un nombre, ajoute 3, multiplie par 4, puis enlève 12. Que trouve-t-on **toujours** ?', choix: ['4 fois le nombre de départ', 'le nombre de départ', '4 fois le nombre, plus 3', '12'], bon: 0, aide: 'Appelle $x$ le nombre de départ.', explique: '$4(x + 3) - 12 = 4x + 12 - 12 = 4x$.' },
  ],
};
