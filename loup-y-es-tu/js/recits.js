// Ce que le vieux conteur dit en plus, quand chacun joue sur son téléphone. Les cinq premières histoires et les prénoms viennent d'Entre Chien et Loup.
// Après un changement : JEU=loup-y-es-tu python3 entre-chien-et-loup/tools/voix.py …, puis node loup-y-es-tu/tools/verifier.mjs
import * as A from '../../entre-chien-et-loup/js/recits.js';
export { prenom, propre, scene } from '../../entre-chien-et-loup/js/recits.js';
export const NOUVEAUX = [
  {
    id: 'phare', titre: 'Le phare de Pointe-Louve',
    intro: ['Tendez l’oreille. Derrière ma voix, il y a la mer.', 'À Pointe-Louve, le phare s’allume chaque soir, et chaque soir il compte les bateaux. Il en rentre douze, toujours douze. Mais hier, dans la brume, la corne a sonné pour un treizième. {corne 3} Une barque sans voile, sans rame, et sans personne à bord.', 'Au fond de la barque, il y avait un ciré, plié avec soin. Et sur le sable, des traces qui montaient au village. {pas 2} Elles marchaient sur deux jambes. Puis sur quatre. {hurle 2.8}'],
    nuits: ['La marée monte, la brume aussi. {corne 3} Le phare tourne, et son rayon passe sur chaque porte, comme un doigt.', 'Le gardien a compté les marches du phare. Il y en a cent douze à la montée. {pas 2} Et cent treize à la descente.', 'Cette nuit, la mer s’est tue d’un coup. {souffle 1.6} Quand la mer se tait, c’est qu’elle écoute.', 'La lampe du phare faiblit. Entre deux tours de lumière, le noir dure un peu plus longtemps.'],
    aubes: ['Les mouettes reviennent, et se disputent une chaussure. Le village compte ses bateaux, puis ses habitants.', 'Le soleil sort de l’eau, tout frais. Sur la jetée, quelqu’un a laissé une arête, et beaucoup de poils.', 'La brume se lève. Dans les filets, ce matin, il n’y a ni sardine ni crabe. Il y a un bouton de manteau.', 'Le phare s’éteint, la mer brille. Au petit déjeuner, personne n’ose reprendre du poisson.'],
    village: 'Au soir, le phare compta douze bateaux, et pas un de plus. {corne 3} À Pointe-Louve, on a gardé la treizième barque. On y plante des géraniums, et on ne la quitte pas des yeux.',
    loups: 'Le phare tourne encore, les nuits de brume. {corne 3} Si vous voyez sa lumière depuis le large, ne vous approchez pas. Ce n’est plus lui qui compte les marins.',
  },
  {
    id: 'cirque', titre: 'Le cirque Patte-Folle',
    intro: ['Mesdames et messieurs, prenez place. Et tenez bien votre voisin.', 'Le cirque Patte-Folle n’a pas été annoncé. Un matin, il était là, tout monté, au milieu de la place. {tambour .8} Des jongleurs, une trapéziste, un clown qui ne riait pas. Et une cage, grande ouverte, avec un écriteau : ne pas nourrir. {foule 2}', 'On a demandé au directeur ce qu’il y avait dans la cage. Il a soulevé son chapeau. Rien, a-t-il répondu. Plus rien depuis hier soir. {grogne 2} Mais que le spectacle commence.'],
    nuits: ['On souffle les lampions, un par un. {souffle 1.6} Sous le chapiteau, quelqu’un applaudit encore, tout doucement.', 'Les chevaux de bois ont les oreilles couchées. {grince 1.6} Le manège fait un tour. Personne n’a payé.', 'La trapéziste dort avec son filet. Le clown dort avec la lumière. Le directeur, lui, ne dort plus.', 'Un dernier roulement de tambour. {tambour .8} Cette nuit, le numéro se joue sans filet.'],
    aubes: ['La fanfare a rangé ses cuivres. Le jour se lève sur la sciure, et sur une drôle d’empreinte.', 'Au matin, le clown a retrouvé son nez. Il était mordu.', 'Le soleil passe par les trous de la toile. Ce matin, il y en a quatre de plus. En demi-cercle.', 'Ce matin, l’orgue joue tout seul, et il joue faux. Dans les gradins, on a compté les places vides.'],
    village: 'On referma la cage, à double tour, avec quelqu’un dedans. {porte 1} Le clown rit, pour la première fois. Et le cirque Patte-Folle reprit la route, sans oublier de saluer.',
    loups: 'Le spectacle est terminé, et la salle est vide. {tambour .8} Un cirque passera peut-être chez vous, un matin, sans prévenir. Regardez bien la cage. Si elle est ouverte, il est déjà trop tard.',
  },
  {
    id: 'gare', titre: 'Le train de minuit sept',
    intro: ['En voiture. Ce voyage-ci n’a pas de retour.', 'À Brumefontaine, le dernier train est passé il y a quarante ans. On a gardé la gare, pour le souvenir, et l’horloge, par habitude. Or la nuit dernière, à minuit sept, un sifflet a déchiré la vallée. {sifflet 2.8} Un train s’est arrêté, toutes lumières éteintes. Une seule portière s’est ouverte.', 'Le chef de gare a retrouvé un billet sur le quai. Un aller simple, au nom du village tout entier. {horloge 2.8} Et le poinçon, sur le carton, avait la forme d’un croc. {hurle 2.8}'],
    nuits: ['Les rails se mettent à chanter. {sifflet 2.8} Il est bientôt minuit sept, et aucun train n’est prévu.', 'Quelqu’un a oublié une valise sur le quai. {grogne 2} Elle a bougé. N’y touchez pas.', 'L’horloge de la gare avance à reculons. {horloge 2.8} Encore un peu, et nous serons hier.', 'Le signal passe au rouge, puis au noir. Dans la salle d’attente, toutes les chaises sont tournées vers la porte.'],
    aubes: ['La vapeur se dissipe. Sur le quai, il reste un parapluie, un peu mâché.', 'Premier rayon sur les rails. On annonce du soleil, du retard, et peut-être une disparition.', 'Le chef de gare siffle la fin de la nuit. Son sifflet est plein de poils.', 'Le matin arrive à l’heure, lui. Dans le wagon de queue, une banquette est encore tiède.'],
    village: 'Cette nuit-là, le train repartit avec un seul passager, et la portière fermée à clé. {sifflet 2.8} À Brumefontaine, on a démonté les rails. Et par prudence, l’horloge aussi.',
    loups: 'Un soir, vous entendrez peut-être un train, là où il n’y a pas de gare. {sifflet 2.8} Gardez la fenêtre fermée. Il reste des places assises. Il en reste même beaucoup.',
  },
  {
    id: 'citrouille', titre: 'La citrouille de Bourg-Grognon',
    intro: ['Asseyez-vous. Et si vous entendez mâcher, ce n’est pas moi.', 'À Bourg-Grognon, chaque automne, on couronne la plus grosse citrouille. Cette année, elle est haute comme une maison, et personne n’avoue l’avoir plantée. On l’a creusée, on lui a fait un sourire, on y a mis une bougie. {souffle 1.6} La bougie s’est éteinte. Le sourire est resté.', 'Le lendemain, le sourire avait changé de sens. Il manquait les graines, la soupe, et le gagnant de l’an dernier. {brindille 1} Et dans la chair, à l’intérieur, des griffes avaient écrit : encore. {hurle 2.8}'],
    nuits: ['Le vent couche les épis de maïs. {souffle 1.6} Sauf au milieu du champ, où quelque chose les écarte.', 'L’épouvantail a changé de place. {corbeau 1} Il a changé de chapeau aussi. C’est le chapeau du maire.', 'La citrouille a grossi, encore. {casse 1.1} Cette nuit, elle a poussé la barrière.', 'Il ne reste plus de soupe. Il reste des cuillères, et des soupçons. Dans la citrouille, une lumière s’allume.'],
    aubes: ['Le jour se lève, tout orange. Les corbeaux sont rassasiés, et c’est plutôt mauvais signe.', 'Au matin, la citrouille a quelque chose entre les dents. C’est un lacet.', 'La rosée brille sur les choux. Entre les rangs, des traces zigzaguent, comme après un trop bon repas.', 'Le soleil chauffe la paille. L’épouvantail salue le village. Personne ne lui répond.'],
    village: 'On coupa la citrouille en mille parts, et tout Bourg-Grognon en mangea trois jours. Elle avait un petit goût de chien mouillé. L’an prochain, c’est décidé, on couronnera un radis.',
    loups: 'Le concours a eu lieu quand même. {corbeau 1} La citrouille a gagné, les loups ont voté à l’unanimité. Et au menu, paraît-il, il y avait un peu de tout le monde.',
  },
];
export const CONTES = [...NOUVEAUX, ...A.CONTES];
/** Chacun joue sur son téléphone : plus d'yeux fermés, et surtout plus aucun rôle appelé à voix haute. */
const SEULES = {
  essai: ['Bonsoir. Ce téléphone parlera pour tous les autres. Montez le son, et baissez la lumière.'],
  secret: ['Chacun a reçu sa carte. Regardez-la bien, cachez-la mieux, et gardez un visage honnête.'],
  appel: ['La nuit est à vous. Que chacun prenne son téléphone, et réponde en silence.', 'Le village ne dort que d’un œil. Gardez votre écran contre vous, et faites ce qu’il vous demande.', 'Chut. Votre téléphone a une question à vous poser. Il en pose une à tout le monde.'],
  encore: ['Ne bougez pas. La nuit a encore une question.', 'Ce n’est pas fini. Regardez votre écran, une dernière fois.'],
  cachez: ['C’est fait. Cachez vos écrans, et prenez l’air de rien.', 'Voilà. Posez vos téléphones. Ce qui est fait est fait.'],
  fenetres: ['Regardez les fenêtres du village. Elles se rallument, une à une.', 'Comptons les fenêtres. Il ne devrait en manquer aucune.'],
  isoloir: ['C’est l’heure. Que chacun désigne quelqu’un, en secret, sur son téléphone.', 'Plus un mot. Le village vote, et personne ne regarde chez son voisin.'],
  depouille: ['Tout le monde a choisi. Ouvrons les bulletins.', 'Les bulletins sont dans le chapeau. Voyons qui a écrit quoi.'],
  flair: ['Et le meilleur flair de la partie revient à…'],
};
export const PHRASES = { ...A.PHRASES, ...Object.fromEntries(Object.entries(SEULES).map(([k, l]) => ['t_' + k, l])) };
/** Les répliques propres à ce jeu, que sa voix doit dire. */
export function repliques() {
  const o = {}; for (const c of NOUVEAUX) for (const k of ['intro', 'nuits', 'aubes', 'village', 'loups']) [c[k]].flat().forEach((t, i) => { o[`${c.id}.${k}.${i}`] = t; });
  for (const [k, l] of Object.entries(SEULES)) l.forEach((t, i) => { o[`t_${k}.${i}`] = t; }); return o;
}
export const toutes = () => ({ ...A.repliques(), ...repliques() });
