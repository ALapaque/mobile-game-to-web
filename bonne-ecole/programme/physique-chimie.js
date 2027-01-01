import { classe } from './format.js';
const C4 = { source: 'https://eduscol.education.gouv.fr/5739/ressources-d-accompagnement-du-programme-de-physique-chimie-au-cycle-4', texte: 'BO n° 31 du 30 juillet 2020', note: 'Le texte officiel est le même pour les trois années : la répartition par classe suit les documents du ministère pour les familles.' }, GT = 'https://www.education.gouv.fr/les-nouveaux-programmes-du-lycee-general-et-technologique-la-rentree-2019-9812';
export default {
  '6e': classe({ source: 'https://eduscol.education.gouv.fr/4356/enseigner-au-cycle-3', texte: 'Programme de sciences et technologie de 2023', revoir: 2027, note: 'Partie physique-chimie du cours de sciences. Le programme du BO n° 24 du 11 juin 2026 arrive en 6ème à la rentrée 2027.' }, {
    'Matière': ['proprietes | Les propriétés de la matière | conduction, aimant, changements d’état', 'masse-volume | Masse et volume | mesurer, convertir', 'melanges | Les mélanges | dissoudre, séparer, transformer'],
    'Mouvement et énergie': ['mouvements | Décrire un mouvement | trajectoire, vitesse, point de vue', 'energie | Formes et conversions d’énergie | chaîne d’énergie, ressources'],
    'Lumière, électricité, information': ['saisons | Le jour, la nuit, les saisons | Terre, Soleil, inclinaison', 'circuit | Le circuit électrique | boucle simple, schéma, sécurité', 'information | Transmettre une information | signaux lumineux, sonores, électriques'],
  }),
  '5e': classe(C4, {
    'Organisation et transformations de la matière': ['etats | Les états de la matière | molécules, changements d’état, conservation de la masse', 'melanges | Corps purs et mélanges | dissolution, solubilité, miscibilité', 'masse-volumique | La masse volumique | calculer, identifier, flotter', 'acides | Acides et bases | pH, dangers'],
    'Mouvements et interactions': ['mouvement | Décrire un mouvement | trajectoire, relativité', 'vitesse | La vitesse | v = d / t, conversions', 'interactions | Les interactions | contact, à distance'],
    'L’énergie': ['formes | Formes et sources d’énergie | transferts, conversions', 'circuits | Les circuits électriques | série, dérivation, sécurité'],
    'Des signaux': ['lumiere | La lumière | sources, rayon, ombres'],
  }),
  '4e': classe(C4, {
    'Organisation et transformations de la matière': ['atomes | Atomes et molécules | modèles, formules', 'air | La composition de l’air | dioxygène, tests', 'combustions | Combustions et réactions chimiques | réactifs, produits, équation'],
    'Mouvements et interactions': ['vitesse | Vitesse, distance, durée | calculer, convertir, graphique', 'forces | Modéliser une force | vecteur, interaction', 'poids | Poids et masse | P = m × g'],
    'L’énergie': ['bilan | Le bilan énergétique | conservation, conversions', 'intensite | L’intensité électrique | ampèremètre, loi des nœuds', 'tension | La tension électrique | voltmètre, loi des mailles'],
    'Des signaux': ['son | Le son | propagation, vitesse, fréquence'],
  }),
  '3e': classe(C4, {
    'Organisation et transformations de la matière': ['atome | La structure de l’atome | noyau, électrons, tableau périodique', 'ions | Les ions et le pH | H⁺, HO⁻, tests', 'acide-metal | Acides, bases et métaux | dihydrogène, équation', 'univers | L’Univers | distances, année-lumière, formation'],
    'Mouvements et interactions': ['gravitation | La gravitation | attraction, loi fournie', 'equilibre | Forces et équilibre | représenter, comparer'],
    'L’énergie': ['mecanique | L’énergie mécanique | cinétique, potentielle, sécurité routière', 'ohm | La loi d’Ohm | U = R × I, résistance', 'puissance | Puissance et énergie électriques | P = U × I, E = P × t'],
    'Des signaux': ['signaux | Signaux et information | fréquence, ultrasons, transmission'],
  }),
  '2de': classe({ source: GT, texte: 'BO spécial n° 1 du 22 janvier 2019' }, {
    'Constitution et transformations de la matière': ['corps-purs | Corps purs et mélanges | identification, composition', 'solutions | Les solutions aqueuses | concentration en masse, dissolution, dilution, étalonnage', 'atome | Du noyau au cortège électronique | isotopes, configuration, ions stables', 'molecules | Molécules et mole | modèle de Lewis, quantité de matière', 'transformations-physiques | Transformations physiques | changements d’état, énergie', 'transformations-chimiques | Transformations chimiques | équation, réactif limitant, synthèse', 'nucleaire | Transformations nucléaires | fission, fusion, écriture'],
    'Mouvement et interactions': ['mouvement | Décrire un mouvement | référentiel, vecteur vitesse', 'forces | Modéliser une action | force, actions réciproques, poids', 'inertie | Le principe d’inertie | chute libre, contraposée'],
    'Ondes et signaux': ['son | Émission et perception d’un son | période, fréquence, niveau sonore', 'spectres | Lumière et spectres | raies, longueur d’onde', 'refraction | Réflexion et réfraction | Snell-Descartes, dispersion', 'lentilles | Lentilles et œil | image, grandissement', 'circuits | Circuits et capteurs | nœuds, mailles, loi d’Ohm'],
  }),
  '1re': classe({ source: GT, texte: 'BO spécial n° 1 du 22 janvier 2019', note: 'Enseignement de spécialité.' }, {
    'Constitution et transformations de la matière': ['composition | Composition d’un système | masse molaire, concentration, Beer-Lambert', 'oxydoreduction | L’oxydoréduction | couples, demi-équations', 'avancement | L’avancement | tableau, réactif limitant', 'titrage | Le titrage colorimétrique | équivalence', 'structure | De Lewis à la polarité | géométrie, électronégativité', 'cohesion | Cohésion et solubilité | liaisons, extraction, savons', 'organique | Molécules organiques | groupes, nomenclature, infrarouge', 'syntheses | Synthèses et combustions | rendement, énergie de réaction'],
    'Mouvement et interactions': ['champs | Interactions et champs | Coulomb, gravitation', 'fluides | Les fluides au repos | pression, Mariotte, statique', 'mouvement | Forces et variation de vitesse | rôle de la masse'],
    'L’énergie': ['electrique | Énergie et circuits | source réelle, effet Joule, rendement', 'mecanique | Énergie mécanique | travail, énergie cinétique, conservation'],
    'Ondes et signaux': ['ondes | Les ondes mécaniques | célérité, longueur d’onde', 'images | Images et couleurs | relation de conjugaison, synthèses', 'photon | Lumière : onde et photon | énergie, niveaux d’atomes'],
  }),
  tle: classe({ source: GT, texte: 'BO spécial n° 8 du 25 juillet 2019', note: 'Enseignement de spécialité.' }, {
    'Constitution et transformations de la matière': ['acide-base | Transformations acide-base | couples, pH', 'analyses | Analyser un système | Beer-Lambert, Kohlrausch, spectres', 'titrages | Les titrages | pH-métrie, conductimétrie', 'cinetique | La cinétique chimique | vitesse, catalyse, mécanismes', 'radioactivite | La radioactivité | décroissance, demi-vie, datation', 'equilibre | L’équilibre chimique | quotient, constante, piles', 'force-acides | La force des acides | KA, prédominance, tampon', 'electrolyse | Forcer une évolution | électrolyse, stockage', 'synthese | Stratégies de synthèse | rendement, protection, étapes'],
    'Mouvement et interactions': ['cinematique | Décrire un mouvement | vitesse, accélération, Frenet', 'newton | La deuxième loi de Newton | référentiel galiléen', 'champ-uniforme | Mouvement dans un champ uniforme | pesanteur, condensateur', 'satellites | Satellites et planètes | lois de Kepler', 'fluides | Écoulement d’un fluide | Archimède, Bernoulli'],
    'L’énergie': ['gaz-parfait | Le gaz parfait | équation d’état', 'thermodynamique | Bilans d’énergie | premier principe, transferts thermiques, effet de serre'],
    'Ondes et signaux': ['ondes | Son, diffraction, interférences | atténuation, Young', 'doppler | L’effet Doppler | décalage, vitesse', 'lunette | La lunette astronomique | grossissement', 'photoelectrique | L’effet photoélectrique | photon, cellule', 'rc | Le circuit RC | condensateur, temps caractéristique'],
  }),
};
export const LECONS = {
  '6e/proprietes': [['trier-materiaux', 'Trier les matériaux', 9], ['changements-etat', 'Fondre, geler, bouillir', 9]],
  '6e/masse-volume': [['mesurer', 'Mesurer une masse et un volume', 10], ['proportionnel', 'Lourd ou léger ? Comparer à volume égal', 9]],
  '6e/melanges': [['dissoudre-separer', 'Dissoudre et séparer', 10], ['transformation-chimique', 'Quand le mélange devient autre chose', 9]],
  '6e/mouvements': [['trajectoire', 'Immobile ou en mouvement ?', 9], ['vitesse', 'Calculer une vitesse', 10]],
  '6e/energie': [['formes-chaine', 'L’énergie change de forme', 9], ['ressources', 'D’où vient notre énergie ?', 8]],
  '6e/saisons': [['jour-nuit-saisons', 'Le jour, la nuit et les saisons', 10]],
  '6e/circuit': [['boucle', 'Une boucle, une pile, une lampe', 10]],
  '6e/information': [['signaux', 'Des signaux pour informer', 8]],
  '5e/etats': [['particules', 'Les états de la matière, vus de très près', 9], ['changements', 'Changer d’état sans changer de masse', 10]],
  '5e/melanges': [['corps-purs', 'Corps pur ou mélange ?', 9], ['solubilite', 'Jusqu’où peut-on dissoudre ?', 10]],
  '5e/masse-volumique': [['calculer', 'Calculer une masse volumique', 10], ['identifier', 'Identifier une matière et prévoir si elle flotte', 9]],
  '5e/acides': [['ph', 'Acide, neutre ou basique ?', 9]],
  '5e/mouvement': [['relativite', 'Tout dépend de l’observateur', 9]],
  '5e/vitesse': [['calculer', 'La relation v = d / t', 10], ['convertir', 'Passer des m/s aux km/h', 9]],
  '5e/interactions': [['contact-distance', 'Qui agit sur quoi ?', 8]],
  '5e/formes': [['transferts-conversions', 'Transférer ou convertir l’énergie', 9]],
  '5e/circuits': [['serie', 'Le circuit en série', 9], ['derivation-securite', 'La dérivation et la sécurité à la maison', 10]],
  '5e/lumiere': [['rayons', 'D’où vient la lumière ?', 9], ['ombres', 'Ombres, phases de la Lune et éclipses', 10]],
  '4e/poids': [['p-egal-mg', 'Poids et masse, ce n’est pas pareil', 10]],
};
