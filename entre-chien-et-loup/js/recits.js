// Tout ce que dit le narrateur. Chaque texte est affiché et dit tel quel : après un changement, refaire la voix avec tools/voix.py.
// Aucune phrase de nuit ne dépend de ce qui s'est passé, et aucune phrase du matin ne dit de quoi quelqu'un est mort.
export const CONTES = [
  {
    id: 'cloche', titre: 'La cloche de Valsombre',
    intro: ['Écoutez bien, car je ne raconterai cette histoire qu’une fois.', 'Au bout de la dernière route, après la dernière borne, il y a Valsombre : un village si petit que le brouillard le cache en entier. On y vivait tranquille, jusqu’au soir où la cloche de l’église s’est mise à sonner. {glas 2.6} Toute seule. Or cette cloche n’a plus de corde depuis trente ans.', 'Les anciens savent ce que cela veut dire. Un loup-garou est entré dans le village. {hurle 2.8} Et il porte un visage que vous connaissez.'],
    nuits: ['Le brouillard monte de la rivière et avale les maisons, l’une après l’autre. {souffle 1.6} Là-haut, la cloche se balance sans un bruit.', 'Le soir revient. Quelqu’un a cloué la porte du clocher. {clous 1.6} Quelqu’un d’autre, déjà, a arraché les clous.', 'On a bourré la cloche de paille pour la faire taire. Cette nuit, c’est la paille qui murmure.', 'Il ne reste presque plus d’huile dans les lanternes. Le brouillard, lui, ne manque jamais de rien.'],
    aubes: ['Un coup de cloche. {glas 2.4} Un seul. Le brouillard se retire, et le village compte ses volets ouverts.', 'Le jour se lève, gris comme une vieille casserole. {corbeau 1} Sur la porte du clocher, il y a des griffures toutes fraîches.', 'Le soleil hésite, puis se montre. Dans le clocher, on a trouvé un nid de poils et une tartine entamée.', 'Le matin arrive sur la pointe des pieds. Plus personne n’ose regarder vers le clocher.'],
    village: 'Alors la cloche sonna une dernière fois, à toute volée, et le brouillard s’en alla pour de bon. {glas 2.4} À Valsombre, on lui a remis une corde. Mais personne ne veut tirer dessus.',
    loups: 'Depuis, quand on passe près de Valsombre, on entend la cloche sonner l’heure du dîner. {glas 2.4} N’y allez pas. Le dîner, ce serait vous.',
  },
  {
    id: 'reveillon', titre: 'Le réveillon de Mornecombe',
    intro: ['Approchez, et resservez-vous un verre. Vous en aurez besoin.', 'C’est le dernier soir de l’année à Mornecombe. La neige a coupé la route, la dinde est au four, et tout le village attend minuit autour de la grande horloge. Mais à minuit moins une, l’horloge s’est arrêtée. {horloge 2.8} L’aiguille tremble, et ne veut plus avancer.', 'Dans la neige, devant la salle des fêtes, on a trouvé des traces de pas. Au début, ce sont des bottes. À la fin, ce sont des pattes. Et elles entrent. {neige 2.4} Elles ne ressortent pas.'],
    nuits: ['La neige étouffe tout, même les cris. {neige 2.3} L’horloge indique minuit moins une. Elle ment, mais avec aplomb.', 'On remet une bûche, on se souhaite bonne nuit du bout des lèvres. Minuit n’est toujours pas venu.', 'La neige monte jusqu’aux fenêtres. {grince 1.5} Dans l’horloge, quelque chose gratte, et ce n’est pas le mécanisme.', 'Il ne reste que des papillotes et des soupçons. L’aiguille tremble un peu plus fort.'],
    aubes: ['Un jour pâle passe sous la porte. L’année refuse toujours de finir, mais la nuit, elle, est finie.', 'Le matin sent le sapin et le chien mouillé. Or personne, ici, n’a de chien mouillé.', 'Il ne neige plus. Devant la salle des fêtes, les traces font trois fois le tour, puis reviennent.', 'Le soleil éclaire les restes du réveillon. Quelqu’un a fini la dinde. Les os aussi.'],
    village: 'Et soudain, l’aiguille avança d’un cran. {horloge .9} Minuit ! {douze 3.4} Les douze coups sonnèrent, la route se dégagea, et à Mornecombe, on s’embrassa enfin. Bonne année à tous ceux qui sont encore là.',
    loups: 'Alors l’horloge se remit en marche, et sonna douze coups dans une salle bien vide. {douze 3.4} Les loups levèrent leurs verres. Bonne année, dirent-ils, et surtout, bonne santé.',
  },
  {
    id: 'moulin', titre: 'Le moulin sans vent',
    intro: ['Il paraît que cette histoire est vraie. Moi, je ne fais que la répéter.', 'Sur la colline des Trois-Meules, le vieux moulin est abandonné depuis la mort du meunier. Pourtant, depuis une semaine, ses ailes tournent. {grince 1.7} Il n’y a pas un souffle de vent. Et chaque matin, devant la porte, on trouve un sac de farine bien blanche, avec un poil gris dedans.', 'Le village a mangé le pain. Le village a trouvé ça bon. C’est seulement ensuite qu’il s’est demandé qui, parmi vous, savait moudre la nuit.'],
    nuits: ['Pas une feuille ne bouge. {grince 1.6} Là-haut, les ailes du moulin commencent à tourner, tout doucement.', 'Le soir tombe comme un sac. {porte 1} Au moulin, une lumière passe d’une fenêtre à l’autre.', 'On a attaché les ailes avec une grosse corde. Écoutez. {casse 1.1} Elle vient de casser.', 'Le moulin tourne si vite que la lune en a le vertige. Il doit y avoir beaucoup à moudre.'],
    aubes: ['Les ailes ralentissent, puis s’arrêtent. Le jour se lève sur la colline, blanc de farine.', 'Au matin, un chemin de farine descend du moulin. Il s’arrête au milieu du village, devant toutes les portes à la fois.', 'Le soleil revient. Un nouveau sac attend sur la place. Cette fois, personne n’a faim.', 'Le matin est calme, beaucoup trop calme. {corbeau 1.1} Même les coqs parlent à voix basse.'],
    village: 'Le moulin s’est arrêté net, et une vraie brise s’est levée, la première depuis longtemps. Aux Trois-Meules, on refait du pain. On regarde quand même dedans avant de mordre.',
    loups: 'Et le moulin tourne toujours, là-haut, sans un souffle de vent. {grince 1.6} La farine est excellente, paraît-il. Seulement, il n’y a plus personne pour acheter du pain.',
  },
  {
    id: 'bal', titre: 'Le bal des masques',
    intro: ['Chut. Le bal va commencer.', 'Une fois l’an, au village de Hautefourche, tout le monde danse masqué dans la grange du maire. {violon 3.2} On a envoyé les invitations, on a cousu les masques, et le maire a tout compté lui-même. Mais ce soir, sur la piste, il y a un masque de trop.', 'C’est un masque de loup, magnifique, plus vrai que nature. On lui a demandé de l’enlever, pour rire. {grogne 2} Il a répondu, très poliment, qu’il n’en portait pas.'],
    nuits: ['Le violon s’arrête au milieu d’une note. On souffle les bougies, on garde les masques.', 'Encore un soir, encore une danse. {violon 3.2} Vérifiez bien la main que vous tenez. Il y a peut-être un peu trop d’ongles.', 'Dans la grange, les masques sont pendus au mur. {grince 1.5} L’un d’eux vient de cligner des yeux.', 'Le violon n’a plus que deux cordes, et le village plus beaucoup de courage. On danse quand même.'],
    aubes: ['Le jour entre par les planches de la grange. Bas les masques : voyons qui répond au bonjour.', 'Le matin trouve des confettis, des plumes, et une empreinte de patte au milieu de la piste.', 'Le soleil se lève. Le maire recompte les masques. Il recommence. Il s’assoit.', 'C’est l’aube. Le violon est rangé, mais quelqu’un fredonne encore l’air du bal.'],
    village: 'On décrocha le dernier masque de loup, et on le jeta au feu. {hurle 2.6} Il hurla un peu. À Hautefourche, le bal reprit, et cette fois, le compte était bon.',
    loups: 'Le violon reprit, de plus en plus vite. {violon 3.2} Et si vous regardez par les planches de la grange, vous verrez danser des masques, sans personne derrière. Sauf les loups, bien sûr. Les loups dansent très bien.',
  },
  {
    id: 'auberge', titre: 'L’auberge du Croc-Marmite',
    intro: ['Entrez, entrez, et fermez derrière vous. {porte 1} Vite.', 'L’auberge du Croc-Marmite est la dernière avant la forêt. {orage 2.6} L’orage a embourbé les voitures, alors tout le monde dort ici ce soir. La patronne a servi une soupe, puis une deuxième, et c’est là qu’elle a remarqué une chose bizarre. Quelqu’un avait mangé l’assiette.', 'Dans le registre, tous les noms sont écrits à l’encre. Tous, sauf un. Le dernier a été signé d’un coup de griffe.'],
    nuits: ['L’orage gronde. {orage 2.4} À l’étage, le parquet grince sous des pas qui essaient de ne pas peser lourd. {pas 2}', 'La patronne monte les chandelles, et compte les couteaux. {vaisselle 1.4} Il en manque un. Ou bien il y a une fourchette de trop.', 'La pluie frappe aux carreaux. Du moins, tout le monde préfère dire que c’est la pluie.', 'La cave est vide, le feu est bas. Sous l’escalier, quelque chose ronfle. {ronfle 3} Puis s’arrête de ronfler.'],
    aubes: ['L’orage s’éloigne. La patronne frappe aux portes avec sa louche. {clous 1.5} Petit déjeuner !', 'Le matin sent le café et le roussi. Dans l’escalier, il y a des touffes de poils, et une pantoufle.', 'La pluie a cessé. Dans le registre, quelqu’un a ajouté la date, d’un deuxième coup de griffe.', 'Le jour se lève sur l’auberge. Il reste du pain, un peu de beurre, et beaucoup de questions.'],
    village: 'Le soleil sécha la route, et l’on put enfin repartir. La patronne offrit la soupe à tout le monde. L’assiette mangée, en revanche, fut comptée sur la note.',
    loups: 'Si vous passez par là, l’auberge est toujours ouverte. Le service est rapide, les lits sont profonds, et sur la porte, une ardoise annonce le plat du jour. Tiens. C’est votre nom.',
  },
];
export const PHRASES = {
  essai: ['Bonsoir. Si tout le monde m’entend, alors nous pouvons éteindre la lumière.'],
  yeux: ['Fermez tous les yeux. Pas de triche : la lune vous regarde.', 'Baissez la tête, fermez les yeux. Le village s’endort.', 'C’est l’heure. Que tout le monde ferme les yeux, et que personne ne ronfle pour de faux.'],
  berger: ['Le berger ouvre les yeux, et réveille son chien. Devant quelle porte doit-il monter la garde ?', 'Le berger se lève en silence. Quelle maison son chien va-t-il garder, cette nuit ?'],
  bergerFin: ['Le berger referme les yeux.', 'Le berger se rendort.'],
  voyante: ['La voyante ouvre les yeux. Quel visage veut-elle voir dans sa boule de cristal ?', 'La voyante se réveille, et allume une bougie. De qui veut-elle connaître le secret ?'],
  voyanteFin: ['La voyante referme les yeux.', 'La voyante souffle sa bougie, et se rendort.'],
  loups: ['Les loups-garous ouvrent les yeux. Ils se cherchent, ils se trouvent, et sans un bruit, ils choisissent leur proie.', 'Les loups-garous se réveillent. Ils ont faim. Du bout de la patte, ils désignent quelqu’un.'],
  loupsFin: ['Les loups-garous se lèchent les babines, et referment les yeux.', 'Les loups-garous se rendorment.'],
  loup: ['Le loup-garou ouvre les yeux. Il écoute dormir le village, et choisit sa proie.', 'Le loup-garou se réveille. Il a faim. Qui sera son dîner ?'],
  loupFin: ['Le loup-garou se lèche les babines, et referme les yeux.', 'Le loup-garou se rendort.'],
  herboriste: ['L’herboriste ouvre les yeux. Un remède, un poison. À quoi serviront ses fioles, cette nuit ?', 'L’herboriste se réveille, et ouvre son armoire. Faut-il soigner, empoisonner, ou ne rien faire ?'],
  herboristeFin: ['L’herboriste range ses fioles, et referme les yeux.', 'L’herboriste se rendort.'],
  reveil: ['Tout le monde peut ouvrir les yeux.', 'Ouvrez les yeux. Regardez-vous bien.'],
  mort: ['Ce matin, une porte est restée ouverte. C’est celle de…', 'Un volet bat dans le vent. Il n’y a plus personne chez…', 'On a trouvé un bonnet, un soulier, et beaucoup de silence. Ils appartenaient à…', 'Quelqu’un manque à l’appel. Il faut barrer un nom : celui de…', 'Le coq a chanté pour tout le monde, sauf pour…'],
  mortAussi: ['Et ce n’est pas tout. La nuit a aussi emporté…', 'Une autre maison est restée noire. Celle de…'],
  inconnu: ['cette personne, dont le nom est écrit sur l’écran.'],
  indemne: ['On se compte, on se recompte. Cette nuit n’a pris personne.', 'C’est à n’y rien comprendre : tout le monde est là, et tout le monde a bonne mine.', 'Personne ne manque ce matin. Méfiez-vous quand même des sourires.'],
  estLoup: ['C’était un loup-garou !', 'Regardez bien ses dents : c’était un loup-garou !'],
  estVillageois: ['C’était quelqu’un d’honnête, qui n’avait rien demandé à personne.', 'Aucune griffe, aucun poil. C’était un simple habitant du village.'],
  estVoyante: ['C’était la voyante. Elle ne l’avait pas vu venir.'], estBerger: ['C’était le berger. Son chien hurle encore.'],
  estHerboriste: ['C’était l’herboriste. Il n’y a pas de tisane pour ça.'], estBraconnier: ['C’était le braconnier.'],
  estFou: ['C’était le fou du village. Il est parti en sifflotant.'],
  secret: ['Et son secret, plus personne ne le saura.', 'Mais qui était-ce, au juste ? Le mystère reste entier.'],
  chagrin: ['Mais un cœur s’est brisé du même coup. L’amour emporte aussi…', 'Et quelqu’un ne s’en remettra pas. Le chagrin emporte aussi…'],
  braconnier: ['Mais le braconnier ne part jamais seul. Il lui reste une cartouche. Sur qui va-t-il tirer ?', 'Attention ! Le braconnier a encore un doigt sur la gâchette. Qui part avec lui ?'],
  tir: ['Le coup est parti. Il touche…', 'Un éclair, de la fumée, et un cri : celui de…'],
  debat: ['Maintenant, parlez, accusez, et mentez bien. Quand vous serez prêts, vous voterez.', 'Quelqu’un ici ne dit pas la vérité. À vous de trouver qui, avant ce soir.', 'Le village se réunit sur la place. Que ceux qui ont bien dormi s’expliquent.'],
  temps: ['Assez parlé. Le soir approche, il faut voter.'],
  vote: ['À trois, montrez quelqu’un du doigt. {tambour .6} Un. {tambour .5} Deux. {tambour .5} Trois !'],
  chasse: ['Le village a parlé. Il ferme ses portes à…', 'Les doigts ont choisi. Qu’on éteigne la lanterne de…', 'C’est décidé. Ce soir, on raccompagne jusqu’à la forêt…'],
  egalite: ['Les doigts se croisent, et les regards aussi. Ce soir, le village ne chasse personne.', 'Pas d’accord, pas de coupable. Tout le monde rentre chez soi, et ferme à double tour.'],
  finVillage: ['Le dernier loup est tombé. Le village gagne !'], finLoups: ['Il n’y a plus assez de monde pour arrêter les loups. Les loups-garous gagnent !'],
  finAmoureux: ['Il ne reste que deux personnes, et elles se tiennent la main. Un loup, une âme honnête, et tant pis pour les autres. Les amoureux gagnent !'],
  finFou: ['Chassé par tout le village : c’est exactement ce qu’il voulait. Le fou gagne, et il rit encore !'],
  finPersonne: ['Le silence est complet. Il n’y a plus ni loup, ni village. Personne ne gagne, sauf la forêt.'],
};
// Prénoms que le narrateur sait dire. Les autres joueurs sont montrés à l'écran.
export const PRENOMS = `Adam Adèle Adeline Adrien Agathe Agnès Aïcha Alain Alban Albert Alex Alexandra Alexandre Alexia Alexis Alice Aline Alix Alizée Amandine Amaury Ambre Amélie Amina Amine Amir Anaïs Anas André Andréa Angélique Anissa Anita Anna Anne Annick Annie Anouk Anthony Antoine Apolline Ariane Armand Arnaud Arthur Astrid Aude Audrey Auguste Aurélie Aurélien Aurore Axel Axelle Aya Aymeric Baptiste Barbara Bastien Baudouin Béatrice Ben Benjamin Benoît Bernadette Bernard Bertrand Blanche Boris Brice Brigitte Brune Bruno Bryan Camille Capucine Carine Carla Carole Caroline Cassandra Catherine Cécile Cédric Céline Célia Céleste Chantal Charlène Charles Charlie Charline Charlotte Chiara Chloé Christelle Christian Christiane Christine Christophe Claire Clara Clarisse Claude Claudine Clémence Clément Clémentine Cléo Coline Colette Constance Constantin Coralie Corentin Corinne Cyril Damien Daniel Danielle David Déborah Delphine Denis Denise Diane Didier Diego Dimitri Dominique Dorian Dylan Edgar Édith Édouard Élena Éléonore Éliane Élias Élie Éliott Élisa Élisabeth Élise Élodie Éloïse Elsa Émeline Émilie Emma Emmanuel Emmanuelle Enzo Éric Erwan Estelle Esteban Esther Éthan Étienne Eugénie Eva Ève Fabien Fabienne Fabrice Fanny Farid Fatima Faustine Félix Fiona Flavie Flora Florence Florent Florian Francis Franck François Françoise Frédéric Frédérique Gabin Gabriel Gabrielle Gaël Gaëlle Gaspard Gaston Gauthier Geneviève Geoffrey Georges Gérald Gérard Gilles Grégoire Grégory Guillaume Gustave Guy Hakim Hannah Hassan Hector Hélène Henri Hervé Hippolyte Honoré Hubert Hugo Hugues Ibrahim Ilyes Inès Irène Iris Isabelle Isaac Ismaël Jacqueline Jacques Jade Jason Jean Jeanne Jennifer Jérémie Jérémy Jérôme Jessica Joachim Joël Johan Jonas Jonathan Jordan Joseph Josiane Joséphine Juan Jules Julia Julie Julien Juliette Justin Justine Karim Karine Katia Kelly Kenza Kévin Khadija Laetitia Lara Laura Laure Laurence Laurent Laurie Léa Léna Léo Léon Léonie Léopold Leïla Liam Lila Lili Lily Lina Lisa Loïc Lola Lorenzo Lou Louane Louis Louise Louna Luc Lucas Lucie Lucien Ludivine Ludovic Lydia Madeleine Maël Maëlle Maeva Malik Malo Manon Manu Marc Marcel Margaux Margot Marguerite Maria Marie Marine Marion Marius Marlène Martin Martine Maryam Mathias Mathieu Mathilde Mathis Mathys Matteo Maud Maurice Max Maxence Maxime Maya Mehdi Mélanie Mélissa Mélodie Michael Michel Michèle Mila Milan Mireille Mohamed Monique Morgane Mylène Myriam Nadia Nadine Naël Nahia Naïm Natacha Nathalie Nathan Nicolas Nicole Nina Noa Noah Noé Noémie Nolan Nora Océane Odile Olivia Olivier Ophélie Oriane Oscar Pascal Pascale Patrice Patricia Patrick Paul Paula Pauline Perrine Philippe Pierre Quentin Rachel Rachid Ralph Raoul Raphaël Raphaëlle Raymond Rébecca Régine Régis Rémi Rémy Renaud René Richard Robert Robin Rodolphe Roger Roland Romain Romane Roméo Romy Roxane Sabine Sabrina Sacha Salomé Sam Samia Samuel Samy Sandra Sandrine Sara Sarah Sébastien Serge Séverine Sibylle Siméon Simon Simone Sofia Soline Solène Sonia Sophie Stéphane Stéphanie Steve Suzanne Sylvain Sylvie Tanguy Tessa Théo Théodore Thérèse Thibault Thierry Thomas Tiago Timothée Titouan Tom Tony Tristan Ugo Ulysse Valentin Valentine Valérie Vanessa Véronique Victor Victoire Victoria Vincent Violette Virginie Vivien Walid Wassim William Xavier Yaël Yanis Yann Yannick Yasmine Yohan Yolande Youssef Yves Yvette Yvonne Zacharie Zélie Zoé Papa Maman Papi Mamie Tonton Tata Doubi Lolo Lorène Flo Florimond`.split(/\s+/);
/** Clé d'un prénom : sans accent, majuscule ni orthographe particulière. */
export const cle = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const SONNE = { thibaut: 'thibault', thibaud: 'thibault', gautier: 'gauthier', matthieu: 'mathieu', matthias: 'mathias', matheo: 'matteo', mateo: 'matteo', marguaux: 'margaux', isabel: 'isabelle', eliot: 'eliott', elliot: 'eliott', elliott: 'eliott', nathanael: '', kevyn: 'kevin', mickael: 'michael', mikael: 'michael', hanna: 'hannah', ana: 'anna', helena: 'elena', theodor: 'theodore', stephan: 'stephane', erik: 'eric', frederik: 'frederic', yoann: 'yohan', yoan: 'yohan', johann: 'johan', yanick: 'yannick', katya: 'katia', sasha: 'sacha', lise: '', sofiane: '', clea: '', papy: 'papi', mamy: 'mamie', anais: 'anais', leila: 'leila', philipe: 'philippe', nicolat: 'nicolas', ines: 'ines', laetitia: 'laetitia', letitia: 'laetitia', emy: '', mohammed: 'mohamed', muhammad: 'mohamed', aicha: 'aicha', sophia: 'sofia', lilly: 'lily', ilias: 'elias', ilyas: 'ilyes', ely: 'elie', chloe: 'chloe', celya: 'celia', jeremi: 'jeremie' };
const CLES = new Set(PRENOMS.map(cle));
export function prenom(nom) { const c = cle(nom.trim().split(/\s+/)[0] || ''); return CLES.has(c) ? 'n.' + c : SONNE[c] ? 'n.' + SONNE[c] : null; }

/** Découpe une réplique en phrases. Les accolades sont de la mise en scène : {son secondes} se joue dans un silence après la phrase. */
export function scene(t) {
  const phrases = [], sons = {};
  for (const m of t.matchAll(/([^.!?…{}]+[.!?…]+)\s*(?:\{(\S+) ([\d.]+)\}\s*)?/g)) { phrases.push(m[1].trim()); if (m[2]) sons[phrases.length - 1] = [m[2], +m[3]]; }
  return { phrases, sons };
}
export const propre = t => t.replace(/\s*\{[^}]*\}/g, '');
/** Toutes les répliques : { clé: texte }, telles qu'écrites, mise en scène comprise. */
export function repliques() {
  const o = {};
  for (const c of CONTES) for (const k of ['intro', 'nuits', 'aubes', 'village', 'loups']) [c[k]].flat().forEach((t, i) => { o[`${c.id}.${k}.${i}`] = t; });
  for (const [k, l] of Object.entries(PHRASES)) l.forEach((t, i) => { o[`${k}.${i}`] = t; });
  for (const p of PRENOMS) o['n.' + cle(p)] ??= p + '.';
  return o;
}
