import { circuit } from '../../_outils.js';
export default {
  but: 'Schématiser un circuit en série et prévoir son comportement.',
  tuto: [
    { t: 'L’un après l’autre', texte: 'Dans un circuit **en série**, les éléments forment **une seule boucle**. On dit que ce sont des **dipôles** : ils ont deux bornes.',
      schema: circuit([['G'], ['L:L1', 'L:L2']], 'Une pile et deux lampes dans une seule boucle'),
      dit: 'Une pile, deux lampes, des fils : tout est relié l’un après l’autre, dans une seule boucle. C’est un circuit en série. Chaque élément a deux bornes. C’est pour cela qu’on l’appelle un dipôle.' },
    { t: 'Le sens du courant', texte: 'Par convention, le courant sort de la borne **+** du générateur et revient par la borne **−**.\n\nCertains dipôles ne laissent passer le courant que dans **un sens** : la **diode** et la **DEL**.',
      dit: 'Le courant a un sens, choisi par convention. Il sort de la borne plus de la pile, fait le tour, et revient à la borne moins. Si tu inverses la pile, un moteur tourne dans l’autre sens. Et une diode, elle, ne laisse passer le courant que dans un seul sens.' },
    { t: 'Une panne arrête tout', texte: 'Si une lampe grille, la boucle est **coupée** : plus rien ne fonctionne.\n\nC’est le défaut des vieilles guirlandes de Noël.',
      schema: circuit([['G'], ['L:L1', 'O:coupure']], 'La boucle est coupée à la place de la deuxième lampe'),
      dit: 'Que se passe-t-il si une lampe grille ? La boucle est coupée, et plus rien ne fonctionne. C’était le défaut des vieilles guirlandes de Noël : une seule ampoule grillée, et tout le sapin s’éteignait !' },
    { t: 'Plus de lampes, moins d’éclat', texte: 'Avec deux lampes en série, chacune brille **moins** qu’une lampe seule.\n\nL’**ordre** des dipôles, lui, ne change rien.',
      dit: 'Ajoute une deuxième lampe dans la boucle : les deux brillent moins fort que la première toute seule. Ajoutes-en une troisième : encore moins. En revanche, tu peux changer l’ordre des dipôles autant que tu veux, cela ne change rien. À toi !' },
  ],
  retenir: ['**Série** : une seule boucle.', 'Le courant va de la borne **+** à la borne **−**, à l’extérieur du générateur.', 'Une coupure arrête **tout** le circuit.', 'Plus il y a de lampes en série, moins chacune brille.'],
  exos: [
    { type: 'choix', q: 'Ce circuit est :', schema: circuit([['G'], ['L', 'M']], 'Une pile, une lampe et un moteur dans une seule boucle'), choix: ['en série', 'en dérivation', 'ouvert', 'en court-circuit'], bon: 0, aide: 'Combien de boucles vois-tu ?', explique: 'Une seule boucle passe par tous les dipôles : c’est un circuit en série.' },
    { type: 'choix', q: 'On dévisse la lampe L1. Que fait L2 ?', schema: circuit([['G'], ['L:L1', 'L:L2']], 'Une pile et deux lampes en série'), choix: ['Elle s’éteint', 'Elle brille plus', 'Elle ne change pas', 'Elle clignote'], bon: 0, aide: 'La boucle est-elle encore fermée ?', explique: 'La boucle est coupée : le courant ne circule plus nulle part.' },
    { type: 'trous', q: 'Complète.', texte: 'À l’extérieur de la pile, le courant va de la borne {+|−} vers la borne {−|+}.', aide: 'Il sort par la borne « plus ».', explique: 'C’est la convention : il sort par la borne + et revient par la borne −.' },
    { type: 'choix', q: 'On ajoute une troisième lampe en série. Les lampes :', choix: ['brillent moins', 'brillent plus', 'brillent pareil', 's’éteignent toutes'], bon: 0, aide: 'Plus d’obstacles, moins de courant.', explique: 'Chaque lampe ajoutée gêne le passage du courant : toutes brillent moins.' },
    { type: 'choix', q: 'Un moteur tourne. On inverse les branchements de la pile. Le moteur :', choix: ['tourne dans l’autre sens', 's’arrête', 'tourne plus vite', 'ne change pas'], bon: 0, aide: 'Le courant change de sens.', explique: 'Le sens de rotation d’un petit moteur dépend du sens du courant.' },
    { type: 'choix', q: 'La pile est bien branchée, l’interrupteur est fermé, mais la DEL reste éteinte. Que faire d’abord ?', choix: ['Retourner la DEL', 'Ajouter une lampe', 'Ouvrir l’interrupteur', 'Allonger les fils'], bon: 0, aide: 'Une DEL n’a qu’un sens passant.', explique: 'La DEL ne laisse passer le courant que dans un sens : elle est sans doute à l’envers.' },
    { type: 'paires', q: 'Relie chaque symbole à son nom.', paires: [['cercle avec une croix', 'lampe'], ['cercle avec un M', 'moteur'], ['rectangle', 'résistance'], ['deux traits inégaux', 'pile']], aide: 'M comme...', explique: 'Ces symboles sont normalisés : les mêmes partout dans le monde.' },
    { type: 'choix', q: 'Dans ce circuit, quelles lampes brillent ?', schema: circuit([['G', 'O'], ['L:L1', 'L:L2']], 'Une pile, un interrupteur ouvert et deux lampes dans une boucle'), choix: ['Aucune', 'L1 seulement', 'L2 seulement', 'Les deux'], bon: 0, aide: 'Regarde l’interrupteur.', explique: 'L’interrupteur ouvert coupe l’unique boucle : rien ne brille.' },
  ],
};
