import { classe } from './format.js';
const LV = { source: 'https://education.gouv.fr/bo/2025/Hebdo22/MENE2504621A', texte: 'BO n° 22 du 29 mai 2025' }, VIEUX = { source: 'https://eduscol.education.gouv.fr/4362/enseigner-au-cycle-4', texte: 'Progression du BO n° 22 du 29 mai 2025' };
// Les axes culturels sont ceux du texte officiel. Le texte donne la grammaire par niveau (A1+, A2…) et non par classe : la répartition est la nôtre.
export default {
  '6e': classe({ ...LV, note: 'Niveau visé : A1+.' }, {
    'Parler de…': ['personnes | Personnes et personnages | se présenter, décrire quelqu’un', 'quotidien | Le quotidien : vivre, jouer, apprendre | heure, école, loisirs', 'pays | Pays et paysages | lieux, météo, itinéraire', 'contes | Imaginaire, contes et légendes | raconter une histoire simple', 'arts | Arts et expression des sentiments | goûts, émotions'],
    'Grammaire': ['be-have | Be et have got | affirmation, négation, question', 'present-simple | Le présent simple | habitudes, -s, do et does', 'present-be-ing | Le présent en be + -ing | ce qui est en train de se passer', 'can-must | Can et must | capacité, obligation, interdiction', 'nom | Articles, pluriels et possessifs | a, an, the, my, ’s', 'preterit | Was, were et le prétérit | premiers récits', 'questions | Poser une question | who, what, where, when, how'],
    'Prononcer': ['sons | Les sons de l’anglais | th, h, -s, voyelles longues et courtes'],
  }),
  '5e': classe({ ...LV, note: 'Niveau visé : A2 en LVA.' }, {
    'Parler de…': ['portrait | Portrait, autoportrait | apparence, caractère, goûts', 'lieux | Le quotidien : lieux, rythmes et saisons | maison, ville, fêtes', 'ecole | École et loisirs | emploi du temps, clubs, sport', 'imaginaire | Le réel et l’imaginaire | légendes, récits', 'histoires | Des langues, des lieux, des histoires | mots voyageurs', 'royaume-uni | Le Royaume-Uni | nations, symboles, Londres'],
    'Grammaire': ['presents | Présent simple ou be + -ing ? | habitude ou action en cours', 'preterit | Le prétérit | réguliers, irréguliers, did', 'futur | Will et be going to | projet, prévision', 'modaux | Can, could, must, should | capacité, obligation, conseil', 'comparatifs | Comparatifs et superlatifs | -er, more, the most', 'quantite | Much, many, some, any | dénombrable, indénombrable'],
    'Prononcer': ['ed | La terminaison -ed | /t/, /d/, /ɪd/'],
  }),
  '4e': classe({ ...VIEUX, revoir: 2027, note: 'Les axes du BO n° 22 s’appliquent en 4ème à la rentrée 2027. Ils sont déjà suivis ici.' }, {
    'Parler de…': ['sport | Sport et société | exploits, valeurs', 'voyages | Voyages et exploration | récits, itinéraires', 'villes | Villes, villages, quartiers | décrire, comparer', 'inventer | Inventer, innover, créer | inventions, objets', 'artistes | Langages et messages artistiques | street art, musique, cinéma', 'irlande | L’Irlande | histoire, légendes, culture'],
    'Grammaire': ['preterit-ing | Prétérit simple ou en be + -ing ? | action, décor', 'present-perfect | Le present perfect | expérience, résultat', 'for-since | For, since et ago | durée, point de départ', 'modaux | Might, have to, be allowed to | probabilité, obligation, permission', 'relatives | Who, which, that | propositions relatives', 'passif | Le passif | présent et prétérit'],
    'Prononcer': ['accent | L’accent de mot | mots de deux et trois syllabes'],
  }),
  '3e': classe({ ...VIEUX, revoir: 2028, note: 'Les axes du BO n° 22 s’appliquent en 3ème à la rentrée 2028. Ils sont déjà suivis ici.' }, {
    'Parler de…': ['rencontre | À la rencontre de l’autre | différences, amitié', 'travailler | Travailler hier, aujourd’hui, demain | métiers, stage', 'migrations | Voyages et migrations | partir, arriver', 'medias | Langages et médias | information, réseaux', 'engagement | Formes de l’engagement | causes, droits civiques', 'etats-unis | Les États-Unis | histoire, institutions, société'],
    'Grammaire': ['recit | Raconter au passé | prétérit, be + -ing, past perfect', 'present-perfect | Present perfect ou prétérit ? | lien avec le présent', 'hypothese | Les phrases en if | réel, irréel du présent', 'passif | Le passif | tous les temps courants', 'indirect | Le discours indirect | say, tell, ask', 'gerondif | -ing ou to ? | verbes et prépositions'],
    'Prononcer': ['phrase | Le rythme de la phrase | mots accentués, formes faibles'],
  }),
  '2de': classe({ ...LV, note: 'Niveau visé : B1 en LVA.' }, {
    'Axes culturels': ['soi | Représentation de soi et rapport à autrui | identité, apparences', 'generations | Vivre entre générations | transmission, conflits', 'passe | Le passé dans le présent | mémoire, patrimoine', 'defis | Défis et transitions | climat, progrès', 'creer | Créer et recréer | adaptations, réinterprétations', 'commonwealth | Les pays du Commonwealth | héritages, unité, diversité'],
    'Grammaire': ['temps | Les temps du passé | prétérit, present perfect, used to', 'futur | Exprimer le futur | will, be going to, présent en be + -ing', 'modaux | Les modaux | capacité, obligation, probabilité', 'hypothese | If et would | irréel du présent', 'relatives | Les relatives | who, that, whose, whom', 'liens | Les mots de liaison | opposition, concession, but'],
    'Méthode': ['ecrire | Écrire un texte organisé | paragraphe, connecteurs', 'oral | Prendre la parole | intonation, reformuler'],
  }),
  '1re': classe({ ...LV, note: 'Niveau visé : B1+ en LVA.' }, {
    'Axes culturels': ['identites | Identités et échanges | frontières, mobilités', 'diversite | Diversité et inclusion | égalité, représentation', 'art-pouvoir | Art et pouvoir | propagande, contestation', 'sciences | Innovations scientifiques et responsabilité | éthique, technologies', 'nature | L’être humain et la nature | environnement, wilderness', 'ameriques | Les aires anglophones américaines | États-Unis, Canada, Caraïbes'],
    'Grammaire': ['perfect | Perfect simple et en be + -ing | bilan, durée', 'souhait | Wish et if only | regret présent, regret passé', 'causatives | Make, have, get | faire faire', 'modaux | Modal + have + participe passé | reproche, déduction', 'comparer | Comparer avec nuance | the more… the more', 'noms | Gérondif et noms composés | sujet, complément'],
    'Méthode': ['document | Analyser un document | texte, image, vidéo', 'argumenter | Argumenter à l’écrit | thèse, exemples, nuance'],
  }),
  tle: classe({ ...LV, note: 'Niveau visé : B2 en LVA.' }, {
    'Axes culturels': ['espaces | Espace privé et espace public | rôles, droits', 'memoire | Territoire et mémoire | lieux, commémoration', 'fictions | Fictions et réalités | dystopie, mythes', 'communication | Enjeux et formes de la communication | médias, langage', 'virtuel | Citoyenneté et mondes virtuels | réseaux, vie privée', 'royaume-uni | Le Royaume-Uni et ses nations | union, identités'],
    'Grammaire': ['inversion | Inversion et emphase | had she known, not only', 'hypothese | Toutes les phrases en if | irréel du passé', 'passif | Passif avancé | he is said to, get', 'liens | Nuancer et relier | although, despite, whereas'],
    'Méthode du bac': ['comprehension | Comprendre un dossier | croiser des documents', 'expression | L’expression écrite | essai, article, dialogue', 'oral | L’expression orale | présenter, échanger'],
  }),
};
export const LECONS = {
  '6e/personnes': [['se-presenter', 'Se présenter', 9], ['decrire', 'Décrire quelqu’un', 9]],
  '6e/quotidien': [['heure', 'Dire l’heure', 9], ['ecole-loisirs', 'École et loisirs', 9]],
  '6e/pays': [['itineraire', 'En ville : demander son chemin', 9], ['meteo', 'Météo et paysages', 9]],
  '6e/contes': [['raconter', 'Il était une fois', 10]],
  '6e/arts': [['emotions', 'Goûts et émotions', 9]],
  '6e/be-have': [['be', 'Be : am, is, are', 9], ['have-got', 'Have got : avoir', 9]],
  '6e/present-simple': [['s-troisieme', 'Le -s de he, she et it', 9], ['do-does', 'Dire non, poser une question', 10], ['frequence', 'Toujours, souvent, jamais', 9]],
  '6e/present-be-ing': [['en-ce-moment', 'En ce moment : be + -ing', 10]],
  '6e/can-must': [['can', 'Can : pouvoir et savoir', 9], ['must', 'Must : il faut, il est interdit', 9]],
  '6e/nom': [['articles', 'A, an, the ou rien', 9], ['pluriels', 'Un, plusieurs', 9], ['possessifs', 'My, your, his, her et ’s', 10]],
  '6e/preterit': [['was-were', 'Was et were : être au passé', 9], ['actions', 'Ce que j’ai fait hier', 10]],
  '6e/questions': [['mots-interrogatifs', 'Who, what, where, when…', 10]],
  '6e/sons': [['th-h', 'Les sons th et h', 8], ['s-voyelles', 'Le -s final et les voyelles', 9]],
  '5e/portrait': [['portrait', 'Portrait et autoportrait', 10]],
  '5e/lieux': [['saisons-fetes', 'Saisons et fêtes', 9], ['trajets', 'Se déplacer', 9]],
  '5e/ecole': [['clubs', 'Clubs et emploi du temps', 9]],
  '5e/imaginaire': [['legendes', 'Robin des Bois et autres légendes', 10]],
  '5e/histoires': [['mots-voyageurs', 'Des mots qui voyagent', 9]],
  '5e/royaume-uni': [['quatre-nations', 'Un royaume, quatre nations', 10], ['londres', 'Une journée à Londres', 9]],
  '5e/presents': [['simple-ou-ing', 'Habitude ou en ce moment ?', 10]],
  '5e/preterit': [['irreguliers', 'Le prétérit et ses irréguliers', 10], ['did', 'Did : questions et négation au passé', 9]],
  '5e/futur': [['will-going-to', 'Will et be going to', 10]],
  '5e/modaux': [['could-should', 'Can, could, must, should', 10]],
  '5e/comparatifs': [['plus-que', 'Plus grand que, moins grand que', 9], ['le-plus', 'Le plus grand de tous', 9]],
  '5e/quantite': [['much-many', 'Beaucoup, peu, combien', 9]],
  '5e/ed': [['trois-sons', 'Les trois sons de -ed', 8]],
};
