import { tableau } from '../../../../js/schemas.js';
import { fig, P, T, arc, egal } from '../../_outils.js';
const A = [55, 30], B = [20, 130], C = [145, 130], m = ([x, y]) => [330 - x, y], d = ([x, y]) => [x + 165, y];
/** Deux triangles, avec ce qui est marqué égal : q = 'abc' : côtés AB, BC, CA ; 'PQR' : angles en A, B, C. */
const duo = (q, alt, tr = m) => fig(330, 160, [[x => x, 'teinte'], [tr, 'jaune']].map(([f, c]) => { const [a, b, e] = [A, B, C].map(f); return [P([a, b, e], c), q.includes('a') ? egal(a, b, 1) : '', q.includes('b') ? egal(b, e, 2) : '', q.includes('c') ? egal(e, a, 3) : '', q.includes('P') ? arc(b, a, e, '', 20) : '', q.includes('Q') ? arc(a, b, e, '', 20) : '', q.includes('R') ? arc(b, e, a, '', 26, 'bleu') : '']; }), alt);
export default {
  but: 'Reconnaître deux triangles égaux et s’en servir pour prouver.',
  tuto: [
    { t: 'Superposables', texte: 'Deux triangles sont **égaux** quand on peut les **superposer**, quitte à en retourner un.\n\nIls ont alors leurs trois côtés égaux et leurs trois angles égaux, deux à deux.', schema: duo('abcPQR', 'Deux triangles superposables, l’un étant retourné'),
      dit: 'Découpe ces deux triangles, retourne le jaune : il se pose exactement sur le bleu. On dit que les triangles sont égaux. Leurs trois côtés sont égaux deux à deux, et leurs trois angles aussi.' },
    { t: 'Trois informations suffisent', texte: 'Pas besoin de vérifier les 6 égalités ! Premier cas : les **trois côtés** sont égaux deux à deux.', schema: duo('abc', 'Deux triangles avec les trois côtés marqués égaux'),
      dit: 'Faut-il vérifier les six égalités ? Non, trois bien choisies suffisent. Premier cas : les trois côtés. Avec trois baguettes données, on ne peut fabriquer qu’un seul triangle.' },
    { t: 'Un angle entre deux côtés', texte: 'Deuxième cas : **deux côtés** égaux, et l’**angle compris entre eux** égal.', schema: duo('abQ', 'Deux triangles avec deux côtés et l’angle compris égaux'),
      dit: 'Deuxième cas : deux côtés, et l’angle entre ces deux côtés. Comme un compas ouvert toujours pareil. Attention, l’angle doit être coincé entre les deux côtés. Ailleurs, cela ne prouve rien.' },
    { t: 'Un côté entre deux angles', texte: 'Troisième cas : **un côté** égal, et les **deux angles** qui le touchent égaux.', schema: duo('bQR', 'Deux triangles avec un côté et les deux angles adjacents égaux'),
      dit: 'Troisième cas : un côté, et les deux angles posés à ses extrémités. Les deux autres côtés n’ont plus le choix, ils se coupent toujours au même endroit.' },
    { t: 'Trois angles ? Non !', texte: 'Trois angles égaux ne suffisent **pas** : les triangles ont la même forme, mais peut-être pas la même taille.', schema: tableau([['Ce qu’on sait', 'Égaux ?'], ['3 côtés', 'oui'], ['2 côtés et l’angle entre eux', 'oui'], ['1 côté et ses 2 angles', 'oui'], ['3 angles', 'pas sûr']]),
      dit: 'Et trois angles ? Là, non ! Pense à une petite équerre et à une grande équerre : mêmes angles, mais pas la même taille. Il faut au moins une longueur pour être sûr.' },
  ],
  retenir: ['Triangles **égaux** : superposables.', 'Trois cas : **3 côtés**, **2 côtés et l’angle entre eux**, **1 côté et ses 2 angles**.', 'Trois angles égaux ne suffisent **pas**.'],
  exos: [
    { type: 'choix', q: 'Quel cas d’égalité reconnais-tu ?', schema: duo('bQR', 'Un côté marqué et deux angles marqués', d), choix: ['Un côté et ses deux angles', 'Trois côtés', 'Deux côtés et l’angle entre eux'], bon: 0, aide: 'Compte les petits traits et les arcs.', explique: 'Un seul côté est marqué, avec ses deux angles.' },
    { type: 'choix', q: 'Quel cas d’égalité s’applique ici ?', schema: duo('bcR', 'Deux côtés marqués et l’angle entre eux'), choix: ['Deux côtés et l’angle entre eux', 'Trois côtés', 'Un côté et ses deux angles'], bon: 0, aide: 'L’angle marqué est-il entre les deux côtés marqués ?', explique: 'Les deux côtés marqués se rejoignent au sommet de l’angle marqué.' },
    { type: 'choix', q: 'Deux triangles ont des angles de 50°, 60° et 70°. Sont-ils égaux ?', choix: ['On ne peut pas savoir', 'Oui', 'Non'], bon: 0, aide: 'Connaît-on une longueur ?', explique: 'Ils ont la même forme, mais l’un peut être plus grand que l’autre.' },
    { type: 'paires', q: 'Les triangles ABC et RST sont égaux : A correspond à R, B à S et C à T. Relie.', paires: [['AB', 'RS'], ['BC', 'ST'], ['AC', 'RT'], ['$\\widehat{ABC}$', '$\\widehat{RST}$']], aide: 'Remplace chaque lettre par sa correspondante.', explique: 'On garde l’ordre des lettres : A devient R, B devient S, C devient T.' },
    { type: 'saisie', q: 'DEF et MNP sont égaux : D correspond à M, E à N, F à P. $\\widehat{D} = 40°$ et $\\widehat{E} = 75°$. Combien mesure $\\widehat{P}$ ?', unite: '°', bon: 65, aide: 'P correspond à F. Quelle est la somme des angles ?', explique: '$\\widehat{F} = 180 - 40 - 75 = 65$°, et $\\widehat{P} = \\widehat{F}$.' },
    { type: 'choix', q: 'AB = DE, BC = EF. Que faut-il en plus pour prouver que ABC et DEF sont égaux ?', choix: ['$\\widehat{B} = \\widehat{E}$', '$\\widehat{A} = \\widehat{D}$', '$\\widehat{C} = \\widehat{F}$'], bon: 0, aide: 'L’angle doit être entre les deux côtés connus.', explique: '[AB] et [BC] se rejoignent en B. Il faut donc l’angle en B.' },
    { type: 'trous', q: 'ABCD est un parallélogramme. Prouve que ABC et CDA sont égaux.', texte: 'Les côtés opposés sont égaux : AB = {CD|AC} et BC = {DA|BD}. De plus, [AC] est un côté {commun|opposé}. Les trois {côtés|angles} sont égaux deux à deux, donc les triangles sont égaux.', aide: 'Un parallélogramme a ses côtés opposés de même longueur.', explique: 'C’est le cas des trois côtés : la diagonale coupe en deux triangles égaux.' },
    { type: 'choix', q: 'Un triangle a des côtés de 5, 7 et 9 cm. L’autre a des côtés de 9, 5 et 7 cm, tracé à l’envers. Sont-ils égaux ?', choix: ['Oui', 'Non', 'On ne peut pas savoir'], bon: 0, aide: 'L’ordre et la position comptent-ils ?', explique: 'Les trois longueurs sont les mêmes : on peut les superposer en retournant l’un.' },
    { type: 'ordre', q: 'À quoi servent les triangles égaux ? Remets ce raisonnement en ordre.', bon: ['Je repère trois égalités', 'Un des trois cas s’applique', 'Les triangles sont égaux', 'Donc les autres côtés et angles sont égaux'], aide: 'On finit par la nouvelle information.', explique: 'Trois égalités connues en donnent trois nouvelles, gratuitement.' },
  ],
};
