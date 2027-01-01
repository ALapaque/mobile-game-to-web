import { tableau } from '../../../../js/schemas.js';
import { n, poly } from '../../_outils.js';
export default {
  but: 'Dériver un produit, un inverse, un quotient.',
  tuto: [
    { t: 'Le piège du produit', texte: 'La dérivée d’un produit **n’est pas** le produit des dérivées !\n\n$x \\times x = x^2$ a pour dérivée $2x$.\n\nMais $1 \\times 1 = 1$…',
      dit: 'Pour une somme, on dérive chaque terme. Pour un produit, on aimerait faire pareil. Hélas, c’est faux. Regarde x fois x : la dérivée est deux x. Le produit des dérivées donnerait un. Il faut une autre formule.' },
    { t: 'La bonne formule', texte: '$(uv)\' = u\'v + uv\'$\n\n$f(x) = (3x + 1)(x^2 - 4)$\n\n$u = 3x + 1$ et $u\' = 3$\n\n$v = x^2 - 4$ et $v\' = 2x$\n\n$f\'(x) = 3(x^2 - 4) + 2x(3x + 1)$',
      dit: 'U prime v, plus u v prime. Chacun son tour se fait dériver, pendant que l’autre attend. Écris toujours u, u prime, v, v prime avant de commencer. Cela prend dix secondes et évite les erreurs.' },
    { t: 'L’inverse', texte: 'Quand $v$ ne s’annule pas :\n\n$(\\frac{1}{v})\' = -\\frac{v\'}{v^2}$\n\n$\\frac{1}{x^2 + 1}$ a pour dérivée $-\\frac{2x}{(x^2 + 1)^2}$.',
      dit: 'Pour l’inverse d’une fonction : moins v prime, sur v au carré. C’est la même idée que pour un sur x, où v prime vaut un. N’oublie ni le signe moins, ni le carré.' },
    { t: 'Le quotient', texte: '$(\\frac{u}{v})\' = \\frac{u\'v - uv\'}{v^2}$\n\n$f(x) = \\frac{2x + 1}{x - 3}$\n\n$f\'(x) = \\frac{2(x - 3) - (2x + 1)}{(x - 3)^2}$\n\n$f\'(x) = \\frac{-7}{(x - 3)^2}$',
      dit: 'Pour un quotient : u prime v, moins u v prime, sur v au carré. Cette fois il y a un moins, donc l’ordre compte. Mets des parenthèses ! Et ne développe pas le dénominateur : un carré, c’est parfait pour étudier le signe.' },
    { t: 'Le mémo', texte: 'Quatre formules pour tout dériver.', schema: tableau([['Fonction', 'Dérivée'], ['$u + v$', '$u\' + v\'$'], ['$uv$', '$u\'v + uv\'$'], ['$\\frac{1}{v}$', '$-\\frac{v\'}{v^2}$'], ['$\\frac{u}{v}$', '$\\frac{u\'v - uv\'}{v^2}$']]),
      dit: 'Voilà ton mémo. Avant de dériver, demande-toi : quelle est la dernière opération que je ferais pour calculer f de x ? Une somme, un produit, un quotient ? C’est elle qui décide de la formule.' },
  ],
  retenir: ['$(uv)\' = u\'v + uv\'$', '$(\\frac{1}{v})\' = -\\frac{v\'}{v^2}$', '$(\\frac{u}{v})\' = \\frac{u\'v - uv\'}{v^2}$'],
  exos: [
    { type: 'choix', q: 'Quelle formule est juste ?', choix: ['$(uv)\' = u\'v + uv\'$', '$(uv)\' = u\'v\'$', '$(uv)\' = u\'v - uv\'$', '$(uv)\' = u\' + v\'$'], bon: 0, aide: 'Chacun son tour.', explique: 'Le signe moins, c’est pour le quotient.' },
    { type: 'trous', q: 'Dérive f(x) = x²(5x − 1).', texte: 'u = x² et u′ = {2x|x|2}. v = 5x − 1 et v′ = {5|5x|4}. f′(x) = {2x|5}(5x − 1) + {5x²|5x|x²} = 15x² {− 2x|+ 2x}.', aide: 'u′v + uv′', explique: '$10x^2 - 2x + 5x^2 = 15x^2 - 2x$.' },
    { type: 'choix', q: 'Dérive $f(x) = \\frac{1}{3x + 2}$.', choix: ['$-\\frac{3}{(3x + 2)^2}$', '$\\frac{3}{(3x + 2)^2}$', '$-\\frac{1}{(3x + 2)^2}$', '$\\frac{1}{3}$'], bon: 0, aide: '$-\\frac{v\'}{v^2}$', explique: '$v = 3x + 2$ et $v\' = 3$.' },
    { type: 'choix', q: 'Dérive $f(x) = x\\sqrt{x}$ pour $x > 0$.', choix: ['$\\frac{3}{2}\\sqrt{x}$', '$\\frac{1}{2\\sqrt{x}}$', '$\\sqrt{x}$', '$2\\sqrt{x}$'], bon: 0, aide: '$\\frac{x}{\\sqrt{x}} = \\sqrt{x}$', explique: '$\\sqrt{x} + x \\times \\frac{1}{2\\sqrt{x}} = \\sqrt{x} + \\frac{1}{2}\\sqrt{x}$.' },
    h => { const a = h.entier(1, 5), b = h.entier(1, 6), c = h.entier(1, 6), k = a * c - b || 2, B = a * c - k; return { type: 'saisie', q: `$f(x) = \\frac{${poly([a, B])}}{x + ${c}}$. On trouve $f'(x) = \\frac{?}{(x + ${c})^2}$. Quel nombre manque ?`, bon: k, aide: '$u\'v - uv\'$', explique: `$${a === 1 ? '' : a}(x + ${c}) - (${poly([a, B])}) = ${n(k)}$.` }; },
    { type: 'saisie', q: '$u(2) = 3$, $u\'(2) = 4$, $v(2) = 5$, $v\'(2) = -1$. Calcule $(uv)\'(2)$.', bon: 17, aide: '$u\'v + uv\'$', explique: '$4 \\times 5 + 3 \\times (-1) = 17$.' },
    { type: 'choix', q: 'Quel est le signe de la dérivée $f\'(x) = \\frac{-7}{(x - 3)^2}$ ?', choix: ['toujours négatif', 'toujours positif', 'négatif si $x < 3$ seulement', 'positif si $x > 3$'], bon: 0, aide: 'Un carré est positif.', explique: 'Le numérateur est négatif, le dénominateur positif.' },
    { type: 'choix', q: 'Pour dériver $\\frac{x^2 + 3x}{5}$, le plus simple est de…', choix: ['dériver le haut, et garder $\\frac{1}{5}$', 'utiliser la formule du quotient', 'utiliser la formule du produit'], bon: 0, aide: '5 est une constante.', explique: '$\\frac{1}{5}(x^2 + 3x)$ a pour dérivée $\\frac{1}{5}(2x + 3)$.' },
  ],
};
