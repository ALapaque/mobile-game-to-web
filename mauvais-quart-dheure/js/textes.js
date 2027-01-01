// Tout ce que dit Monsieur Malemort. Chaque texte est affiché et dit tel quel : après un changement, refaire la voix avec tools/voix.py.
// Il tutoie quand il vise quelqu'un, et n'accorde jamais rien avec un joueur : ni « il », ni « elle ». Le prénom est une réplique à part, dite juste avant.
import { PRENOMS as LISTE, cle, prenom as cherche } from '../../entre-chien-et-loup/js/recits.js';
export { cle };
export const PRENOMS = LISTE;
/** Clé de la réplique qui dit ce prénom, ou null. */
export const prenom = cherche;

/** Les aveux : il les lâche au cours de la partie, et en redemande un à la porte. q = la question, r = [réponse affichée, ce qu'il raconte]. */
export const CONFIDENCES = {
  bruit: { q: 'Qu’avez-vous entendu dans les murs ?', r: [['Des ongles', 'Ce bruit, dans les murs. Ce sont des ongles.'], ['Des dents', 'Ce bruit, dans les murs. Ce sont des dents.'], ['Des rires', 'Ce bruit, dans les murs. Ce sont des rires. Très vieux.'], ['Des prières', 'Ce bruit, dans les murs. Ce sont des prières. Personne ne les écoute.']] },
  cave: { q: 'Qui est enfermé dans ma cave ?', r: [['Mon frère', 'Ne descendez pas à la cave. Mon frère y est encore. Il a faim.'], ['Le médecin', 'Ne descendez pas à la cave. Le médecin y est encore. Il voulait me soigner.'], ['Le prêtre', 'Ne descendez pas à la cave. Le prêtre y est encore. Il ne prie plus.'], ['Le facteur', 'Ne descendez pas à la cave. Le facteur y est encore. Il avait sonné. Comme vous.']] },
  cire: { q: 'Avec quoi sont faites mes bougies ?', r: [['Des cheveux', 'Mes bougies ont une odeur. Ce sont les cheveux.'], ['Des os', 'Mes bougies ont une odeur. Ce sont les os.'], ['Des larmes', 'Mes bougies ont un goût de sel. Ce sont les larmes.'], ['Des invités', 'Vous aimez mes bougies ? Ce sont mes derniers invités.']] },
  mort: { q: 'Comment suis-je mort ?', r: [['Brûlé', 'Je suis mort brûlé. Cela a duré toute une nuit.'], ['Noyé', 'Je suis mort noyé. On tenait ma tête.'], ['Emmuré', 'Je suis mort emmuré. J’ai gratté pendant neuf jours.'], ['Enterré vif', 'Je suis mort enterré. J’étais encore vivant.']] },
  oeil: { q: 'Qui m’a pris mon œil ?', r: [['Ma mère', 'Il me manque un œil. Ma mère l’a gardé.'], ['Un corbeau', 'Il me manque un œil. Un corbeau me l’a pris. Je dormais.'], ['Un enfant', 'Il me manque un œil. Un enfant me l’a pris. Il est resté ici.'], ['Moi', 'Il me manque un œil. Je l’ai retiré moi-même. Il voyait trop de choses.']] },
  lit: { q: 'Qu’y a-t-il sous votre lit ?', r: [['Ma main', 'Cette nuit, regardez sous votre lit. Vous y trouverez ma main.'], ['Une bougie', 'Cette nuit, regardez sous votre lit. Il y aura une bougie. Allumée.'], ['Vos cheveux', 'Cette nuit, regardez sous votre lit. Il y aura vos cheveux. Coupés.'], ['Une porte', 'Cette nuit, regardez sous votre lit. Il y aura une porte. Ne l’ouvrez pas.']] },
};

/** Les interdits : ils valent jusqu'à la fin, et ne sont dits qu'une fois. */
export const MANIERES = {
  prie: 'À partir de maintenant, avant de lancer le dé, on demande pardon. À voix haute. Vous savez pourquoi.',
  noms: 'À partir de maintenant, plus personne ne prononce un prénom. Ceux que j’entends, je les garde.',
  dents: 'À partir de maintenant, ne montrez plus vos dents. Je les veux toutes.',
  coudes: 'À partir de maintenant, gardez les mains sur la table. Ce qui est dessous est à moi.',
  non: 'À partir de maintenant, le mot « non » est interdit. On ne me l’a jamais dit deux fois.',
  doigt: 'À partir de maintenant, on touche ma maison avec le petit doigt. C’est le seul que je vous laisserai.',
  bas: 'À partir de maintenant, on chuchote. Les autres ont le sommeil léger.',
};

