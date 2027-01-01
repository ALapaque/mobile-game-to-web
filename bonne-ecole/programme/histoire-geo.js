import { classe } from './format.js';
const C4 = { source: 'https://eduscol.education.gouv.fr/5730/ressources-d-accompagnement-du-programme-d-histoire-geographie-au-cycle-4', texte: 'BO n° 31 du 30 juillet 2020' }, GT = 'https://eduscol.education.gouv.fr/5799/programmes-et-ressources-en-histoire-geographie-voie-gt';
export default {
  '6e': classe({ source: 'https://www.education.gouv.fr/les-programmes-du-college-470408', texte: 'BO n° 31 du 30 juillet 2020', revoir: 2027, note: 'Le programme du BO n° 22 du 28 mai 2026 arrive en 6ème à la rentrée 2027.' }, {
    'Histoire : la longue histoire de l’humanité': ['debuts | Les débuts de l’humanité | premiers humains, migrations', 'neolithique | La révolution néolithique | agriculture, villages', 'ecritures | Premiers États, premières écritures | Mésopotamie, Égypte'],
    'Histoire : récits fondateurs de la Méditerranée antique': ['grece | Le monde des cités grecques | Athènes, Homère, citoyenneté', 'rome | Rome, du mythe à l’histoire | Romulus, République', 'judaisme | La naissance du monothéisme juif | Bible, Jérusalem'],
    'Histoire : l’Empire romain': ['empire | Conquêtes et paix romaine | Auguste, romanisation', 'chretiens | Des chrétiens dans l’Empire | Jésus, Constantin', 'han | Rome et la Chine des Han | routes de la soie'],
    'Géographie : habiter': ['metropole | Habiter une métropole | quartiers, ville de demain', 'faible-densite | Habiter un espace de faible densité | agriculture, contraintes', 'littoraux | Habiter les littoraux | ports, tourisme', 'monde | Le monde habité | répartition, foyers de population'],
  }),
  '5e': classe(C4, {
    'Histoire : chrétientés et islam': ['byzance | Byzance et l’Europe carolingienne | empereurs, religion', 'islam | De la naissance de l’islam à la prise de Bagdad | pouvoirs, sociétés, cultures'],
    'Histoire : l’Occident féodal': ['seigneurs | L’ordre seigneurial | campagnes, seigneurs, Église', 'villes | Une nouvelle société urbaine | marchands, métiers', 'capetiens | L’affirmation de l’État monarchique | Capétiens, Valois'],
    'Histoire : l’Europe s’ouvre au monde': ['charles-quint | Charles Quint et Soliman | grandes découvertes, empires', 'humanisme | Humanisme, réformes et conflits religieux | Renaissance, protestantisme', 'roi-absolu | Du prince au roi absolu | François Ier, Henri IV, Louis XIV'],
    'Géographie : population et développement': ['demographie | La croissance démographique | effets, réponses', 'richesse | Richesse et pauvreté dans le monde | IDH, inégalités'],
    'Géographie : ressources et risques': ['energie-eau | L’énergie et l’eau | ménager, partager', 'alimentation | Nourrir l’humanité | agricultures, sécurité alimentaire', 'changement | Le changement global | climat, effets régionaux', 'risques | Prévenir les risques | aléa, enjeu, vulnérabilité'],
  }),
  '4e': classe(C4, {
    'Histoire : le XVIIIe siècle': ['traites | Négoces, traites et esclavage | commerce atlantique', 'lumieres | L’Europe des Lumières | idées, absolutisme contesté', 'revolution | La Révolution française et l’Empire | 1789, République, Napoléon'],
    'Histoire : l’Europe et le monde au XIXe siècle': ['industrie | La révolution industrielle | usines, ville, société', 'colonies | Conquêtes et sociétés coloniales | empires, abolition'],
    'Histoire : la France du XIXe siècle': ['voter | Voter de 1815 à 1870 | suffrage, régimes', 'republique | La Troisième République | école, laïcité, Dreyfus', 'femmes | Conditions féminines | travail, droits'],
    'Géographie : villes et mobilités': ['urbanisation | Les paysages de l’urbanisation | centres et périphéries', 'villes-mondialisation | Villes et mondialisation | métropoles, villes en retrait', 'migrants | Un monde de migrants | flux, causes', 'tourisme | Le tourisme et ses espaces | flux, effets'],
    'Géographie : la mondialisation': ['oceans | Mers et océans | routes, ressources', 'etats-unis | Les États-Unis | territoire et mondialisation', 'afrique | Un grand ensemble africain | dynamiques'],
  }),
  '3e': classe(C4, {
    'Histoire : l’Europe des guerres totales': ['grande-guerre | Civils et militaires dans la Grande Guerre | tranchées, génocide arménien, 1917', 'totalitarismes | Démocraties et totalitarismes | URSS, Allemagne nazie, Front populaire', 'seconde-guerre | La Seconde Guerre mondiale | guerre d’anéantissement, génocides', 'vichy | La France défaite et occupée | Vichy, collaboration, Résistance'],
    'Histoire : le monde depuis 1945': ['decolonisation | Indépendances et nouveaux États | Inde, Algérie', 'guerre-froide | La guerre froide | blocs, Berlin, Cuba', 'europe | Le projet européen | traités, élargissement', 'apres-1989 | Le monde après 1989 | conflits, enjeux'],
    'Histoire : la République repensée': ['refonder | Refonder la République, 1944-1947 | droit de vote, Sécurité sociale', 'cinquieme | La Ve République | de Gaulle, alternance, cohabitation', 'societe | Femmes et hommes, 1950-1980 | société, droits'],
    'Géographie : la France': ['aires-urbaines | Les aires urbaines | étalement, métropoles', 'productifs | Les espaces productifs | industrie, agriculture, services', 'faible-densite | Les espaces de faible densité | atouts, usages', 'amenager | Aménager le territoire | inégalités, acteurs', 'ultramarins | Les territoires ultramarins | atouts, contraintes'],
    'Géographie : l’Europe et le monde': ['union | L’Union européenne | territoire, régions', 'puissance | La France et l’Europe dans le monde | influence'],
  }),
  '2de': classe({ source: GT, texte: 'BO spécial n° 1 du 22 janvier 2019' }, {
    'Histoire : Antiquité et Moyen Âge': ['mediterranee-antique | La Méditerranée antique | Athènes, Rome', 'mediterranee-medievale | La Méditerranée médiévale | trois civilisations, croisades, échanges'],
    'Histoire : XVe et XVIe siècles': ['atlantique | L’ouverture atlantique | 1492, échanges, esclavage', 'renaissance | Renaissance, humanisme et réformes | arts, religion'],
    'Histoire : l’État moderne': ['royaume | L’État dans le royaume de France | absolutisme, Colbert', 'britannique | Le modèle britannique | Habeas corpus, Washington'],
    'Histoire : XVIIe et XVIIIe siècles': ['lumieres | Les Lumières et les sciences | Newton, Encyclopédie', 'ordres | La société d’ordres | tensions, mutations'],
    'Géographie : environnement et développement': ['risques | Les sociétés face aux risques | aléa, vulnérabilité, résilience', 'ressources | Des ressources sous pression | eau, énergie', 'milieux | Les milieux français | valoriser, protéger', 'demographie | Trajectoires démographiques | transition, vieillissement', 'inegalites | Développement et inégalités | indicateurs, France'],
    'Géographie : mobilités et Afrique australe': ['migrations | Les migrations internationales | flux, acteurs', 'tourisme | Les mobilités touristiques | flux, aménagements', 'transports | Mobilités et transports en France | réseaux', 'afrique-australe | L’Afrique australe | milieux, développement, mobilités'],
  }),
  '1re': classe({ source: GT, texte: 'BO spécial n° 1 du 22 janvier 2019', note: 'Voie générale.' }, {
    'Histoire : l’Europe face aux révolutions': ['revolution | La Révolution et l’Empire | nation, souveraineté', 'restauration | Restauration et révolutions, 1814-1848 | Vienne, printemps des peuples'],
    'Histoire : la France et les nationalités': ['second-empire | IIe République et Second Empire | suffrage universel, Napoléon III', 'industrialisation | L’industrialisation de la France | transformations sociales', 'unites | De nouveaux États par la guerre | Italie, Allemagne'],
    'Histoire : la Troisième République': ['projet | Le projet républicain | libertés, école, Dreyfus', 'societe | La société jusqu’en 1914 | ouvriers, femmes, paysans', 'colonies | Métropole et colonies | expansion, sociétés coloniales'],
    'Histoire : la Première Guerre mondiale': ['embrasement | Un embrasement mondial | étapes, fronts', 'civils | Les sociétés en guerre | arrière, génocide arménien', 'sortir | Sortir de la guerre | traités, SDN'],
    'Géographie': ['metropoles | Le poids des métropoles | mondialisation, hiérarchie', 'metropoles-inegales | Des métropoles inégales | recompositions, France', 'production | Les espaces de production | diversité, flux', 'productifs-france | Les systèmes productifs français | valorisation, intégration', 'ruraux | Les espaces ruraux | fragmentation, conflits d’usages', 'chine | La Chine | développement, environnement, urbanisation'],
  }),
  tle: classe({ source: GT, texte: 'BO spécial n° 8 du 25 juillet 2019', note: 'Voie générale.' }, {
    'Histoire : 1929-1945': ['crise-1929 | L’impact de la crise de 1929 | déséquilibres, New Deal, Front populaire', 'totalitaires | Les régimes totalitaires | URSS, Italie, Allemagne', 'seconde-guerre | La Seconde Guerre mondiale | phases, Shoah, France'],
    'Histoire : un monde bipolaire': ['ordre-mondial | Un nouvel ordre mondial | 1945, ONU, plan Marshall', 'tiers-monde | Bipolarisation et tiers-monde | blocs, décolonisation', 'france-monde | La France, une nouvelle place | IVe, Algérie, Ve République'],
    'Histoire : les années 1970 et 1980': ['equilibres | La modification des grands équilibres | chocs pétroliers, Iran, chute du bloc', 'tournant | La France de 1974 à 1988 | société, alternance, culture'],
    'Histoire : depuis les années 1990': ['puissances | Nouveaux rapports de puissance | terrorisme, multilatéralisme', 'europe | La construction européenne | élargissement, remises en question', 'republique | La République française | parité, laïcité, décentralisation'],
    'Géographie': ['oceans | Mers et océans | routes, puissance, ressources', 'mondialisation | Dynamiques de la mondialisation | intégrations, tensions', 'union | L’Union européenne | cohésion, concurrence', 'france | La France et ses régions | intégration, rayonnement'],
  }),
};
export const LECONS = {
  '6e/debuts': [['premiers-humains', 'Les premiers humains', 10]],
  '6e/neolithique': [['agriculteurs', 'Quand les humains deviennent paysans', 10]],
  '6e/ecritures': [['naissance-ecriture', 'Des cités, des rois et l’écriture', 10]],
  '6e/grece': [['un-monde-de-cites', 'Un monde de cités', 10], ['citoyen-a-athenes', 'Être citoyen à Athènes', 11]],
  '6e/rome': [['mythe-et-fouilles', 'Romulus : légende ou histoire ?', 10], ['republique', 'La République romaine', 9]],
  '6e/judaisme': [['un-seul-dieu', 'Le peuple d’un seul Dieu', 10]],
  '6e/empire': [['auguste-et-la-paix', 'D’Auguste à la paix romaine', 10], ['devenir-romain', 'Devenir romain', 9]],
  '6e/chretiens': [['de-jesus-a-constantin', 'Des chrétiens dans l’Empire', 10]],
  '6e/han': [['routes-de-la-soie', 'Rome et la Chine des Han', 9]],
  '6e/metropole': [['vivre-en-metropole', 'Vivre dans une métropole', 10], ['ville-de-demain', 'La ville de demain', 8]],
  '6e/faible-densite': [['peu-nombreux', 'Habiter là où l’on est peu nombreux', 10]],
  '6e/littoraux': [['ports-et-plages', 'Habiter les littoraux', 10]],
  '6e/monde': [['ou-vivent-les-humains', 'Où vivent les humains ?', 9]],
  '4e/revolution': [['1789', '1789, l’année où tout bascule', 10]],
};
