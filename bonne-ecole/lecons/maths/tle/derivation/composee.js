import { tableau } from '../../../../js/schemas.js';
import { poly } from '../../_outils.js';
export default {
  but: 'Dériver une fonction composée.',
  tuto: [
    { t: 'Une fonction dans une autre', texte: '$v \\text{∘} u$ : on applique d’abord $u$, puis $v$.\n\n$(v \\text{∘} u)(x) = v(u(x))$\n\n$\\sqrt{x^2 + 1}$ : d’abord $u(x) = x^2 + 1$, puis la racine.',
      dit: 'Composer, c’est enchaîner. Comme mettre ses chaussettes, puis ses chaussures. D’abord x au carré plus un, puis la racine carrée. L’ordre est essentiel : commence toujours par ce qui est à l’intérieur.' },
    { t: 'La formule', texte: '$(v \\text{∘} u)\' = u\' \\times (v\' \\text{∘} u)$\n\nOn dérive l’**extérieur**, sans toucher à l’intérieur, puis on **multiplie** par la dérivée de l’intérieur.',
      dit: 'Pour dériver, deux temps. Dérive l’enveloppe, en laissant l’intérieur tranquille. Puis multiplie par la dérivée de l’intérieur. Ce facteur, u prime, c’est celui que tout le monde oublie.' },
    { t: 'Les cas à connaître', texte: 'Ils viennent tous de la même formule.', schema: tableau([['Fonction', 'Dérivée'], ['$u^n$', '$n u\' u^{n-1}$'], ['$\\sqrt{u}$', '$\\frac{u\'}{2\\sqrt{u}}$'], ['$e^u$', '$u\' e^u$'], ['$\\frac{1}{u}$', '$-\\frac{u\'}{u^2}$']]),
      dit: 'Quatre formules très utiles. Remarque : dans chacune, il y a un u prime. C’est la signature de la composée. Si tu as oublié le u prime, ta dérivée est fausse.' },
    { t: 'Des exemples', texte: '$f(x) = (3x + 1)^5$ : $f\'(x) = 15(3x + 1)^4$\n\n$g(x) = e^{x^2}$ : $g\'(x) = 2x\\,e^{x^2}$\n\n$h(x) = \\sqrt{x^2 + 1}$ : $h\'(x) = \\frac{x}{\\sqrt{x^2 + 1}}$',
      dit: 'Premier exemple : le cinq descend, l’exposant devient quatre, et on multiplie par trois. Quinze. Deuxième : l’exponentielle ne change pas, on multiplie par deux x. Troisième : deux x sur deux racines, les deux se simplifient.' },
    { t: 'Dériver deux fois', texte: 'La **dérivée seconde** $f\'\'$ est la dérivée de $f\'$.\n\n$f(x) = x^3 - 6x^2$\n\n$f\'(x) = 3x^2 - 12x$\n\n$f\'\'(x) = 6x - 12$\n\nPosition, vitesse, **accélération** !',
      dit: 'Et si on dérive encore ? On obtient la dérivée seconde. En physique, la dérivée de la position est la vitesse, et la dérivée de la vitesse est l’accélération. Dans la prochaine leçon, elle nous dira comment la courbe se creuse.' },
  ],
  retenir: ['$(v \\text{∘} u)\' = u\' \\times (v\' \\text{∘} u)$', '$(e^u)\' = u\' e^u$, $(u^n)\' = n u\' u^{n-1}$, $(\\sqrt{u})\' = \\frac{u\'}{2\\sqrt{u}}$', 'N’oublie jamais le facteur $u\'$.'],
  exos: [
    h => { const a = h.entier(2, 5), k = h.entier(3, 6), b = h.entier(1, 7); return { type: 'saisie', q: `$f(x) = (${a}x + ${b})^${k}$. Alors $f'(x) = ?\\,(${a}x + ${b})^{${k - 1}}$. Quel nombre manque ?`, bon: a * k, aide: '$n u\' u^{n-1}$', explique: `${k} × ${a} = ${a * k}.` }; },
    { type: 'paires', q: 'Relie chaque fonction à sa dérivée.', paires: [['$e^{2x}$', '$2e^{2x}$'], ['$e^{x^2}$', '$2xe^{x^2}$'], ['$e^{-x}$', '$-e^{-x}$'], ['$(x^2 + 1)^2$', '$4x(x^2 + 1)$']], aide: 'Cherche $u\'$.', explique: 'Pour la dernière : $2 \\times 2x \\times (x^2 + 1)$.' },
    { type: 'choix', q: 'Dérive $f(x) = \\sqrt{5x + 1}$.', choix: ['$\\frac{5}{2\\sqrt{5x + 1}}$', '$\\frac{1}{2\\sqrt{5x + 1}}$', '$\\frac{5}{\\sqrt{5x + 1}}$', '$\\frac{\\sqrt{5x + 1}}{2}$'], bon: 0, aide: '$\\frac{u\'}{2\\sqrt{u}}$', explique: '$u = 5x + 1$ et $u\' = 5$.' },
    { type: 'choix', q: 'Dans $e^{3x^2 - x}$, quelle est la fonction **intérieure** ?', choix: ['$3x^2 - x$', '$e^x$', '$6x - 1$', '$3x^2$'], bon: 0, aide: 'Que calcule-t-on en premier ?', explique: 'On calcule l’exposant, puis l’exponentielle.' },
    h => { const a = h.entier(1, 3), b = h.entier(1, 6), x = h.entier(1, 3); return { type: 'saisie', q: `$f(x) = ${poly([a, -b, 0, 0])}$. Calcule $f''(${x})$.`, bon: 6 * a * x - 2 * b, aide: 'Dérive deux fois.', explique: `$f''(x) = ${poly([6 * a, -2 * b])}$.` }; },
    { type: 'choix', q: 'Dérive $f(x) = xe^{-x^2}$.', choix: ['$(1 - 2x^2)e^{-x^2}$', '$-2x^2e^{-x^2}$', '$e^{-x^2}$', '$(1 - 2x)e^{-x^2}$'], bon: 0, aide: 'Un produit, avec une composée.', explique: '$e^{-x^2} + x \\times (-2x)e^{-x^2}$.' },
    { type: 'choix', q: 'Dérive $f(x) = \\frac{1}{(2x + 3)^2}$.', choix: ['$-\\frac{4}{(2x + 3)^3}$', '$-\\frac{2}{(2x + 3)^3}$', '$\\frac{4}{(2x + 3)^3}$', '$-\\frac{1}{(2x + 3)^4}$'], bon: 0, aide: '$(2x + 3)^{-2}$', explique: '$-2 \\times 2 \\times (2x + 3)^{-3}$.' },
    { type: 'saisie', q: 'La position d’un mobile est $x(t) = t^3 - 2t$ (en mètres). Quelle est son **accélération** à $t = 2$ s ?', unite: 'm/s²', bon: 12, aide: 'La dérivée seconde.', explique: '$x\'(t) = 3t^2 - 2$ et $x\'\'(t) = 6t$.' },
  ],
};
