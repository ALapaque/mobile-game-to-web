// Tout ce que dit Tante Hortense. Chaque texte est affiché et dit tel quel : après un changement, refaire la voix avec tools/voix.py.
// Elle tutoie quand elle vise quelqu'un, et ne dit jamais « il » ni « elle » d'un joueur. Le prénom est une réplique à part, dite juste avant.
import { PRENOMS as LISTE, cle, prenom as cherche } from '../../entre-chien-et-loup/js/recits.js';
export { cle };
export const PRENOMS = LISTE;
/** Clé de la réplique qui dit ce prénom, ou null. */
export const prenom = cherche;

/** Les confidences : elle les glisse au cours de la partie, et en redemande une à la porte. q = la question, r = [réponse affichée, ce qu'elle raconte]. */
export const CONFIDENCES = {
  soupe: { q: 'À quoi était ma soupe ?', r: [['Aux orties', 'Ce soir, la soupe est aux orties. Vous en reprendrez.'], ['Aux boutons', 'Ce soir, la soupe est aux boutons. Des boutons de culotte. Mâchez bien.'], ['À la cire', 'Ce soir, la soupe est à la cire. Ça tapisse l’estomac.'], ['Au savon', 'Ce soir, la soupe est au savon. Vous en aviez besoin.']] },
  mari: { q: 'Comment s’appelait mon premier mari ?', r: [['Anatole', 'Mon premier mari s’appelait Anatole. Il parlait à table, lui aussi.'], ['Gédéon', 'Mon premier mari s’appelait Gédéon. Il repose sous les hortensias. Ils sont magnifiques.'], ['Casimir', 'Mon premier mari s’appelait Casimir. On n’a jamais retrouvé ses chaussures.'], ['Théophile', 'Mon premier mari s’appelait Théophile. Il voulait partir avant le dessert.']] },
  noces: { q: 'Qu’ai-je reçu pour mes noces ?', r: [['Une pelle', 'Pour mes noces, on m’a offert une pelle. Elle a beaucoup servi.'], ['Un corbeau', 'Pour mes noces, on m’a offert un corbeau. C’est le seul qui m’écoute encore.'], ['Une trompette', 'Pour mes noces, on m’a offert une trompette. Mon mari dormait trop.'], ['Un bocal', 'Pour mes noces, on m’a offert un bocal. Un grand bocal. Ne me demandez pas ce qu’il y a dedans.']] },
  robe: { q: 'De quelle couleur était ma robe de mariée ?', r: [['Noire', 'Ma robe de mariée était noire. J’avais pris de l’avance.'], ['Verte', 'Ma robe de mariée était verte. Le vert porte malheur. Surtout à lui.'], ['Rouge', 'Ma robe de mariée était rouge. Enfin, elle l’est devenue.'], ['Grise', 'Ma robe de mariée était grise. Comme le gâteau.']] },
  second: { q: 'Qu’est-ce qui a emporté mon second mari ?', r: [['Une arête', 'Mon second mari est mort d’une arête. Nous mangions pourtant du poulet.'], ['Un courant d’air', 'Mon second mari est mort d’un courant d’air. La fenêtre était très haute.'], ['Un fou rire', 'Mon second mari est mort d’un fou rire. Depuis, on ne rit plus à ma table.'], ['Un éclair au café', 'Mon second mari est mort d’un éclair au café. Le café était très fort.']] },
  peur: { q: 'De quoi ai-je peur ?', r: [['Des pigeons', 'Une confidence. Je n’ai peur de rien. Sauf des pigeons.'], ['Des enfants', 'Une confidence. Je n’ai peur de rien. Sauf des enfants.'], ['Des clowns', 'Une confidence. Je n’ai peur de rien. Sauf des clowns.'], ['Des miroirs', 'Une confidence. Je n’ai peur de rien. Sauf des miroirs.']] },
};

/** Les bonnes manières : elles valent jusqu'à la fin, et ne sont dites qu'une fois. c = le rappel, dans les règles de la partie finie. */
export const MANIERES = {
  prie: 'À partir de maintenant, avant de lancer le dé, on dit : s’il vous plaît, ma tante. Je n’entends pas les autres.',
  noms: 'À partir de maintenant, plus personne ne prononce un prénom. Les prénoms, c’est moi.',
  dents: 'À partir de maintenant, je ne veux plus voir une seule dent. Riez si vous y tenez. Bouche fermée.',
  coudes: 'À partir de maintenant, plus un coude sur la table. Je les compte.',
  non: 'À partir de maintenant, le mot « non » est interdit dans cette maison.',
  doigt: 'À partir de maintenant, on touche ma maison avec le petit doigt. Seulement le petit doigt.',
  bas: 'À partir de maintenant, on chuchote. J’ai mal à la tête, et c’est de votre faute.',
};

/** Les épreuves : une personne désignée, et la table juge. */
export const EPREUVES = {
  compliment: 'Dis-moi que je suis belle. Et mets-y du cœur.',
  berceuse: 'Chante-moi quelque chose de doux. Je m’endors si mal.',
  excuses: 'Excuse-toi. Tu sais très bien pourquoi.',
  chien: 'Fais le chien. Barnabé s’ennuie.',
  statue: 'Ne bouge plus. Pas un cil. Je te regarde.',
  voisin: 'Imite la personne à ta gauche. Sans un mot. Je veux la reconnaître.',
  histoire: 'Raconte-moi la pire bêtise de ton enfance. Et ne mens pas.',
  merci: 'Remercie-moi pour ce délicieux repas. Debout.',
};
/** Les ordres à toute la table. Le dernier, ou le premier qui craque, va au coin. */
export const ORDRES = {
  silence: 'Silence. Le premier qui fait un bruit ira au coin.',
  regard: 'Regardez-moi dans les yeux. Tous. Le premier qui détourne le regard ira au coin.',
  bonsoir: 'Personne ne m’a dit bonsoir. Allez. Tous ensemble. Et avec le sourire.',
  mains: 'Les mains sur la tête. Vite. Les dernières iront au coin.',
  debout: 'Debout. Tout le monde. Le dernier assis ira au coin.',
  vite: 'Touchez votre couleur. Vite. Je punirai la dernière main.',
};