/** Les épreuves : une personne désignée, et la table juge. */
export const EPREUVES = {
  compliment: 'Regarde mon visage. Dis-moi ce que tu vois. Ne mens pas.',
  berceuse: 'Chante-moi une berceuse. Doucement. Comme celle de ma mère.',
  excuses: 'Demande pardon. À genoux, ou presque.',
  chien: 'Pleure. Je veux t’entendre pleurer.',
  statue: 'Ne bouge plus. Ne respire presque plus. Je suis juste derrière toi.',
  voisin: 'Ferme les yeux. Tends la main devant toi. Attends que quelqu’un la prenne.',
  histoire: 'Raconte-moi ta plus grande peur. Je m’en servirai.',
  merci: 'Supplie-moi de te laisser partir.',
};
/** Les ordres à toute la table. Le dernier, ou le premier qui craque, va face au mur. */
export const ORDRES = {
  silence: 'Plus un bruit. J’écoute vos cœurs. Le premier que j’entends est à moi.',
  regard: 'Regardez-moi. Ne fermez pas les yeux. Le premier qui détourne le regard est à moi.',
  bonsoir: 'Appelez-moi. Tous ensemble. Dites : Malemort. Plus fort.',
  mains: 'Cachez vos yeux. Vite. Les derniers verront ce qui arrive.',
  debout: 'Debout. Tous. Quelque chose vient de passer sous la table.',
  vite: 'Touchez votre couleur. Vite. Je prends la dernière main.',
};

export const PHRASES = {
  bienvenue: ['Ne vous retournez pas. Je suis déjà dans la pièce. J’ai pris vos affaires. Vous avez quinze minutes pour les retrouver. Ensuite, j’éteins la dernière bougie... Et je viens vous chercher.', 'Vous avez sonné. Il ne fallait pas. Personne ne sort d’ici sans ses affaires. Je les ai cachées. Dans quinze minutes, il fera noir. Et dans le noir, je n’ai plus besoin de marcher.'],
  bienvenueLong: ['Ne vous retournez pas. Je suis déjà dans la pièce. J’ai pris vos affaires. Vous avez vingt-cinq minutes pour les retrouver. Ensuite, j’éteins la dernière bougie... Et je viens vous chercher.'],
  toi: ['Toi. Ne regarde pas les autres. Toi.', 'Toi. Je te regarde depuis le début.'],
  // Les choses de la maison
  chien: ['Elle a bougé.', 'Ne la quittez pas des yeux. Trop tard.', 'Écoutez. Elle descend l’escalier.'],
  trop: ['Tu vas presque sortir. Non. Elle arrive.', 'Tu te croyais tout près de la porte. Regarde derrière toi.'],
  delation: ['J’en veux un. Choisis. Ou ce sera toi.', 'Donne-moi quelqu’un. Vite. Un nom.'],
  echange: ['Changez de place, tous les deux. Je veux sentir la différence.', 'Vous deux. L’un à la place de l’autre. Maintenant.'],
  cadeau: ['Toi, je vais t’aider. Tu me devras quelque chose.', 'Approche ton oreille. Plus près. Voilà où c’est.'],
  noir: ['J’éteins. Comptez-vous. Recomptez-vous quand la lumière reviendra.', 'Dans le noir, nous sommes un de plus.'],
  menage: ['Vous n’étiez pas seuls à fouiller. Tout a changé de place.'],
  porte: ['Cette pièce est fermée. Quelqu’un est resté dedans.', 'N’approchez plus de cette porte. Ça gratte.'],
  table: ['Venez. Tous. Dans la salle à manger. Il y a quelqu’un sous la table.'],
  sens: ['Le temps repart à l’envers. Le tour aussi.'],
  rien: ['Continuez. Je compte vos dents.', 'L’un de vous ne respire plus. Vous n’avez rien remarqué ?', 'Derrière toi. Oui. Toi qui viens de sourire.', 'Vous étiez plus nombreux, tout à l’heure.'],
  sonne: ['On m’a appelé.', 'Il ne fallait pas sonner.', 'J’étais déjà là.'],
  // Les suites
  coin: ['Face au mur.', 'Face au mur. Ne te retourne pas.', 'Contre le mur. Écoute-le respirer.', 'Je t’éteins.'],
  passe: ['Bien. Je te garde pour la fin.', 'Ta peur sent bon.', 'Cette fois, je te laisse tes yeux.'],
  ravie: ['Oui. Comme ça. Tu mérites un indice.', 'J’ai presque senti quelque chose. Regarde.'],
  triche: ['J’ai tout vu.', 'Je ne pardonne pas deux fois.', 'Merci. On se trahit si vite.'],
  trouve: ['C’est encore tiède.', 'Repose ça.', 'Je t’entends fouiller.', 'Je suis dans cette pièce.'],
  attend: ['J’attends.', 'Ne vous arrêtez pas. Je me rapproche.', 'La cire coule.'],
  // La porte
  seuil: ['Ta main est déjà sur la poignée. La mienne aussi. Réponds.', 'Encore un pas et tu es dehors. Une question. Une seule.'],
  faux: ['Faux. Tu restes avec moi.', 'Non. Ta bouche a menti. Face au mur.'],
  // L'heure
  dix: ['Dix minutes. Je me suis levé.'],
  cinq: ['Cinq minutes. Je suis dans l’escalier.'],
  une: ['Une minute. Je suis derrière la porte. Entendez-vous la poignée ?'],
  gagne: ['Juste. Alors cours. Ne te retourne pas. Je garde tous les autres.', 'C’est exact. Sors. Ce soir, en fermant les yeux, tu me verras. Les autres sont à moi.'],
  perdu: ['C’est l’heure. Regardez la dernière bougie. Regardez-la bien. Ne criez pas. Personne ne vous entendra.', 'Trop tard. Il fait noir, et je vous touche déjà. Vous allez rester. Votre cire sera si belle.'],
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
