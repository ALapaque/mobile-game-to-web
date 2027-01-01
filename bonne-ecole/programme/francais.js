import { classe } from './format.js';
const GT = 'https://eduscol.education.gouv.fr/5793/programmes-et-ressources-en-francais-voie-gt';
export default {
  '6e': classe({ source: 'https://education.gouv.fr/bo/2025/Hebdo16/MENE2504620A', texte: 'BO n° 16 du 17 avril 2025' }, {
    'Lire et comprendre': ['origines | Récits des origines | mythes, textes fondateurs, création du monde', 'aventure | Récits d’aventures | héros, épreuves, suspense', 'poesie | Dire le monde en poésie | images, rythme, sonorités', 'ruse | Le théâtre de la ruse | farce, fable, retournement'],
    'Grammaire': ['classes | Les classes de mots | nom, verbe, adjectif, déterminant, pronom, mots invariables', 'phrase | La phrase | types et formes, phrase simple et complexe', 'sujet | Le sujet et l’attribut | reconnaître, remplacer', 'complements | Les compléments | COD, COI, compléments circonstanciels', 'groupe-nominal | Le groupe nominal | épithète, complément du nom'],
    'Conjugaison': ['present | Le présent de l’indicatif | trois groupes, verbes fréquents', 'passe | Imparfait et passé simple | formes et emplois', 'futur | Futur et impératif | formes et emplois', 'composes | Passé composé et plus-que-parfait | auxiliaire, participe passé'],
    'Orthographe et vocabulaire': ['accords-gn | Accorder dans le groupe nominal | genre, nombre, adjectifs', 'accord-verbe | Accorder le verbe avec son sujet | sujet inversé, sujets multiples', 'homophones | Les homophones | a / à, et / est, son / sont, ces / ses', 'mots | La formation des mots | préfixe, radical, suffixe, familles'],
    'Écrire': ['raconter | Écrire un récit | étapes, temps du passé, dialogue'],
  }),
  '5e': classe({ source: 'https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A', texte: 'BO n° 10 du 5 mars 2026' }, {
    'Lire et comprendre': ['heros | Devenir héroïne, héros | destins romanesques', 'voyager | Voyager en poésie | images, comparaisons, métaphores', 'theatre | La société sens dessus dessous | comédie, quiproquo, maîtres et valets', 'plaire-instruire | Des histoires pour plaire et instruire | fable, conte, apologue'],
    'Grammaire': ['phrases | Phrase simple, phrase complexe | juxtaposition, coordination, phrase non verbale', 'types-formes | Types et formes de phrases | exclamative, négative, ponctuation', 'fonctions | Les fonctions dans la phrase | COD, COI, attribut, circonstanciels', 'groupe-nominal | Le groupe nominal étendu | déterminants, expansions, pronoms', 'paroles | Les paroles rapportées | discours direct et indirect'],
    'Conjugaison': ['present-futur | Présent, futur, conditionnel | formes et valeurs', 'passe | Les temps du passé | imparfait, passé simple, passé composé, plus-que-parfait', 'imperatif | L’impératif | formes, accents, pronoms'],
    'Orthographe et vocabulaire': ['accord-verbe | Accorder le verbe | sujet éloigné, plusieurs noms', 'participe | Le participe passé | avec être, avec avoir', 'mots | La formation des mots | racines latines et grecques, registres, néologismes'],
    'Écrire': ['decrire | Décrire et raconter | portrait, lieu, action'],
  }),
  '4e': classe({ source: 'https://eduscol.education.gouv.fr/4362/enseigner-au-cycle-4', texte: 'BO n° 31 du 30 juillet 2020', revoir: 2027, note: 'Le programme du BO n° 10 du 5 mars 2026 arrive en 4ème à la rentrée 2027.' }, {
    'Lire et comprendre': ['amour | Dire l’amour | lyrisme, formes poétiques', 'valeurs | Individu et société | confrontations de valeurs au théâtre', 'reel | La fiction pour interroger le réel | réalisme, naturalisme, fantastique', 'informer | Informer, s’informer, déformer | presse, sources, désinformation', 'ville | La ville, lieu de tous les possibles ? | récits et poèmes urbains'],
    'Grammaire': ['subordonnees | Les propositions subordonnées | relatives, conjonctives', 'circonstances | Cause, conséquence, but | exprimer un lien logique', 'passive | La voix passive | transformer, complément d’agent', 'apposition | Apposition et expansions du nom | reconnaître, employer'],
    'Conjugaison': ['conditionnel | Le conditionnel | formes, hypothèse, futur dans le passé', 'subjonctif | Le subjonctif présent | formes et emplois', 'valeurs-temps | Les valeurs des temps | récit, discours'],
    'Orthographe et vocabulaire': ['participe | L’accord du participe passé | avec avoir, verbes pronominaux', 'sens | Le sens des mots | polysémie, champ lexical, connotation'],
    'Écrire': ['argumenter | Donner son avis | argument, exemple, connecteurs', 'fantastique | Écrire une nouvelle fantastique | doute, point de vue'],
  }),
  '3e': classe({ source: 'https://eduscol.education.gouv.fr/4362/enseigner-au-cycle-4', texte: 'BO n° 31 du 30 juillet 2020', revoir: 2028, note: 'Le programme du BO n° 10 du 5 mars 2026 arrive en 3ème à la rentrée 2028.' }, {
    'Lire et comprendre': ['se-raconter | Se raconter, se représenter | autobiographie, mémoire', 'satire | Dénoncer les travers de la société | satire, ironie', 'poesie | Visions poétiques du monde | lyrisme, modernité', 'cite | Agir dans la cité | individu et pouvoir, engagement', 'progres | Progrès et rêves scientifiques | science-fiction, utopie'],
    'Grammaire': ['subordonnees | Les subordonnées | relatives, complétives, circonstancielles', 'logique | Les rapports logiques | cause, conséquence, but, opposition, condition', 'paroles | Les paroles rapportées | direct, indirect, indirect libre', 'reecriture | La réécriture du brevet | changer de personne, de temps, de nombre'],
    'Conjugaison': ['modes | Tous les temps et tous les modes | formes simples et composées', 'valeurs | Les valeurs des temps et des modes | aspects, hypothèse, souhait'],
    'Orthographe et vocabulaire': ['accords | Les accords difficiles | participe passé, pronom relatif sujet', 'figures | Les figures de style | métaphore, antithèse, hyperbole, anaphore'],
    'Écrire': ['brevet-imagination | Le sujet d’imagination | brevet', 'brevet-reflexion | Le sujet de réflexion | brevet'],
  }),
  '2de': classe({ source: GT, texte: 'BO spécial n° 1 du 22 janvier 2019, modifié en 2020' }, {
    'Objets d’étude': ['poesie | La poésie, du Moyen Âge au XVIIIe siècle | formes fixes, lyrisme, versification', 'idees | La littérature d’idées et la presse, du XIXe au XXIe siècle | argumenter, convaincre, persuader', 'roman | Le roman et le récit, du XVIIIe au XXIe siècle | narrateur, point de vue, personnage', 'theatre | Le théâtre, du XVIIe au XXIe siècle | double énonciation, comédie, tragédie, drame'],
    'Étude de la langue': ['accords | Les accords | groupe nominal, verbe et sujet', 'verbe | Le verbe | valeurs temporelles, aspectuelles, modales, concordance des temps', 'phrase-complexe | La phrase complexe | juxtaposition, coordination, subordination', 'relatives | Les propositions relatives | syntaxe, fonction du pronom relatif', 'lexique | Le lexique | formation et relations des mots'],
    'Méthode': ['commentaire | Le commentaire de texte | projet de lecture, plan, citation', 'dissertation | La dissertation | analyser un sujet, organiser sa réflexion', 'contraction | Contraction et essai | reformuler, prendre position'],
  }),
  '1re': classe({ source: GT, texte: 'BO spécial n° 1 du 22 janvier 2019 ; œuvres 2026-2027 : BO n° 30 du 24 juillet 2025', revoir: 2027, note: 'Les œuvres sont renouvelées par quart chaque année : vérifier la liste à chaque rentrée.' }, {
    'Objets d’étude': ['roman | Le roman et le récit | Chrétien de Troyes, Zola, Schwarz-Bart', 'poesie | La poésie, du XIXe au XXIe siècle | Rimbaud, Ponge, Dorion', 'idees | La littérature d’idées, du XVIe au XVIIIe siècle | La Boétie, Fontenelle, Graffigny', 'theatre | Le théâtre, du XVIIe au XXIe siècle | Corneille, Musset, Sarraute'],
    'Étude de la langue': ['circonstancielles | Les subordonnées circonstancielles | cause, conséquence, but, condition, concession', 'interrogation | L’interrogation | totale, partielle, directe, indirecte', 'negation | La négation | totale, partielle, restrictive', 'lexique | Le lexique | formation des mots, synonymie, antonymie'],
    'Méthode du bac': ['commentaire | Le commentaire | analyser, organiser, rédiger', 'dissertation | La dissertation | problématique, plan, exemples', 'oral | L’oral du bac | lecture, explication linéaire, question de grammaire, entretien'],
  }),
  tle: classe({ source: 'https://www.education.gouv.fr/les-nouveaux-programmes-du-lycee-general-et-technologique-la-rentree-2019-9812', texte: 'BO spécial n° 8 du 25 juillet 2019', note: 'Le français s’arrête en première. En terminale, ce cahier suit la spécialité Humanités, littérature et philosophie, et la préparation de l’oral.' }, {
    'La recherche de soi': ['education | Éducation, transmission et émancipation | Lumières, romantisme', 'sensibilite | Les expressions de la sensibilité | lyrisme, paysage, émotion', 'moi | Les métamorphoses du moi | identité, inconscient, écriture de soi'],
    'L’Humanité en question': ['creation | Création, continuités et ruptures | avant-gardes, modernité', 'violence | Histoire et violence | guerres, témoignage', 'limites | L’humain et ses limites | science, technique, fiction'],
    'Méthode': ['interpretation | La question d’interprétation | analyser un texte', 'essai | L’essai | construire une réflexion', 'grand-oral | Le Grand oral | choisir, construire, dire'],
  }),
};
export const LECONS = {
  '6e/origines': [['mythe', 'Reconnaître un récit des origines', 9]],
  '6e/aventure': [['etapes', 'Les cinq étapes d’un récit', 9], ['suspense', 'Comment naît le suspense ?', 8], ['monstre', 'Face au monstre', 8]],
  '6e/poesie': [['vers', 'Vers, strophes et rimes', 9], ['images', 'La comparaison et la métaphore', 8]],
  '6e/ruse': [['scene', 'Lire une scène de théâtre', 8], ['ruses', 'La ruse, arme du plus faible', 9]],
  '6e/classes': [['variables', 'Les mots qui changent', 9], ['invariables', 'Les mots qui ne changent jamais', 8]],
  '6e/phrase': [['types-formes', 'Types et formes de phrases', 8], ['simple-complexe', 'Phrase simple, phrase complexe', 8]],
  '6e/sujet': [['trouver', 'Trouver le sujet du verbe', 8], ['attribut', 'L’attribut du sujet', 8]],
  '6e/complements': [['cod-coi', 'COD et COI', 9], ['circonstanciels', 'Les compléments circonstanciels', 7]],
  '6e/groupe-nominal': [['expansions', 'Enrichir le groupe nominal', 8]],
  '6e/present': [['er-ir', 'Le présent : verbes en -er et en -ir', 8], ['irreguliers', 'Le présent : les verbes irréguliers', 9]],
  '6e/passe': [['imparfait', 'L’imparfait', 7], ['passe-simple', 'Le passé simple', 9]],
  '6e/futur': [['futur-simple', 'Le futur simple', 7], ['imperatif', 'L’impératif présent', 7], ['conditionnel', 'Le conditionnel présent', 7]],
  '6e/composes': [['passe-compose', 'Le passé composé', 8], ['plus-que-parfait', 'Le plus-que-parfait', 7]],
  '6e/accords-gn': [['accorder', 'Accorder le nom et l’adjectif', 9]],
  '6e/accord-verbe': [['accorder', 'Accorder le verbe avec son sujet', 8]],
  '6e/homophones': [['a-accent', '« a » ou « à » ?', 8], ['et-son', '« et » ou « est », « son » ou « sont » ?', 7], ['ces-ses', '« ces », « ses », « c’est » ou « s’est » ?', 8]],
  '6e/mots': [['prefixes', 'Préfixe, radical, suffixe', 8], ['sens', 'Synonymes, contraires et registres', 7]],
  '6e/raconter': [['recit', 'Écrire un récit, étape par étape', 9], ['dialogue', 'Écrire un dialogue', 7]],
};