export const PHRASES = {
  bienvenue: ['Entrez, mes trésors. Essuyez vos pieds. J’ai fait ranger vos affaires. Quelque part. Vous avez quinze minutes pour les retrouver. Ensuite, je ferme la porte. Pour toujours.', 'Vous voilà enfin. Asseyez-vous droit. Vos affaires sont dans la maison, un peu partout. Dans quinze minutes, on passe à table. Et de ma table, personne ne se lève.'],
  bienvenueLong: ['Entrez, mes trésors. Essuyez vos pieds. J’ai fait ranger vos affaires. Quelque part. Vous avez vingt-cinq minutes pour les retrouver. Ensuite, je ferme la porte. Pour toujours.'],
  toi: ['Toi. Oui, toi.', 'Toi, là. Ne te cache pas.'],
  // Les affaires de la maison
  chien: ['Barnabé. Va leur dire bonsoir.', 'Tiens. Barnabé a bougé. C’est curieux. Il est empaillé.', 'Écoutez. Ce sont les roulettes de Barnabé.'],
  trop: ['Tu as beaucoup d’affaires, il me semble. Barnabé, reprends-lui quelque chose.', 'On fouille, on fouille, et on se croit malin. Rends-moi ça.'],
  delation: ['Quelqu’un doit aller au coin. Choisis. Je te laisse ce plaisir.', 'Dénonce quelqu’un. N’importe qui. J’adore ça.'],
  echange: ['Changez de place, tous les deux. Je n’aime pas comme c’est rangé.', 'Vous deux. Échangez vos places. Et sans vous parler.'],
  cadeau: ['Toi, je t’aime bien. Regarde donc par ici.', 'Approche. Je vais t’aider. Les autres seront furieux.'],
  noir: ['J’éteins. Les bougies coûtent cher.', 'Il fait bien trop clair, ici. Voilà. C’est mieux.'],
  menage: ['J’ai fait un peu de ménage. Plus rien n’est à sa place.'],
  porte: ['Cette pièce est fermée. Je vous ai assez vus dedans.', 'Clac. Une pièce de moins.'],
  table: ['À table ! Tout le monde à la salle à manger. J’ai dit tout le monde.'],
  sens: ['On tourne dans l’autre sens. Parce que j’en ai envie.'],
  rien: ['Continuez. Je regarde.', 'Non, rien. Je voulais voir vos têtes.', 'Quelqu’un respire trop fort.', 'Vous étiez plus nombreux, tout à l’heure. Non ?'],
  sonne: ['Qui a sonné ?', 'Vous m’avez appelée ?', 'On me sonne. Moi.'],
  // Les suites
  coin: ['Au coin.', 'Au coin. Face au mur.', 'File au coin.', 'Au coin. Et réfléchis.'],
  passe: ['Bien. Pour cette fois.', 'C’est presque de l’obéissance.', 'Soit. Je m’en souviendrai.'],
  ravie: ['Oh. Tu me ferais presque rougir. Tiens, regarde.', 'Voilà qui est bien dit. Tu as droit à un indice.'],
  triche: ['J’ai tout vu.', 'On n’écoute pas sa tante ?', 'Merci de me l’avoir signalé.'],
  trouve: ['Repose ça.', 'C’est à moi, maintenant.', 'Je t’entends fouiller.', 'Tu ne partiras pas, tu sais.'],
  attend: ['J’attends.', 'Vous dormez ?', 'Le temps passe, mes trésors.'],
  // La porte
  seuil: ['Tu pars déjà ? Une question, d’abord. Voyons si tu m’écoutais.', 'Une minute. On ne quitte pas ma maison sans me répondre.'],
  faux: ['Faux. Tu n’écoutes pas quand je parle. Au coin.', 'Non. Quelle déception. Au coin.'],
  // L'heure
  dix: ['Plus que dix minutes. Je commence à avoir faim.'],
  cinq: ['Cinq minutes. Barnabé a faim aussi.'],
  une: ['Une minute. Restez donc. Vos assiettes ont vos noms.'],
  gagne: ['Juste. Alors va-t’en. Vite, avant que je change d’avis. Les autres, asseyez-vous. Le dîner est servi.', 'C’est exact. La porte est ouverte. Une chaise de moins. Les autres, à table. Nous avons toute la nuit.'],
  perdu: ['C’est l’heure. La porte est fermée. Asseyez-vous, mes trésors. Le dîner ne finit jamais.', 'Trop tard. Vous allez être si bien ici. Souriez. Barnabé, viens. Ils restent.'],
};
/** Toutes les répliques : { clé: texte }. */
export function repliques() {
  const o = {};
  for (const [k, l] of Object.entries(PHRASES)) l.forEach((t, i) => { o[`${k}.${i}`] = t; });
  for (const [f, l] of [['m', MANIERES], ['e', EPREUVES], ['o', ORDRES]]) for (const [k, t] of Object.entries(l)) o[`${f}.${k}`] = t;
  for (const [k, c] of Object.entries(CONFIDENCES)) { o[`q.${k}`] = c.q; c.r.forEach(([, t], i) => { o[`c.${k}.${i}`] = t; }); }
  for (const p of PRENOMS) o['n.' + cle(p)] ??= p + '.';
  return o;
}
