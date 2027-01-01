import { tableau } from '../../../../js/schemas.js';
import { fig, P, T } from '../../_outils.js';
const aire = (k, a, b) => fig(320, 130, [P([[50, 20], [180, 20], [180, 105], [50, 105]]), P([[180, 20], [270, 20], [270, 105], [180, 105]], 'jaune'), T(38, 68, k, 'rouge'), T(115, 14, a, 'bleu'), T(225, 14, b, 'bleu'), T(115, 68, `${k} × ${a}`), T(225, 68, `${k} × ${b}`)], `Un rectangle de hauteur ${k}, coupé en deux parties de largeurs ${a} et ${b}`);
export default {
  but: 'Développer, factoriser et réduire une expression.',
  tuto: [
    { t: 'Un rectangle, deux façons', texte: 'L’aire du grand rectangle se calcule de deux façons :\n\n$3 \\times (x + 4)$, ou bien $3 \\times x + 3 \\times 4$.\n\nC’est **la même aire**, donc les deux expressions sont égales.', schema: aire('3', 'x', '4'),
      dit: 'Regarde ce rectangle. Sa hauteur est trois, sa largeur x plus quatre. Son aire, c’est trois fois la somme. Mais on peut aussi additionner les deux morceaux : trois fois x, plus trois fois quatre. C’est le même rectangle, donc c’est la même aire !' },
    { t: 'Développer', texte: 'Le nombre devant la parenthèse multiplie **chaque** terme.\n\n$k(a + b) = ka + kb$\n\n$k(a - b) = ka - kb$\n\n$5(x - 2) = 5x - 10$',
      dit: 'Cela s’appelle la distributivité. Le facteur devant la parenthèse est distribué, comme des cartes : chacun en reçoit. Cinq fois x moins deux, cela donne cinq x moins dix. N’oublie pas le deuxième terme, c’est l’erreur classique !' },
    { t: 'Factoriser', texte: 'C’est le chemin inverse : on repère un facteur **commun** et on le met devant.\n\n$6x + 15 = 3 \\times 2x + 3 \\times 5 = 3(2x + 5)$',
      dit: 'Factoriser, c’est faire le chemin à l’envers. Dans six x plus quinze, trois est caché dans les deux termes. Je le mets devant, et entre parenthèses, j’écris ce qui reste. Pour vérifier, je redéveloppe.' },
    { t: 'Réduire', texte: 'On peut compter ensemble des $x$, comme on compte des pommes.\n\n$5x + 3x = (5 + 3)x = 8x$\n\nMais $5x + 3$ ne se réduit **pas** : des pommes et des nombres ne se mélangent pas.', schema: tableau([['Se réduit', 'Ne se réduit pas'], ['$4x + x = 5x$', '$4x + 1$'], ['$7x - 2x = 5x$', '$x^2 + x$'], ['$2 + 3x + 6 = 3x + 8$', '$2a + 3b$']]),
      dit: 'Cinq x plus trois x, c’est huit x. Comme cinq pommes et trois pommes. Mais cinq x plus trois, ça ne se réduit pas. On ne mélange pas les pommes et les nombres. Range ensemble ce qui se ressemble : les x avec les x, les nombres avec les nombres.' },
    { t: 'Pour calculer de tête', texte: 'La distributivité est aussi un truc de calcul mental.\n\n$102 \\times 7 = 100 \\times 7 + 2 \\times 7 = 714$\n\n$13 \\times 8 + 13 \\times 2 = 13 \\times 10 = 130$',
      dit: 'Et tu peux t’en servir tout de suite, pour calculer de tête. Cent deux fois sept, c’est cent fois sept, plus deux fois sept. Sept cent quatorze ! Et treize fois huit plus treize fois deux, c’est treize fois dix. Cent trente, sans effort.' },
  ],
  retenir: ['**Développer** : $k(a + b) = ka + kb$.', '**Factoriser** : $ka + kb = k(a + b)$.', '**Réduire** : on regroupe les $x$ entre eux et les nombres entre eux.'],
  exos: [
    h => { const k = h.entier(2, 9), b = h.entier(2, 9); return { type: 'choix', q: `Développe $${k}(x + ${b})$.`, choix: [`$${k}x + ${k * b}$`, `$${k}x + ${b}$`, `$${k}x + ${k + b}$`, `$${k * b}x$`], bon: 0, aide: 'Chaque terme de la parenthèse est multiplié.', explique: `$${k} \\times x + ${k} \\times ${b} = ${k}x + ${k * b}$.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9); return { type: 'saisie', q: `$${a}x + ${b}x$ est égal à combien de fois $x$ ?`, unite: '$x$', bon: a + b, aide: 'Compte les $x$ comme des pommes.', explique: `$(${a} + ${b})x = ${a + b}x$.` }; },
    { type: 'paires', q: 'Relie les expressions égales.', paires: [['$2(x + 3)$', '$2x + 6$'], ['$3(x + 2)$', '$3x + 6$'], ['$2(x + 6)$', '$2x + 12$'], ['$6(x + 1)$', '$6x + 6$']], aide: 'Développe chaque expression de gauche.', explique: 'Le facteur multiplie les deux termes.' },
    { type: 'choix', q: 'Laquelle ne peut **pas** se réduire ?', choix: ['$4x + 7$', '$4x + 7x$', '$4 + 7$', '$7x - 4x$'], bon: 0, aide: 'Y a-t-il des termes qui se ressemblent ?', explique: '$4x$ et $7$ ne sont pas de la même sorte.' },
    h => { const k = h.entier(2, 5), b = h.entier(6, 9); return { type: 'choix', q: `Factorise $${k}x + ${k * b}$.`, choix: [`$${k}(x + ${b})$`, `$${k}(x + ${k * b})$`, `$${b}(x + ${k})$`, `$${k + k * b}x$`], bon: 0, aide: `${k * b} = ${k} × ?`, explique: `$${k}x + ${k} \\times ${b} = ${k}(x + ${b})$.` }; },
    { type: 'saisie', q: 'Calcule de tête : $37 \\times 6 + 37 \\times 4$', bon: 370, aide: 'Mets 37 en facteur.', explique: '$37 \\times (6 + 4) = 37 \\times 10 = 370$.' },
    { type: 'choix', q: 'Réduis $3x + 5 + 4x - 2$.', choix: ['$7x + 3$', '$7x + 7$', '$10x$', '$12x + 3$'], bon: 0, aide: 'Les $x$ ensemble, les nombres ensemble.', explique: '$3x + 4x = 7x$ et $5 - 2 = 3$.' },
    { type: 'choix', q: 'Développe et réduis $4(x + 3) + 2x$.', choix: ['$6x + 12$', '$6x + 3$', '$4x + 14$', '$18x$'], bon: 0, aide: 'Développe d’abord.', explique: '$4x + 12 + 2x = 6x + 12$.' },
    { type: 'choix', q: 'Pourquoi la somme de trois entiers qui se suivent est-elle **toujours** un multiple de 3 ?', choix: ['$n + (n + 1) + (n + 2) = 3(n + 1)$', 'Parce que $1 + 2 + 3 = 6$', 'Parce qu’il y a trois nombres'], bon: 0, aide: 'Appelle $n$ le premier, et réduis.', explique: 'On trouve $3n + 3$, que l’on factorise : $3(n + 1)$. Une lettre prouve la propriété pour tous les nombres d’un coup.' },
  ],
};
