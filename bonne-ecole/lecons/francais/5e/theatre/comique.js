import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Nommer les formes du comique et expliquer un quiproquo.',
  tuto: [
    { t: 'Le rire, un mécanisme', texte: 'La **comédie** fait rire, mais pas au hasard. Elle met en scène des gens ordinaires, leurs défauts, et finit bien.\n\n**Molière** (XVIIe siècle) en est le maître : il veut **corriger les défauts en faisant rire**.',
      dit: 'Faire rire, c’est un métier. La comédie montre des gens ordinaires, avec leurs petits défauts, et elle finit bien. Au dix-septième siècle, Molière en devient le maître. Son idée : en riant des avares et des vaniteux, on se corrige un peu soi-même.' },
    { t: 'Quatre formes de comique', texte: 'Elles se mélangent souvent dans la même scène.',
      schema: tableau([['Comique de', 'Exemple'], ['gestes', 'coups, chutes, grimaces'], ['mots', 'jeux de mots, répétitions'], ['situation', 'quelqu’un est caché sous la table'], ['caractère', 'un avare qui compte tout']]),
      dit: 'On distingue quatre grandes formes. Le comique de gestes : les coups de bâton, les chutes. Le comique de mots : les répétitions, les jeux de mots, les accents. Le comique de situation : un personnage caché sous la table. Le comique de caractère : un défaut poussé très loin.' },
    { t: 'Le sac de Scapin', texte: 'Dans *Les Fourberies de Scapin*, le valet Scapin persuade Géronte, le père de son maître, de se cacher dans un **sac**, puis il le bat en imitant des voix.\n\nGestes, situation, mots : plusieurs comiques **se combinent**.',
      dit: 'Un exemple célèbre : le sac de Scapin. Le valet Scapin fait croire à Géronte, le père de son maître, que des ennemis le cherchent. Il le cache dans un sac. Puis il prend une autre voix, et le bat ! Les coups, la situation, les voix imitées : tout se combine.' },
    { t: 'Le quiproquo', texte: 'Un **quiproquo** est un malentendu : on prend une personne ou une chose pour une autre.\n\nDans *L’Avare*, Harpagon parle de sa **cassette** volée. Valère croit qu’il parle de sa **fille**. Chacun répond à côté !',
      dit: 'Le mot vient du latin : prendre quelqu’un pour quelqu’un d’autre. C’est le quiproquo. Dans L’Avare, Harpagon accuse Valère d’avoir volé son trésor, la cassette. Valère, lui, croit qu’on parle de la fille d’Harpagon, qu’il aime. Ils parlent ensemble, mais pas de la même chose !' },
    { t: 'Le public, lui, sait', texte: 'Le quiproquo fait rire parce que nous connaissons **les deux vérités** à la fois. On appelle cela la **double énonciation** : le personnage parle à un autre personnage **et** au public.',
      dit: 'Pourquoi est-ce si drôle ? Parce que nous, dans la salle, nous savons tout. Chaque réplique a deux destinataires : l’autre personnage, et nous. Cela s’appelle la double énonciation. Le mot est savant, mais l’idée est simple : au théâtre, on te parle aussi à toi. À toi de jouer !' },
  ],
  retenir: ['Comique de **gestes**, de **mots**, de **situation**, de **caractère**.', '**Quiproquo** : prendre une personne ou une chose pour une autre.', 'Le public en sait plus que les personnages : voilà pourquoi il rit.'],
  exos: [
    { type: 'paires', q: 'Relie chaque exemple à son comique.', paires: [['une gifle manquée', 'gestes'], ['« Au voleur ! Au voleur ! »', 'mots'], ['un mari dans l’armoire', 'situation'], ['un avare obsédé', 'caractère']], aide: 'Que voit-on ? Qu’entend-on ?', explique: 'On peut trouver plusieurs comiques dans la même scène.' },
    { type: 'choix', q: 'Qu’est-ce qu’un quiproquo ?', choix: ['Un malentendu', 'Une longue réplique', 'Un décor', 'Une dispute'], bon: 0, aide: '« Prendre l’un pour l’autre ».', explique: 'On prend une personne ou une chose pour une autre.' },
    { type: 'choix', q: 'Léa dit « Il dort tout le temps » en parlant de son chat. Son père croit qu’elle parle de son professeur. Quel comique est-ce ?', choix: ['Situation, avec un quiproquo', 'Gestes', 'Caractère', 'Ce n’est pas comique'], bon: 0, aide: 'Parlent-ils du même être ?', explique: 'Le malentendu crée une situation où chacun répond à côté.' },
    { type: 'trous', q: 'Complète.', texte: 'Molière a écrit des {comédies|épopées} au {XVIIe|XIXe} siècle.', aide: 'Il a vécu sous Louis XIV.', explique: 'Molière (1622-1673) a joué devant Louis XIV.' },
    { type: 'choix', q: 'Dans *Les Fourberies de Scapin*, qui se retrouve dans le sac ?', choix: ['Le riche Géronte', 'Le valet Scapin', 'Le public', 'Le roi'], bon: 0, aide: 'Le monde est à l’envers.', explique: 'Le valet bat un homme riche et puissant : les rôles sont renversés.' },
    { type: 'choix', q: 'Un personnage répète six fois « Et alors ? » en réponse à tout. Quel comique est-ce surtout ?', choix: ['Mots', 'Gestes', 'Situation'], bon: 0, aide: 'Qu’est-ce qui revient ?', explique: 'La répétition d’une même formule est un comique de mots.' },
    { type: 'ordre', q: 'Construis le quiproquo dans l’ordre.', bon: ['Un facteur apporte un colis marqué « Dragon »', 'La vieille dame croit à un vrai dragon', 'Elle appelle les pompiers', 'On découvre un cerf-volant'], aide: 'Le malentendu vient avant la panique.', explique: 'Une fausse interprétation, ses conséquences, puis la vérité : c’est la structure du quiproquo.' },
    { type: 'choix', q: 'Vrai ou faux : Un quiproquo est drôle parce que le public ignore lui aussi la vérité.', choix: ['Vrai', 'Faux'], fixe: 1, bon: 1, aide: 'Qui sait tout ?', explique: 'C’est le contraire : le public connaît la vérité et voit les personnages se tromper.' },
  ],
};
