import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Calculer l’espérance et la variance d’une somme.',
  tuto: [
    { t: 'L’espérance est linéaire', texte: 'Pour toutes variables $X$ et $Y$ :\n\n$E(X + Y) = E(X) + E(Y)$\n\n$E(aX + b) = aE(X) + b$\n\nAucune condition.',
      dit: 'Deux jeux à la fois : le gain moyen total est la somme des gains moyens. Toujours vrai, même si les jeux sont liés. Et si on double les gains, puis on ajoute trois euros, la moyenne suit : double, plus trois.' },
    { t: 'La variance, sous condition', texte: 'Si $X$ et $Y$ sont **indépendantes** :\n\n$V(X + Y) = V(X) + V(Y)$\n\nEt toujours :\n\n$V(aX) = a^2V(X)$ et $V(X + b) = V(X)$',
      dit: 'Pour la variance, il faut l’indépendance. Et attention au carré : si on double les gains, la variance est multipliée par quatre. Ajouter une constante ne change rien : tout se décale, mais la dispersion reste la même.' },
    { t: 'Les écarts types ne s’ajoutent pas', texte: '$X$ et $Y$ indépendantes, d’écarts types 3 et 4.\n\n$V(X + Y) = 9 + 16 = 25$\n\nÉcart type de la somme : $\\sqrt{25} = 5$, et non 7.',
      dit: 'Le piège classique. Trois et quatre donnent cinq, comme dans Pythagore. Passe toujours par les variances : élève au carré, additionne, puis prends la racine.' },
    { t: 'L’échantillon', texte: '$X_1, \\ldots, X_n$ indépendantes, de même loi que $X$.\n\n**Somme** $S_n$ et **moyenne** $M_n = \\frac{S_n}{n}$ :', schema: tableau([['', 'Somme $S_n$', 'Moyenne $M_n$'], ['Espérance', '$nE(X)$', '$E(X)$'], ['Variance', '$nV(X)$', '$\\frac{V(X)}{n}$'], ['Écart type', '$\\sqrt{n}\\,\\sigma$', '$\\frac{\\sigma}{\\sqrt{n}}$']]),
      dit: 'On répète la même expérience n fois. La moyenne garde la même espérance, mais sa variance est divisée par n. Plus l’échantillon est grand, plus la moyenne est stable. C’est tout le principe des sondages.' },
    { t: 'Retrouver la binomiale', texte: 'Une variable de Bernoulli vaut 1 (probabilité $p$) ou 0 :\n\n$E = p$ et $V = p(1 - p)$\n\nLa loi $B(n ; p)$ est une somme de $n$ telles variables indépendantes :\n\n$E = np$ et $V = np(1 - p)$',
      dit: 'Voilà enfin la preuve des formules de la loi binomiale. Compter les succès, c’est ajouter des uns et des zéros. Chaque épreuve a pour espérance p. On additionne n fois : n p. Une leçon éclaire l’autre.' },
  ],
  retenir: ['$E(X + Y) = E(X) + E(Y)$, **toujours**.', '$V(X + Y) = V(X) + V(Y)$ si $X$ et $Y$ sont **indépendantes**.', '$E(M_n) = E(X)$ et $V(M_n) = \\frac{V(X)}{n}$.'],
  exos: [
    h => { const e = h.entier(2, 9), a = h.entier(2, 5), b = h.signe() * h.entier(1, 6); return { type: 'saisie', q: `$E(X) = ${e}$. Calcule $E(${a}X ${b < 0 ? '-' : '+'} ${Math.abs(b)})$.`, bon: a * e + b, aide: '$aE(X) + b$', explique: `$${a} \\times ${e} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${a * e + b}$.` }; },
    h => { const v = h.entier(2, 9), a = h.entier(2, 5), b = h.entier(1, 9); return { type: 'saisie', q: `$V(X) = ${v}$. Calcule $V(${a}X + ${b})$.`, bon: a * a * v, aide: 'La constante ne compte pas, et le coefficient passe au carré.', explique: `$${a}^2 \\times ${v} = ${a * a * v}$.` }; },
    { type: 'saisie', q: '$X$ et $Y$ sont indépendantes, d’écarts types 6 et 8. Quel est l’écart type de $X + Y$ ?', bon: 10, aide: 'Ajoute les **variances**.', explique: '$\\sqrt{36 + 64} = \\sqrt{100}$.' },
    { type: 'choix', q: 'Pour quelle égalité faut-il que $X$ et $Y$ soient **indépendantes** ?', choix: ['$V(X + Y) = V(X) + V(Y)$', '$E(X + Y) = E(X) + E(Y)$', '$E(2X) = 2E(X)$', '$V(X + 5) = V(X)$'], bon: 0, aide: 'L’espérance est toujours linéaire.', explique: 'Exemple : si $Y = X$, $V(2X) = 4V(X)$, et non $2V(X)$.' },
    { type: 'saisie', q: 'On lance 10 dés équilibrés. Quelle est l’espérance de la **somme** ?', bon: 35, aide: 'Pour un dé : 3,5.', explique: '10 × 3,5 = 35.' },
    { type: 'saisie', q: 'Une variable a pour écart type 12. Quel est l’écart type de la **moyenne** d’un échantillon de taille 36 ?', bon: 2, aide: '$\\frac{\\sigma}{\\sqrt{n}}$', explique: '$\\frac{12}{6} = 2$.' },
    { type: 'choix', q: 'On veut diviser par 2 l’écart type de la moyenne. Il faut un échantillon…', choix: ['4 fois plus grand', '2 fois plus grand', '2 fois plus petit', '$\\sqrt{2}$ fois plus grand'], bon: 0, aide: '$\\sqrt{n}$ doit doubler.', explique: '$\\sqrt{4n} = 2\\sqrt{n}$. La précision coûte cher !' },
    { type: 'saisie', q: 'Une attraction coûte 2 € par visiteur en entretien, et l’entrée est à 5 €. Il vient en moyenne 300 personnes par jour. Quel est le bénéfice **moyen** par jour ?', unite: '€', bon: 900, aide: '$E(3X)$', explique: '3 € par personne : 3 × 300 = 900.' },
  ],
};
