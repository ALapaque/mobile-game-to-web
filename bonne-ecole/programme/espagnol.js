import { classe } from './format.js';
const LV = { source: 'https://education.gouv.fr/bo/2025/Hebdo22/MENE2504621A', texte: 'BO n° 22 du 29 mai 2025' }, VIEUX = { source: 'https://eduscol.education.gouv.fr/4362/enseigner-au-cycle-4', texte: 'Progression du BO n° 22 du 29 mai 2025' };
// Les axes culturels sont ceux du texte officiel. Le texte donne la grammaire par niveau et non par classe : la répartition est la nôtre, pour une LV2 commencée en 5ème.
export default {
  '6e': classe({ ...LV, note: 'Pour les classes bilangues : l’espagnol commence en 5ème pour la plupart des élèves. Niveau visé : A1.' }, {
    'Parler de…': ['personnes | Personnes et personnages | se présenter, saluer', 'quotidien | Le quotidien : vivre, jouer, apprendre | heure, école, famille', 'pays | Pays et paysages | pays hispaniques, météo', 'contes | Imaginaire, contes et légendes | personnages, récit simple', 'arts | Arts et expression des sentiments | couleurs, goûts'],
    'Grammaire': ['ser-tener | Ser, tener, llamarse | dire qui on est, son âge', 'nom | Le nom et l’article | genre, nombre, el, la, los, las', 'present | Le présent des verbes réguliers | -ar, -er, -ir', 'gustar | Me gusta | dire ce qu’on aime', 'questions | Poser une question | ¿qué?, ¿quién?, ¿dónde?'],
    'Prononcer': ['sons | Les sons de l’espagnol | j, ll, ñ, r, accent écrit'],
  }),
  '5e': classe({ ...LV, note: 'Première année de LV2 pour la plupart des élèves. Niveau visé : A1+ en LVB.' }, {
    'Parler de…': ['portrait | Portrait, autoportrait | se présenter, décrire', 'quotidien | Le quotidien : lieux, rythmes et saisons | heure, maison, repas', 'ecole | École et loisirs | matières, goûts', 'imaginaire | Le réel et l’imaginaire | légendes', 'langues | Des langues, des lieux, des histoires | le monde hispanique', 'mexique | Le Mexique | fêtes, histoire, cuisine'],
    'Grammaire': ['premiers-pas | Ser, tener, llamarse | dire qui on est, son âge', 'present | Le présent régulier | -ar, -er, -ir', 'nom | Genre, nombre et articles | el, la, un, una, possessifs', 'ser-estar | Ser ou estar ? | identité, lieu, état', 'gustar | Gustar et encantar | me gusta, me gustan', 'futur-proche | Ir a + infinitif | projets', 'diphtongue | Les verbes à diphtongue | poder, querer, jugar'],
    'Prononcer': ['sons | Les sons et l’accent écrit | j, ll, ñ, r'],
  }),
  '4e': classe({ ...VIEUX, revoir: 2027, note: 'Les axes du BO n° 22 s’appliquent en 4ème à la rentrée 2027. Ils sont déjà suivis ici.' }, {
    'Parler de…': ['sport | Sport et société | exploits, valeurs', 'voyages | Voyages et exploration | récits, transports', 'villes | Villes, villages, quartiers | itinéraire, lieux', 'inventer | Inventer, innover, créer | inventions', 'artistes | Langages et messages artistiques | peinture, musique', 'andalousie | L’Andalousie | héritage, paysages, fêtes'],
    'Grammaire': ['estar-gerondif | Estar + gérondif | action en cours', 'obligation | L’obligation | hay que, tener que', 'passe-simple | Le passé simple | réguliers, irréguliers fréquents', 'imparfait | L’imparfait | décrire au passé', 'comparer | Comparer | más… que, menos… que, tan… como', 'pronoms | Les pronoms compléments | lo, la, le, enclise'],
  }),
  '3e': classe({ ...VIEUX, revoir: 2028, note: 'Les axes du BO n° 22 s’appliquent en 3ème à la rentrée 2028. Ils sont déjà suivis ici.' }, {
    'Parler de…': ['rencontre | À la rencontre de l’autre | différences, amitié', 'travailler | Travailler hier, aujourd’hui, demain | métiers, stage', 'migrations | Voyages et migrations | partir, arriver', 'medias | Langages et médias | information, réseaux', 'engagement | Formes de l’engagement | solidarité', '1492 | 1492, l’année « admirable » ? | Colomb, Grenade, échanges'],
    'Grammaire': ['recit | Passé simple, imparfait, passé composé | raconter', 'futur | Le futur | réguliers, irréguliers', 'subjonctif | Le présent du subjonctif | formes, querer que', 'imperatif | L’impératif | ordre, défense', 'por-para | Por ou para ? | cause, but', 'conditionnel | Le conditionnel | politesse, hypothèse'],
  }),
  '2de': classe({ ...LV, note: 'Niveau visé : A2+ en LVB.' }, {
    'Axes culturels': ['soi | Représentation de soi et rapport à autrui | identité, portrait', 'generations | Vivre entre générations | famille, transmission', 'passe | Le passé dans le présent | mémoire, patrimoine', 'defis | Défis et transitions | climat, progrès', 'creer | Créer et recréer | art, adaptations', 'espagne | L’Espagne au-delà des clichés | régions, société'],
    'Grammaire': ['passes | Les temps du passé | passé simple, passé composé, imparfait', 'subjonctif | Le subjonctif présent | souhait, ordre, défense', 'futur-cond | Futur et conditionnel | formes irrégulières', 'gerondif | Estar, seguir, ir + gérondif | action en cours, continuité', 'phrase | Se, lo + adjectif, al + infinitif | tournures utiles'],
  }),
  '1re': classe({ ...LV, note: 'Niveau visé : B1 en LVB.' }, {
    'Axes culturels': ['identites | Identités et échanges | frontières, migrations', 'diversite | Diversité et inclusion | égalité, minorités', 'art-pouvoir | Art et pouvoir | muralisme, dictatures', 'sciences | Innovations scientifiques et responsabilité | éthique, technologies', 'nature | L’être humain et la nature | Amazonie, écologie', 'andes | L’espace andin | peuples, paysages, économie'],
    'Grammaire': ['subjonctif-imparfait | Le subjonctif imparfait | formes, concordance', 'hypothese | Si + subjonctif | irréel du présent', 'imperatif | Ordre et défense | toutes les personnes', 'obligation | Obligation et conseil | es necesario que, deber', 'concession | Aunque | indicatif ou subjonctif'],
  }),
  tle: classe({ ...LV, note: 'Niveau visé : B1+ en LVB.' }, {
    'Axes culturels': ['espaces | Espace privé et espace public | rôles, droits', 'memoire | Territoire et mémoire | guerre civile, disparus', 'fictions | Fictions et réalités | réalisme magique', 'communication | Enjeux et formes de la communication | médias, publicité', 'virtuel | Citoyenneté et mondes virtuels | réseaux, vie privée', 'metissages | La richesse des métissages | cultures, langues'],
    'Grammaire': ['concordance | La concordance des temps | présent, passé', 'irreel-passe | L’irréel du passé | si hubiera', 'passif | Ser, estar et le passif | résultat, action, se', 'style | Le style indirect | rapporter des paroles'],
    'Méthode du bac': ['comprehension | Comprendre un dossier | croiser des documents', 'expression | S’exprimer à l’écrit et à l’oral | nuancer, organiser'],
  }),
};
export const LECONS = {
  '6e/personnes': [['saluer', 'Bonjour ! Comment tu t’appelles ?', 9]],
  '6e/quotidien': [['famille', 'La famille', 9], ['heure', 'Quelle heure est-il ?', 9]],
  '6e/pays': [['hispanophones', 'Où parle-t-on espagnol ?', 9], ['meteo', 'Quel temps fait-il ?', 8]],
  '6e/contes': [['don-quichotte', 'Don Quichotte et les géants', 9]],
  '6e/arts': [['couleurs', 'Couleurs et émotions devant un tableau', 8]],
  '6e/ser-tener': [['qui-je-suis', 'Dire qui on est et son âge', 9]],
  '6e/nom': [['articles', 'Le, la, les : el, la, los, las', 9]],
  '6e/present': [['ar', 'Hablo, hablas, habla : les verbes en -ar', 9], ['er-ir', 'Como, vivo : les verbes en -er et -ir', 9]],
  '6e/gustar': [['me-gusta', 'J’aime : me gusta, me gustan', 9]],
  '6e/questions': [['mots-interrogatifs', 'Qui ? Quoi ? Où ? Poser une question', 8]],
  '6e/sons': [['lettres', 'Les lettres qui surprennent', 9], ['accent', 'L’accent tonique', 8]],
  '5e/portrait': [['decrire', 'Faire le portrait de quelqu’un', 9]],
  '5e/quotidien': [['ma-journee', 'Ma journée, du réveil au coucher', 9], ['maison', 'À la maison', 8]],
  '5e/ecole': [['matieres', 'Au collège en Espagne', 9]],
  '5e/imaginaire': [['legendes', 'Le dragon, la souris et la Llorona', 9]],
  '5e/langues': [['monde-hispanique', 'L’espagnol dans le monde', 9]],
  '5e/mexique': [['fete-des-morts', 'El Día de Muertos', 9], ['aigle-et-cuisine', 'L’aigle, le cactus et les tacos', 9]],
  '5e/premiers-pas': [['premiers-mots', 'Mes premiers mots en espagnol', 9]],
  '5e/present': [['trois-familles', 'Les trois familles au présent', 9], ['verbes-rebelles', 'Je vais, je fais, je sors : les irréguliers', 9]],
  '5e/nom': [['genre-nombre', 'Masculin, féminin, pluriel', 9], ['possessifs', 'Mon, ton, son : les possessifs', 8]],
  '5e/ser-estar': [['identite-ou-lieu', 'Ser pour être, estar pour se trouver', 9], ['hay-ou-esta', 'Il y a ou il est ? Hay et está', 8]],
  '5e/gustar': [['encantar', 'J’aime, j’adore : gustar et encantar', 9]],
  '5e/futur-proche': [['ir-a', 'Je vais le faire : ir a + infinitif', 8]],
  '5e/diphtongue': [['pouvoir-vouloir', 'Puedo, quiero, juego : la voyelle qui change', 9]],
  '5e/sons': [['prononcer', 'Bien prononcer l’espagnol', 9]],
};
