import { py } from '../../_outils.js';
export default {
  but: 'Écrire et utiliser des fonctions en Python.',
  tuto: [
    { t: 'Définir une fonction', texte: 'Une fonction Python ressemble à une fonction de maths : on lui donne une valeur, elle **renvoie** un résultat.', schema: py('def f(x):\n    return 3 * x + 2\n\nprint(f(4))   # 14'),
      dit: 'Def pour définir, le nom, l’argument entre parenthèses, et return pour renvoyer. Une fois écrite, la fonction peut servir autant de fois que tu veux. F de quatre : quatorze.' },
    { t: 'Plusieurs arguments', texte: 'Une fonction peut recevoir plusieurs valeurs.', schema: py('from math import sqrt\n\ndef distance(xa, ya, xb, yb):\n    a = (xb - xa) ** 2\n    b = (yb - ya) ** 2\n    return sqrt(a + b)\n\nprint(distance(1, 2, 4, 6))\n# affiche 5.0'),
      dit: 'Une fonction peut avoir plusieurs arguments, séparés par des virgules. Celle-ci calcule la distance entre deux points. On importe la racine carrée depuis le module math. L’ordre des arguments compte !' },
    { t: 'return ou print ?', texte: '**return** renvoie la valeur : on peut la réutiliser dans un calcul.\n\n**print** l’affiche seulement à l’écran.\n\nEt return **termine** la fonction : rien n’est exécuté après.',
      dit: 'Ne confonds pas. Print montre le résultat à l’humain, puis l’oublie. Return le rend au programme, qui peut continuer à calculer avec. Et dès que Python rencontre return, il sort de la fonction.' },
    { t: 'Un algorithme complet', texte: 'Encadrer $\\sqrt{2}$ par **balayage** : on avance petit à petit tant que le carré ne dépasse pas 2.', schema: py('def balayage(pas):\n    x = 1\n    while x**2 < 2:\n        x = x + pas\n    return x - pas, x\n\nprint(balayage(0.01))'),
      dit: 'Un vrai algorithme de seconde. Je pars de un, j’avance d’un centième à la fois, tant que le carré reste plus petit que deux. Quand je m’arrête, racine de deux est entre l’avant-dernière et la dernière valeur : entre un virgule quarante et un, et un virgule quarante-deux.' },
    { t: 'Du hasard', texte: 'randint(a, b) renvoie un entier au hasard entre a et b, **compris**.', schema: py('from random import randint\n\ndef somme_des():\n    a = randint(1, 6)\n    b = randint(1, 6)\n    return a + b'),
      dit: 'Avec le module random, ta fonction peut simuler deux dés. Chaque appel donne un résultat différent. Et remarque : au lieu de randint un douze, on ajoute deux dés. Ce n’est pas du tout le même hasard !' },
  ],
  retenir: ['**def** nom(arguments): puis **return** résultat.', '**return** renvoie, **print** affiche.', 'Un appel comme f(4) est remplacé par la valeur renvoyée.'],
  exos: [
    h => { const a = h.entier(2, 5), b = h.entier(1, 9), x = h.entier(2, 9); return { type: 'saisie', q: `Que renvoie f(${x}) ?`, schema: py(`def f(x):\n    y = ${a} * x\n    return y - ${b}`), bon: a * x - b, aide: `x vaut ${x}.`, explique: `${a} × ${x} − ${b} = ${a * x - b}.` }; },
    { type: 'choix', q: 'Quelle fonction calcule l’aire d’un triangle ?', choix: ['def t(b, h): return b * h / 2', 'def t(b, h): return b + h / 2', 'def t(b, h): print(b * h)', 'def t(): return b * h / 2'], bon: 0, aide: 'Il faut deux arguments et un return.', explique: 'Base × hauteur ÷ 2, avec les deux valeurs données en argument.' },
    { type: 'saisie', q: 'Que renvoie g(−3) ?', schema: py('def g(x):\n    if x < 0:\n        return -x\n    return x'), bon: 3, aide: '−3 est-il négatif ?', explique: 'On renvoie −(−3) = 3. Cette fonction calcule la valeur absolue.' },
    { type: 'saisie', q: 'Que renvoie f(f(2)) ?', schema: py('def f(x):\n    return x**2 + 1'), bon: 26, aide: 'Calcule f(2), puis l’image du résultat.', explique: 'f(2) = 5, puis f(5) = 26.' },
    { type: 'choix', q: 'Que teste cette fonction ?', schema: py('def test(n):\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True'), choix: ['si n (au moins 2) est premier', 'si n est pair', 'si n est un carré', 'si n est positif'], bon: 0, aide: 'Elle cherche un diviseur entre 2 et n − 1.', explique: 'Dès qu’un diviseur est trouvé, elle répond faux. Sinon, le nombre est premier.' },
    { type: 'ordre', q: 'Écris une fonction qui renvoie le plus grand de deux nombres.', bon: ['def maxi(a, b):', 'if a > b:', 'return a', 'else:', 'return b'], aide: 'Si a dépasse b, on renvoie a.', explique: 'Un seul des deux return est exécuté.' },
    { type: 'saisie', q: 'Que renvoie seuil(100) ?', schema: py('def seuil(s):\n    n = 0\n    while n**2 < s:\n        n = n + 1\n    return n'), bon: 10, aide: 'Le plus petit n tel que n² atteint 100.', explique: '$9^2 = 81 < 100$, et $10^2 = 100$ : la boucle s’arrête à 10.' },
    { type: 'choix', q: 'Quelle est la différence entre ces deux idées : « randint(2, 12) » et « randint(1, 6) + randint(1, 6) » ?', choix: ['Dans la seconde, 7 sort plus souvent que 2', 'Il n’y en a aucune', 'La première peut donner 1'], bon: 0, aide: 'Pense au tableau de la somme de deux dés.', explique: 'Avec deux dés, il y a six façons de faire 7 et une seule de faire 2. Avec randint(2, 12), toutes les valeurs ont la même chance.' },
  ],
};
