import { fig, P, T, poly, plus } from '../../_outils.js';
const aire = (a, b, c, d, w = [110, 75], t = [70, 55]) => fig(300, 175, [[0, 1].map(i => [0, 1].map(j => { const x = 65 + (i ? w[0] : 0), y = 28 + (j ? t[0] : 0); return [P([[x, y], [x + w[i], y], [x + w[i], y + t[j]], [x, y + t[j]]], ['teinte', 'jaune', 'rose', 'blanc'][i + 2 * j])]; })), T(65 + w[0] / 2, 20, c, 'bleu'), T(65 + w[0] + w[1] / 2, 20, d, 'bleu'), T(50, 28 + t[0] / 2 + 5, a, 'rouge'), T(50, 28 + t[0] + t[1] / 2 + 5, b, 'rouge'), ...[['x²', 0, 0], [`${d}x`, 1, 0], [`${b}x`, 0, 1], [String(b * d), 1, 1]].map(([s, i, j]) => T(65 + (i ? w[0] : 0) + w[i] / 2, 28 + (j ? t[0] : 0) + t[j] / 2 + 6, s))], `Un rectangle de côtés ${a} + ${b} et ${c} + ${d}, coupé en quatre morceaux`);
export default {
  but: 'Développer un produit de deux parenthèses.',
  tuto: [
    { t: 'Quatre morceaux', texte: 'Ce rectangle a pour côtés $x + 2$ et $x + 3$. Son aire est la somme de **quatre** morceaux.\n\n$(x + 2)(x + 3) = x^2 + 3x + 2x + 6$', schema: aire('x', 2, 'x', 3),
      dit: 'Regarde ce rectangle. Il est coupé en quatre morceaux. Un carré d’aire x au carré, deux bandes, et un petit rectangle de six. L’aire totale, c’est la somme des quatre. N’en oublie aucun !' },
    { t: 'La règle', texte: 'Chaque terme de la première parenthèse multiplie **chaque** terme de la deuxième.\n\n$(a + b)(c + d) = ac + ad + bc + bd$',
      dit: 'La règle : chacun salue chacun. Le premier salue les deux d’en face, puis le second salue aussi les deux. Cela fait quatre produits. Trace des petites flèches pour ne rien oublier.' },
    { t: 'Réduire', texte: 'On finit en regroupant les termes en $x$.\n\n$(x + 2)(x + 3) = x^2 + 5x + 6$',
      dit: 'Une fois les quatre produits écrits, on range. Les x au carré, les x, les nombres. Trois x plus deux x, cinq x. On obtient x au carré plus cinq x plus six.' },
    { t: 'Avec des moins', texte: 'Chaque terme voyage **avec son signe**.\n\n$(2x - 3)(x + 4)$\n\n$= 2x^2 + 8x - 3x - 12$\n\n$= 2x^2 + 5x - 12$',
      dit: 'Avec des signes moins, chaque terme garde son signe sur lui. Deux x fois x, deux x au carré. Deux x fois quatre, huit x. Moins trois fois x, moins trois x. Moins trois fois quatre, moins douze. Puis on réduit.' },
    { t: 'Vérifier en dix secondes', texte: 'Remplace $x$ par un petit nombre, par exemple 1.\n\n$(2 - 3)(1 + 4) = -5$\n\n$2 + 5 - 12 = -5$\n\nPareil : c’est sans doute juste.',
      dit: 'Un contrôle rapide : remplace x par un dans les deux écritures. À gauche, moins cinq. À droite, moins cinq aussi. Si les deux résultats sont différents, il y a une erreur, c’est sûr !' },
  ],
  retenir: ['$(a + b)(c + d) = ac + ad + bc + bd$ : **quatre** produits.', 'Chaque terme garde **son signe**.', 'On vérifie en remplaçant $x$ par 1.'],
  exos: [
    { type: 'choix', q: 'Combien de produits faut-il écrire pour développer $(x + 7)(3x - 2)$, avant de réduire ?', choix: ['4', '2', '3', '6'], bon: 0, aide: 'Chacun multiplie chacun.', explique: '$x \\times 3x$, $x \\times (-2)$, $7 \\times 3x$ et $7 \\times (-2)$.' },
    h => { const a = h.entier(1, 5), b = h.entier(6, 9); return { type: 'choix', q: `Développe et réduis $(x + ${a})(x + ${b})$.`, choix: [`$${poly([1, a + b, a * b])}$`, `$x^2 + ${a * b}$`, `$${poly([1, a * b, a + b])}$`, `$${poly([2, a + b, a * b])}$`].filter((c, i, l) => l.indexOf(c) === i), bon: 0, aide: 'Quatre morceaux.', explique: `$x^2 + ${b}x + ${a}x + ${a * b} = ${poly([1, a + b, a * b])}$.` }; },
    { type: 'trous', q: 'Complète le développement de (x + 4)(x − 5).', texte: 'On écrit x² {− 5x|+ 5x} {+ 4x|− 4x} {− 20|+ 20}. On réduit : x² {− x|+ 9x|− 9x} − 20.', aide: 'Le 5 voyage avec son signe moins.', explique: '−5x + 4x = −x, et 4 × (−5) = −20.' },
    { type: 'paires', q: 'Relie les expressions égales.', paires: [['$(x + 1)(x + 6)$', '$x^2 + 7x + 6$'], ['$(x + 2)(x + 3)$', '$x^2 + 5x + 6$'], ['$(x - 1)(x - 6)$', '$x^2 - 7x + 6$'], ['$(x + 6)(x - 1)$', '$x^2 + 5x - 6$']], aide: 'Regarde le dernier terme, puis le terme en $x$.', explique: 'Le nombre seul vient du produit, le terme en $x$ vient de la somme.' },
    h => { const a = h.entier(2, 4), b = h.entier(1, 5), c = h.entier(6, 9); return { type: 'choix', q: `Développe et réduis $(${a}x + ${b})(x - ${c})$.`, choix: [`$${poly([a, b - a * c, -b * c])}$`, `$${poly([a, b + a * c, -b * c])}$`, `$${poly([a, 0, -b * c])}$`, `$${poly([a, b - a * c, b * c])}$`], bon: 0, aide: `$${a}x \\times (-${c})$ et $${b} \\times x$ donnent les termes en $x$.`, explique: `$${a}x^2 - ${a * c}x ${plus(b)}x - ${b * c}$, puis on réduit.` }; },
    { type: 'choix', q: 'Développe $(x + 5)^2$.', choix: ['$x^2 + 10x + 25$', '$x^2 + 25$', '$x^2 + 5x + 25$', '$2x + 10$'], bon: 0, aide: '$(x + 5)^2 = (x + 5)(x + 5)$', explique: '$x^2 + 5x + 5x + 25$. Le terme $10x$ est celui que l’on oublie le plus souvent.' },
    { type: 'choix', q: 'Développe et réduis $(x + 3)(x - 2) - x^2$.', choix: ['$x - 6$', '$5x - 6$', '$-6$', '$2x^2 + x - 6$'], bon: 0, aide: 'Développe d’abord le produit.', explique: '$x^2 + x - 6 - x^2 = x - 6$.' },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9); return { type: 'saisie', q: `$(x + ${a})(x + ${b}) = x^2 + ?\\,x + ${a * b}$. Quel nombre manque ?`, bon: a + b, aide: 'Il vient de deux morceaux.', explique: `$${b}x + ${a}x = ${a + b}x$.` }; },
    { type: 'saisie', q: 'Un terrain carré de côté $x$ est agrandi : 10 m de plus en longueur, 4 m de plus en largeur. De combien l’aire augmente-t-elle si $x = 20$ ?', unite: 'm²', bon: 320, aide: '$(x + 10)(x + 4) - x^2$', explique: '$14x + 40$, et pour $x = 20$ : 280 + 40 = 320 m².' },
  ],
};
