import { droite, tableau } from '../../../../js/schemas.js';
const s = v => v < 0 ? `−${-v}` : `+${v}`, p = v => `(${s(v)})`, r = v => v < 0 ? `−${-v}` : `${v}`;
export default {
  but: 'Additionner deux nombres relatifs, avec ou sans droite graduée.',
  tuto: [
    { t: 'Un ascenseur', texte: 'Un nombre relatif a un **signe** et une **distance à zéro**.\n\nDans un immeuble, +3 est le troisième étage et −2 le deuxième sous-sol. Additionner, c’est **se déplacer** : un nombre positif fait monter, un nombre négatif fait descendre.',
      schema: droite({ de: -5, a: 5, points: [[-2, 'sous-sol'], [3, 'étage']], alt: 'Droite graduée de −5 à 5, avec −2 et 3 marqués' }),
      dit: 'Un nombre relatif, c’est deux choses : un signe, et une distance à zéro. Pense à un ascenseur. Plus trois, c’est le troisième étage. Moins deux, c’est le deuxième sous-sol. Additionner, c’est se déplacer. Un nombre positif te fait monter. Un nombre négatif te fait descendre.' },
    { t: 'Deux nombres de même signe', texte: 'On part de −2, puis on descend encore de 3.\n\n$(-2) + (-3) = -5$\n\nLes deux déplacements vont **dans le même sens** : les distances s’ajoutent, et le signe ne change pas.',
      schema: droite({ de: -6, a: 2, points: [[-2, 'départ']], sauts: [[-2, -5, '−3']], alt: 'Un saut de −2 à −5' }),
      dit: 'Premier cas : les deux nombres ont le même signe. On part de moins deux, et on descend encore de trois. On arrive à moins cinq. Les deux déplacements vont dans le même sens. Alors les distances s’ajoutent, et le signe ne change pas.' },
    { t: 'Deux nombres de signes contraires', texte: 'On part de −4, puis on monte de 7. On passe par zéro et on arrive à 3.\n\n$(-4) + (+7) = +3$\n\nLes déplacements **se contrarient** : on soustrait les distances, $7 - 4 = 3$.',
      schema: droite({ de: -5, a: 5, points: [[-4, 'départ']], sauts: [[-4, 3, '+7']], alt: 'Un saut de −4 à 3' }),
      dit: 'Deuxième cas : les signes sont contraires. On part de moins quatre, et on monte de sept. On passe par zéro, et on arrive à trois. Ici, les déplacements se contrarient. Alors on soustrait les distances : sept moins quatre, égale trois.' },
    { t: 'Quel signe gagne ?', texte: 'Le résultat prend le signe du nombre **le plus loin de zéro**.\n\nDans $(+2) + (-6)$, 6 est plus grand que 2 : c’est le signe − qui l’emporte. Puis $6 - 2 = 4$, donc le résultat est ==−4==.',
      schema: droite({ de: -6, a: 4, points: [[2, 'départ']], sauts: [[2, -4, '−6']], alt: 'Un saut de 2 à −4' }),
      dit: 'Mais alors, quel signe choisir ? Celui du nombre le plus loin de zéro. Regarde : plus deux, plus moins six. Six est plus grand que deux. C’est donc le signe moins qui l’emporte. Ensuite, six moins deux, égale quatre. Le résultat est moins quatre.' },
    { t: 'La méthode', texte: 'Avant de calculer, regarde toujours **les deux signes**. C’est la seule question à se poser.',
      schema: tableau([['Les signes', 'Les distances', 'Le signe du résultat'], ['Pareils', 'on ajoute', 'le même'], ['Contraires', 'on soustrait', 'celui du plus loin de zéro']]),
      dit: 'Voici la méthode. Avant de calculer, regarde les deux signes. S’ils sont pareils, ajoute les distances, et garde le signe. S’ils sont contraires, soustrais les distances, et prends le signe du nombre le plus loin de zéro. C’est tout ! À toi de jouer.' },
  ],
  retenir: ['**Même signe** : on ajoute les distances à zéro et on garde le signe.', '**Signes contraires** : on soustrait les distances à zéro et on prend le signe du nombre le plus loin de zéro.', 'Deux nombres **opposés** ont pour somme 0 : $(-5) + (+5) = 0$.'],
  exos: [
    { type: 'place', q: 'On part de −1 et on ajoute +4. Touche le point d’arrivée.', droite: { de: -5, a: 5 }, bon: 3, aide: 'Ajouter un nombre positif fait avancer vers la droite.', explique: 'De −1, quatre pas vers la droite : 0, 1, 2, 3.' },
    h => { const a = h.entier(-4, 4), b = -h.entier(2, 5), c = Math.max(-6, a + b), d = c - a; return { type: 'place', q: `On part de ${r(a)} et on ajoute ${s(d)}. Touche le point d’arrivée.`, droite: { de: -6, a: 6 }, bon: c, aide: 'Ajouter un nombre négatif fait reculer vers la gauche.', explique: `De ${r(a)}, ${-d} pas vers la gauche : on arrive à ${r(c)}.` }; },
    h => { const a = h.entier(2, 9), b = h.entier(2, 9); return { type: 'saisie', q: `$${p(-a)} + ${p(-b)} =$`, bon: -(a + b), aide: 'Les deux signes sont pareils. Que fait-on des distances ?', explique: `Même signe : on ajoute ${a} et ${b}, et on garde le signe −.` }; },
    h => { const a = h.entier(2, 6), b = a + h.entier(1, 6); return { type: 'saisie', q: `$${p(-a)} + ${p(b)} =$`, bon: b - a, aide: 'Les signes sont contraires. Lequel des deux nombres est le plus loin de zéro ?', explique: `Signes contraires : ${b} − ${a} = ${b - a}. Le plus loin de zéro est ${s(b)}, donc le résultat est positif.` }; },
    { type: 'choix', q: 'Quel sera le signe de $(+8) + (-13)$ ?', choix: ['Négatif', 'Positif', 'Ni l’un ni l’autre : c’est 0'], bon: 0, aide: 'Compare les distances à zéro : 8 et 13.', explique: '13 est plus loin de zéro que 8 : le signe − l’emporte. Le résultat est −5.' },
    h => { const a = h.entier(1, 5), b = a + h.entier(2, 7); return { type: 'saisie', q: `$${p(a)} + ${p(-b)} =$`, bon: a - b, aide: 'Soustrais les distances, puis choisis le signe.', explique: `Signes contraires : ${b} − ${a} = ${b - a}. Le plus loin de zéro est ${s(-b)}, donc le résultat est négatif.` }; },
    { type: 'paires', q: 'Relie chaque somme à son résultat.', paires: [['$(-3) + (-4)$', '−7'], ['$(-3) + (+4)$', '+1'], ['$(+3) + (-4)$', '−1'], ['$(+3) + (-3)$', '0']], aide: 'Commence par celle dont les signes sont pareils.', explique: 'Les distances sont les mêmes, mais ce sont les signes qui décident.' },
    h => { const a = h.entier(2, 6), b = a + h.entier(3, 7); return { type: 'saisie', q: `Ce matin, il faisait −${a} °C. À midi, la température a augmenté de ${b} °C. Quelle température fait-il à midi ?`, unite: '°C', bon: b - a, aide: `Écris l’addition : $${p(-a)} + ${p(b)}$.`, explique: `$${p(-a)} + ${p(b)} = ${s(b - a)}$. Il fait ${b - a} °C.` }; },
    { type: 'choix', q: 'Léo écrit $(-6) + (-2) = -4$. Quelle est son erreur ?', choix: ['Il a soustrait les distances alors que les signes sont pareils', 'Il s’est trompé de signe', 'Il n’y a pas d’erreur'], bon: 0, aide: 'Refais le trajet : on part de −6 et on descend encore de 2.', explique: 'Les deux nombres sont négatifs : on ajoute 6 et 2. Le résultat est −8.' },
  ],
};
