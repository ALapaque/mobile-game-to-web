import { repere } from '../../_outils.js';
const g = (f, alt, M) => repere({ x: [0, 10], y: [0, 4], points: [...Array(11)].map((_, i) => [i, f(i)]), courbes: M ? [[() => M, 'rouge']] : [], nx: 'n', ny: 'u', h: 230 }, alt);
export default {
  but: 'Prouver une convergence sans calculer la limite.',
  tuto: [
    { t: 'Un plafond', texte: '$(u_n)$ est **majorée** s’il existe un nombre M tel que $u_n \\leq M$ pour tout $n$.\n\n**Minorée** : $u_n \\geq m$. **Bornée** : les deux.\n\nIci la suite est majorée par 3, et aussi par 10 !', schema: g(i => 3 - 2.4 * .7 ** i, 'Des points qui montent sous la ligne rouge de hauteur 3', 3),
      dit: 'Majorée : il y a un plafond que la suite ne dépasse jamais. Il y a beaucoup de plafonds possibles : si trois convient, dix aussi. Minorée : il y a un plancher.' },
    { t: 'Le grand théorème', texte: 'Toute suite **croissante et majorée** converge.\n\nToute suite **décroissante et minorée** converge.\n\nMais il **ne donne pas** la limite : elle est inférieure ou égale à M, pas forcément égale.',
      dit: 'Tu montes un escalier, sans jamais dépasser le plafond. Tu finis forcément par te rapprocher d’une certaine hauteur. Cette hauteur existe, mais le théorème ne dit pas laquelle. Ne conclus jamais que la limite est le majorant !' },
    { t: 'Sans plafond', texte: 'Toute suite **croissante et non majorée** tend vers $+\\infty$.\n\n**Preuve** : pour tout nombre A, un terme dépasse A, car A n’est pas un majorant. Comme la suite est croissante, tous les suivants aussi.',
      dit: 'Et sans plafond ? Une suite croissante qui n’est pas majorée part à l’infini. La preuve est à connaître. Prends un nombre A, aussi grand que tu veux. Un terme le dépasse. Et comme la suite monte, tous les termes d’après restent au-dessus.' },
    { t: 'Trouver la limite', texte: '$u_{n+1} = f(u_n)$, avec $f$ **continue**. Si $(u_n)$ converge vers $L$, alors\n\n$L = f(L)$\n\n$u_0 = 1$ et $u_{n+1} = \\sqrt{u_n + 2}$ :\n\n$L = \\sqrt{L + 2}$ donne $L^2 - L - 2 = 0$.\n\n$L = 2$ ou $L = -1$ : c’est **2**.',
      dit: 'Une fois la convergence prouvée, on trouve la limite en résolvant l’équation L égale f de L. Ici, deux candidats : deux et moins un. Mais les termes sont positifs, donc la limite est deux. On élimine l’autre en le justifiant.' },
    { t: 'Le plan complet', texte: '1. Récurrence : $0 \\leq u_n \\leq 2$.\n2. Récurrence : $(u_n)$ est croissante.\n3. Croissante et majorée : elle **converge**.\n4. On résout $L = f(L)$.',
      dit: 'Voici l’exercice de bac le plus classique. Encadrer, prouver le sens de variation, appliquer le théorème, résoudre l’équation. L’ordre est obligatoire : on ne cherche pas la limite avant d’avoir prouvé qu’elle existe.' },
  ],
  retenir: ['Croissante et majorée : **converge**. Décroissante et minorée : **converge**.', 'Croissante non majorée : tend vers $+\\infty$.', 'La limite vérifie $L = f(L)$, **après** avoir prouvé la convergence.'],
  exos: [
    { type: 'choix', q: 'Une suite est croissante et majorée par 7. On peut affirmer que…', choix: ['elle converge vers un nombre inférieur ou égal à 7', 'elle converge vers 7', 'elle tend vers $+\\infty$', 'elle est constante'], bon: 0, aide: 'Le théorème ne donne pas la limite.', explique: 'La limite peut être 7, ou 3, ou 6,5.' },
    { type: 'paires', q: 'Relie chaque suite à ce que l’on peut conclure.', paires: [['croissante et majorée', 'converge'], ['croissante et non majorée', 'tend vers $+\\infty$'], ['décroissante et non minorée', 'tend vers $-\\infty$']], aide: 'Plafond ou pas ?', explique: 'Une suite décroissante et minorée, elle, converge.' },
    { type: 'choix', q: 'Une suite est **bornée**. Converge-t-elle toujours ?', choix: ['Non', 'Oui'], fixe: 1, bon: 0, aide: 'Pense à $(-1)^n$.', explique: '$(-1)^n$ est entre −1 et 1, mais n’a pas de limite.' },
    { type: 'choix', q: 'Quel est le **meilleur** majorant de la suite représentée ?', schema: g(i => 2 - 1.5 * .6 ** i, 'Des points qui montent vers la hauteur 2'), choix: ['2', '4', '1,5', '0,5'], bon: 0, aide: 'Le plus petit plafond.', explique: '4 est aussi un majorant, mais 2 est le plus petit.' },
    h => { const a = h.un([2, 4, 5]), L = h.entier(2, 9), c = L * (a - 1); return { type: 'saisie', q: `$(u_n)$ converge et $u_{n+1} = \\frac{u_n + ${c}}{${a}}$. Quelle est sa limite ?`, bon: L, aide: 'Résous $L = f(L)$.', explique: `$${a}L = L + ${c}$, donc $${a - 1 === 1 ? '' : a - 1}L = ${c}$ et $L = ${L}$.` }; },
    { type: 'ordre', q: '$u_0 = 1$ et $u_{n+1} = \\sqrt{u_n + 2}$. Remets dans l’ordre la recherche de la limite.', bon: ['Prouver que $0 \\leq u_n \\leq 2$', 'Prouver que la suite est croissante', 'En déduire qu’elle converge', 'Résoudre $L = \\sqrt{L + 2}$', 'Garder la solution positive'], aide: 'Existence d’abord, valeur ensuite.', explique: 'La limite est 2.' },
    { type: 'choix', q: '$u_{n+1} = 2u_n$ et $u_0 = 1$. Un élève résout $L = 2L$ et conclut : « la limite est 0 ». Quelle est son erreur ?', choix: ['La suite ne converge pas', 'Il a mal résolu l’équation', 'Il n’y a pas d’erreur'], bon: 0, aide: 'Calcule les premiers termes.', explique: '1, 2, 4, 8… tend vers $+\\infty$. L’équation n’a de sens que si la limite existe.' },
    { type: 'choix', q: 'Une suite décroissante a tous ses termes positifs. Alors…', choix: ['elle converge', 'elle converge vers 0', 'elle tend vers $-\\infty$', 'on ne peut rien dire'], bon: 0, aide: 'Quel est son plancher ?', explique: 'Elle est minorée par 0. Sa limite est positive ou nulle, mais pas forcément 0.' },
  ],
};
