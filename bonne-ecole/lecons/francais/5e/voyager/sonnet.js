import { tableau, exemples } from '../../../../js/schemas.js';
export default {
  but: 'Reconnaître un sonnet et décrire sa forme.',
  tuto: [
    { t: 'Quatorze vers', texte: 'Le **sonnet** est une **forme fixe** venue d’Italie au XVIe siècle. Il a toujours **14 vers** :\n\ndeux **quatrains**, puis deux **tercets**.',
      dit: 'Certains poèmes suivent un plan imposé : on parle de forme fixe. La plus célèbre est le sonnet, venu d’Italie au seizième siècle. Quatorze vers, toujours : deux quatrains, puis deux tercets. Quatre, quatre, trois, trois.' },
    { t: 'Des rimes organisées', texte: 'Dans les quatrains, les rimes sont **embrassées**.',
      schema: tableau([['Strophe', 'Rimes fréquentes'], ['quatrain 1', 'A B B A'], ['quatrain 2', 'A B B A'], ['tercets', 'C C D, E E D ou C C D, E D E']]),
      dit: 'Les rimes aussi sont organisées. Dans les deux quatrains, elles sont embrassées : A B B A, deux fois, avec les mêmes sons. Dans les tercets, elles changent. L’oreille sent qu’on passe à autre chose.' },
    { t: 'Un virage au milieu', texte: 'Entre les quatrains et les tercets, le poème **tourne** souvent : du passé au présent, du paysage au sentiment, de la question à la réponse.',
      dit: 'Et justement, on passe à autre chose. Entre les quatrains et les tercets, il y a souvent un virage. Le poète décrivait un paysage, et voilà qu’il parle de lui. Il posait une question, il répond. Cherche toujours ce virage.' },
    { t: 'La chute', texte: 'Le dernier vers, parfois le dernier mot, surprend : c’est la **chute**, ou la **pointe**.\n\nDans *Le Dormeur du val*, de **Rimbaud**, on croit voir un soldat endormi. Le dernier vers révèle « deux trous rouges au côté droit ».',
      dit: 'Le dernier vers réserve une surprise. On l’appelle la chute, ou la pointe. Dans Le Dormeur du val, Arthur Rimbaud décrit un jeune soldat qui dort dans l’herbe. Tout est calme. Et le dernier vers nous apprend qu’il a deux trous rouges au côté droit. Il est mort. On relit alors tout le poème autrement.' },
    { t: 'Décrire la forme', texte: 'Voilà une présentation complète.',
      schema: exemples(['Ce poème est un ==sonnet== : il a deux quatrains et deux tercets.', 'Les vers sont des ==alexandrins==.', 'Le ==virage== se trouve au vers 9.']),
      dit: 'Tu peux maintenant présenter un sonnet. Ce poème est un sonnet : il a deux quatrains et deux tercets. Les vers sont des alexandrins. Le virage se trouve au neuvième vers. Trois phrases, et ton professeur est ravi. À toi !' },
  ],
  retenir: ['**Sonnet** : 14 vers, 2 quatrains + 2 tercets.', 'Quatrains aux rimes **embrassées** (ABBA).', 'Un **virage** avant les tercets, une **chute** à la fin.'],
  exos: [
    { type: 'saisie', q: 'Combien de vers compte un sonnet ?', bon: 14, aide: '4 + 4 + 3 + 3.', explique: 'Deux quatrains (8 vers) et deux tercets (6 vers) : 14.' },
    { type: 'ordre', q: 'Remets les strophes du sonnet dans l’ordre.', bon: ['premier quatrain', 'second quatrain', 'premier tercet', 'second tercet'], aide: 'Les plus longues d’abord.', explique: 'Quatre, quatre, trois, trois.' },
    { type: 'choix', q: 'D’où vient le sonnet ?', choix: ['D’Italie', 'De Chine', 'De Grèce antique', 'D’Angleterre'], bon: 0, aide: 'Pense au pays de Pétrarque.', explique: 'Le poète italien Pétrarque l’a rendu célèbre, puis les poètes français l’ont adopté au XVIe siècle.' },
    { type: 'choix', q: 'Un quatrain finit par : *eau, chemin, main, oiseau*. Quelles rimes ?', choix: ['Embrassées (ABBA)', 'Croisées (ABAB)', 'Suivies (AABB)'], bon: 0, aide: 'Le premier rime avec le dernier.', explique: 'eau (A), chemin (B), main (B), oiseau (A).' },
    { type: 'trous', q: 'Complète.', texte: 'Le dernier vers surprenant s’appelle la {chute|strophe}. Une forme imposée s’appelle une forme {fixe|libre}.', aide: 'Il fait « tomber » le lecteur.', explique: 'La chute donne un nouveau sens au poème, la forme fixe impose un plan.' },
    { type: 'choix', q: 'Un sonnet décrit un jardin dans les quatrains, puis commence les tercets par « Mais toi, tu n’es plus là. » Que se passe-t-il ?', choix: ['Un virage du paysage vers le sentiment', 'Une erreur de plan', 'Une répétition', 'Un changement de narrateur'], bon: 0, aide: 'Quel est le rôle de « Mais » ?', explique: '« Mais » marque le passage de la description à la tristesse du poète.' },
    { type: 'paires', q: 'Relie chaque nombre à ce qu’il compte dans un sonnet en alexandrins.', paires: [['14', 'vers'], ['12', 'syllabes par vers'], ['4', 'strophes']], aide: 'Additionne les quatrains et les tercets.', explique: 'Deux quatrains et deux tercets font quatre strophes.' },
    { type: 'choix', q: 'Vrai ou faux : Un poème de quatorze vers sans strophes ni rimes organisées est forcément un sonnet.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'Le nombre suffit-il ?', explique: 'Il faut aussi la construction : deux quatrains, deux tercets et un jeu de rimes.' },
  ],
};
