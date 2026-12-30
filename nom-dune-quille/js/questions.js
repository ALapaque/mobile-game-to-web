// Les questions. Une par ligne : genre question | neuf réponses | le piège
// Genre : « = » la liste est complète, « # » un classement, « ~ » nos neuf réponses parmi d'autres.
// Après un ajout : node nom-dune-quille/tools/verifier.mjs
const BRUT = {
  geo: ['Géographie', '#1f7fd1', `
= Les pays qui ont une frontière avec l’Allemagne | Danemark, Pologne, Tchéquie, Autriche, Suisse, France, Luxembourg, Belgique, Pays-Bas | Italie
= Les pays d’Amérique du Sud où l’on parle espagnol | Argentine, Bolivie, Chili, Colombie, Équateur, Paraguay, Pérou, Uruguay, Venezuela | Brésil
= Les pays membres de l’ONU dont le nom commence par un L | Laos, Lesotho, Lettonie, Liban, Liberia, Libye, Liechtenstein, Lituanie, Luxembourg | Laponie
~ Des pays membres de l’ONU dont le nom commence par un E | Égypte, Émirats arabes unis, Équateur, Érythrée, Espagne, Estonie, Eswatini, États-Unis, Éthiopie | Écosse
= Les pays au bord de la mer Baltique | Suède, Finlande, Russie, Estonie, Lettonie, Lituanie, Pologne, Allemagne, Danemark | Norvège
= Les pays qui ont une frontière avec la République démocratique du Congo | Angola, Burundi, Centrafrique, Congo, Rwanda, Soudan du Sud, Tanzanie, Ouganda, Zambie | Cameroun
# Les 9 plus grands pays du monde par leur superficie | Russie, Canada, Chine, États-Unis, Brésil, Australie, Inde, Argentine, Kazakhstan | Algérie
# Les 9 villes les plus peuplées de France | Paris, Marseille, Lyon, Toulouse, Nice, Nantes, Montpellier, Strasbourg, Bordeaux | Lille
~ Des villes au bord de la Loire | Nevers, Orléans, Blois, Tours, Saumur, Nantes, Saint-Nazaire, Amboise, Roanne | Angers
~ Des monuments de Paris | Tour Eiffel, Arc de Triomphe, Notre-Dame, Sacré-Cœur, Louvre, Panthéon, Invalides, Opéra Garnier, Obélisque | Château de Versailles
~ Des îles de la Méditerranée | Corse, Sardaigne, Sicile, Crète, Chypre, Malte, Majorque, Ibiza, Rhodes | Madère
~ Des îles françaises de l’Atlantique et de la Manche | Ré, Oléron, Noirmoutier, Yeu, Belle-Île, Groix, Ouessant, Bréhat, Sein | Jersey
~ De grands fleuves du monde | Nil, Amazone, Mississippi, Yangtsé, Congo, Danube, Gange, Volga, Rhin | Marne
~ Des villes d’Italie | Rome, Milan, Naples, Turin, Venise, Florence, Palerme, Bologne, Vérone | Lugano
~ Des villes d’Espagne | Madrid, Barcelone, Séville, Valence, Grenade, Bilbao, Malaga, Tolède, Saragosse | Porto
~ Des pays d’Europe sans accès à la mer | Suisse, Autriche, Luxembourg, Hongrie, Tchéquie, Slovaquie, Serbie, Andorre, Liechtenstein | Slovénie
~ Des déserts | Sahara, Gobi, Atacama, Kalahari, Namib, Sonora, Thar, Mojave, Néguev | Pampa
~ Des stations de ski françaises | Courchevel, Tignes, Val-d’Isère, Les Arcs, Avoriaz, Chamonix, L’Alpe d’Huez, Val Thorens, Megève | Verbier
~ Des pays où le français est langue officielle | Belgique, Suisse, Canada, Luxembourg, Sénégal, Côte d’Ivoire, Haïti, Madagascar, Monaco | Maroc
~ Des capitales d’Europe | Londres, Madrid, Berlin, Rome, Lisbonne, Bruxelles, Vienne, Athènes, Varsovie | Zurich
~ Des villes des États-Unis | New York, Los Angeles, Chicago, Miami, San Francisco, Las Vegas, Boston, Seattle, Dallas | Toronto
~ Des mers et des océans | Atlantique, Pacifique, Méditerranée, Océan Indien, Mer Noire, Mer du Nord, Mer Rouge, Baltique, Arctique | Lac Léman
~ Des pays d’Asie | Chine, Japon, Inde, Thaïlande, Vietnam, Indonésie, Corée du Sud, Népal, Cambodge | Madagascar`],
  histoire: ['Histoire', '#9a4a1c', `
= Les neuf Muses de la mythologie grecque | Calliope, Clio, Érato, Euterpe, Melpomène, Polymnie, Terpsichore, Thalie, Uranie | Aphrodite
~ Des prénoms de rois de France | Louis, Charles, Philippe, Henri, François, Robert, Jean, Hugues, Dagobert | Édouard
~ Des personnages de la Révolution française | Robespierre, Danton, Marat, Louis XVI, Marie-Antoinette, Saint-Just, Mirabeau, Camille Desmoulins, La Fayette | Richelieu
~ Des dieux et déesses grecs | Zeus, Poséidon, Hadès, Athéna, Apollon, Artémis, Arès, Aphrodite, Hermès | Jupiter
~ Des dieux et déesses romains | Jupiter, Junon, Neptune, Mars, Vénus, Mercure, Minerve, Vulcain, Bacchus | Zeus
~ Des dieux et déesses égyptiens | Râ, Osiris, Isis, Horus, Anubis, Seth, Bastet, Thot, Hathor | Cléopâtre
~ Des batailles de Napoléon | Austerlitz, Iéna, Wagram, Eylau, Friedland, Marengo, Arcole, Waterloo, Leipzig | Marignan
~ Des femmes qui ont marqué l’histoire de France | Jeanne d’Arc, Marie Curie, Simone Veil, Olympe de Gouges, Aliénor d’Aquitaine, Catherine de Médicis, Louise Michel, Simone de Beauvoir, Marie-Antoinette | Marianne
~ Des explorateurs | Christophe Colomb, Magellan, Vasco de Gama, Marco Polo, Jacques Cartier, James Cook, Amundsen, Amerigo Vespucci, Hernán Cortés | Robinson Crusoé
~ Des inventions du dix-neuvième siècle | Téléphone, Photographie, Cinéma, Ampoule, Machine à coudre, Automobile, Dynamite, Braille, Métro | Montgolfière
~ L’équipement d’un chevalier | Épée, Bouclier, Heaume, Armure, Lance, Cotte de mailles, Cheval, Éperons, Gantelets | Mousquet
~ Ce qu’on trouve dans un château fort | Donjon, Pont-levis, Douves, Remparts, Meurtrières, Créneaux, Herse, Tours, Mâchicoulis | Galerie des Glaces
~ Des philosophes de l’Antiquité | Socrate, Platon, Aristote, Épicure, Diogène, Sénèque, Pythagore, Héraclite, Marc Aurèle | Descartes
~ Des villes célèbres pour leur cathédrale gothique | Reims, Chartres, Amiens, Paris, Strasbourg, Rouen, Metz, Beauvais, Bourges | Mont-Saint-Michel
~ Des personnages dessinés sur les billets en francs | Saint-Exupéry, Cézanne, Gustave Eiffel, Marie Curie, Debussy, Delacroix, Montesquieu, Pascal, Voltaire | De Gaulle
~ Ce qui évoque les hommes de la préhistoire | Silex, Feu, Mammouth, Grotte, Peintures rupestres, Sagaie, Os, Peau de bête, Hache | Dinosaure
~ Des métiers presque disparus | Allumeur de réverbères, Porteur d’eau, Poinçonneur, Crieur public, Rémouleur, Lavandière, Cocher, Sabotier, Télégraphiste | Facteur
~ Des peuples de l’Antiquité | Romains, Grecs, Égyptiens, Gaulois, Perses, Phéniciens, Carthaginois, Étrusques, Babyloniens | Vikings
~ Des personnes qui reposent au Panthéon | Victor Hugo, Émile Zola, Voltaire, Rousseau, Marie Curie, Jean Moulin, Simone Veil, Alexandre Dumas, Louis Braille | Napoléon
~ Des personnages célèbres assassinés | Jules César, Henri IV, Kennedy, Abraham Lincoln, Gandhi, Martin Luther King, Jean Jaurès, Marat, John Lennon | Louis XVI`],
  nature: ['Nature', '#2e8b3d', `
~ Des races de chiens | Labrador, Berger allemand, Caniche, Bouledogue, Teckel, Chihuahua, Dalmatien, Husky, Beagle | Siamois
~ Des animaux qui pondent des œufs sans être des oiseaux | Crocodile, Tortue, Grenouille, Ornithorynque, Saumon, Fourmi, Python, Escargot, Pieuvre | Chauve-souris
~ Des arbres de nos forêts | Chêne, Hêtre, Châtaignier, Bouleau, Frêne, Sapin, Pin, Érable, Charme | Bambou
~ Des plantes à fleurs | Rose, Tulipe, Marguerite, Tournesol, Coquelicot, Pivoine, Lilas, Violette, Muguet | Fougère
~ Des oiseaux qui ne volent pas, vivants ou disparus | Autruche, Émeu, Manchot, Kiwi, Nandou, Casoar, Dodo, Kakapo, Moa | Pingouin
~ Des animaux qui portent des cornes ou des bois | Taureau, Chèvre, Bélier, Cerf, Rhinocéros, Buffle, Gazelle, Renne, Chamois | Licorne
~ Des animaux qui vivent la nuit | Chouette, Hibou, Chauve-souris, Hérisson, Renard, Blaireau, Luciole, Loir, Fouine | Écureuil
~ Des insectes | Fourmi, Abeille, Mouche, Moustique, Papillon, Coccinelle, Libellule, Sauterelle, Scarabée | Araignée
~ Des mammifères marins | Dauphin, Baleine, Orque, Phoque, Otarie, Morse, Cachalot, Lamantin, Narval | Requin
~ Des animaux d’Australie | Kangourou, Koala, Wombat, Ornithorynque, Émeu, Dingo, Diable de Tasmanie, Échidné, Wallaby | Kiwi
~ Des animaux de la savane africaine | Lion, Éléphant, Girafe, Zèbre, Rhinocéros, Hyène, Guépard, Gnou, Autruche | Tigre
~ Des félins | Lion, Tigre, Léopard, Jaguar, Guépard, Puma, Lynx, Chat, Ocelot | Hyène
~ Des poissons de mer | Thon, Sardine, Cabillaud, Sole, Bar, Maquereau, Merlan, Dorade, Raie | Carpe
~ Des dinosaures | Tyrannosaure, Tricératops, Diplodocus, Vélociraptor, Stégosaure, Brachiosaure, Ankylosaure, Iguanodon, Spinosaure | Ptérodactyle
~ Des verbes pour le cri d’un animal | Miauler, Aboyer, Hennir, Meugler, Bêler, Rugir, Caqueter, Coasser, Barrir | Bâiller
~ Des noms de petits d’animaux | Chaton, Chiot, Poussin, Veau, Agneau, Poulain, Lionceau, Faon, Marcassin | Poney
~ Des champignons | Cèpe, Girolle, Morille, Truffe, Pied-de-mouton, Amanite, Trompette-de-la-mort, Pleurote, Champignon de Paris | Topinambour
~ Des reptiles | Serpent, Lézard, Crocodile, Tortue, Caméléon, Iguane, Gecko, Alligator, Varan | Salamandre
~ Des oiseaux de nos jardins | Moineau, Mésange, Merle, Rouge-gorge, Pie, Pigeon, Hirondelle, Pinson, Corbeau | Chauve-souris
~ Des rongeurs | Souris, Rat, Écureuil, Castor, Hamster, Cochon d’Inde, Marmotte, Porc-épic, Gerbille | Lapin
~ Le temps qu’il fait, bon ou mauvais | Pluie, Neige, Grêle, Orage, Brouillard, Vent, Tornade, Canicule, Verglas | Séisme`],
  cuisine: ['Cuisine', '#d1402b', `
~ Des fromages français | Camembert, Roquefort, Comté, Brie, Reblochon, Munster, Cantal, Saint-Nectaire, Pont-l’Évêque | Gouda
~ Sur la table d’une soirée raclette | Fromage, Pommes de terre, Jambon, Cornichons, Viande des Grisons, Petits oignons, Salade, Vin blanc, Saucisson | Crème fraîche
~ Des pâtisseries françaises | Éclair, Mille-feuille, Paris-brest, Religieuse, Tarte au citron, Saint-honoré, Baba au rhum, Opéra, Fraisier | Tiramisu
~ Des sortes de pâtes | Spaghettis, Tagliatelles, Penne, Macaronis, Fusilli, Farfalle, Coquillettes, Lasagnes, Raviolis | Riz
~ Des légumes verts | Haricots verts, Courgette, Épinards, Brocoli, Poireau, Petits pois, Concombre, Artichaut, Salade | Chou-fleur
~ Des petits fruits rouges ou noirs | Fraise, Framboise, Cerise, Groseille, Mûre, Myrtille, Cassis, Canneberge, Airelle | Tomate
~ Des épices | Poivre, Cannelle, Curcuma, Cumin, Paprika, Gingembre, Safran, Muscade, Clou de girofle | Basilic
~ Des herbes aromatiques | Basilic, Persil, Thym, Romarin, Ciboulette, Coriandre, Menthe, Estragon, Laurier | Cannelle
~ Ce qu’on met dans un couscous | Semoule, Carottes, Courgettes, Pois chiches, Navets, Merguez, Poulet, Agneau, Harissa | Riz
~ Ce qu’on met sur une crêpe sucrée | Sucre, Pâte à tartiner, Confiture, Citron, Caramel, Miel, Banane, Chantilly, Chocolat fondu | Jambon
~ Des ustensiles de cuisine | Fouet, Spatule, Louche, Passoire, Casserole, Poêle, Rouleau à pâtisserie, Économe, Râpe | Truelle
~ Des spécialités italiennes | Pizza, Lasagnes, Risotto, Carpaccio, Tiramisu, Osso buco, Minestrone, Gnocchis, Panna cotta | Paella
~ Des spécialités japonaises | Sushi, Ramen, Sashimi, Tempura, Soupe miso, Mochi, Gyoza, Udon, Yakitori | Nem
~ Des plats de nos régions | Choucroute, Cassoulet, Bouillabaisse, Quiche lorraine, Tartiflette, Ratatouille, Aligot, Bœuf bourguignon, Flammekueche | Moussaka
~ Des cépages, ces variétés de raisin | Merlot, Chardonnay, Pinot noir, Syrah, Riesling, Sauvignon, Gamay, Grenache, Chenin | Chablis
~ Des viennoiseries | Croissant, Pain au chocolat, Brioche, Chausson aux pommes, Pain aux raisins, Chouquette, Pain au lait, Croissant aux amandes, Kouign-amann | Éclair
~ Ce qu’on met dans un hamburger | Pain, Steak, Fromage, Salade, Tomate, Oignons, Cornichons, Ketchup, Bacon | Frites
~ Des façons de cuire un œuf | Au plat, À la coque, Dur, Poché, Brouillé, Mollet, En omelette, Cocotte, En meurette | En neige
~ Des façons de manger les pommes de terre | Frites, Purée, Gratin dauphinois, Chips, Au four, Sautées, Pommes noisettes, Rösti, À la vapeur | Patate douce
~ Des cocktails | Mojito, Piña colada, Margarita, Cosmopolitan, Daïquiri, Bloody Mary, Caïpirinha, Spritz, Tequila sunrise | Limoncello
~ Des fruits à coque | Noix, Noisette, Amande, Pistache, Noix de cajou, Noix de pécan, Châtaigne, Noix de macadamia, Noix du Brésil | Cacahuète`],
  sport: ['Sport', '#0e8f86', `
~ Des épreuves d’athlétisme | 100 mètres, Marathon, Saut en hauteur, Saut en longueur, Saut à la perche, Lancer du javelot, Lancer du poids, Course de haies, Relais | Haltérophilie
~ Des sports qui se jouent avec une raquette | Tennis, Badminton, Ping-pong, Squash, Padel, Pickleball, Racquetball, Beach tennis, Speedminton | Golf
~ Des sports de combat et des arts martiaux | Judo, Boxe, Karaté, Lutte, Escrime, Taekwondo, Sumo, Aïkido, MMA | Haka
~ Des sports d’hiver | Ski alpin, Ski de fond, Biathlon, Snowboard, Bobsleigh, Curling, Patinage artistique, Hockey sur glace, Luge | Triathlon
~ Des villes qui ont accueilli les Jeux olympiques d’été | Paris, Londres, Tokyo, Rio, Athènes, Pékin, Sydney, Atlanta, Barcelone | Madrid
~ Des sportifs français | Zinédine Zidane, Kylian Mbappé, Teddy Riner, Tony Parker, Yannick Noah, Alain Prost, Marie-José Pérec, Léon Marchand, Antoine Dupont | Eddy Merckx
~ Des clubs de football français | Paris, Marseille, Lyon, Lille, Monaco, Lens, Saint-Étienne, Nantes, Rennes | Stade toulousain
~ Ce qu’on voit sur un terrain de football | Ballon, But, Filet, Arbitre, Gardien, Poteau de corner, Rond central, Surface de réparation, Banc de touche | Mêlée
~ Ce qu’on trouve à la piscine | Bonnet de bain, Lunettes, Maillot, Plongeoir, Maître-nageur, Pédiluve, Chlore, Ligne d’eau, Vestiaires | Sable
~ Ce qui évoque le Tour de France | Maillot jaune, Maillot à pois, Maillot vert, Peloton, Échappée, Étape, Contre-la-montre, Sprint, Caravane | Grille de départ
~ Des mots du tennis | Ace, Set, Tie-break, Revers, Coup droit, Volée, Smash, Service, Lob | Strike
~ Des sports collectifs qui se jouent avec un ballon ou une balle | Football, Rugby, Handball, Basket, Volley, Water-polo, Baseball, Football américain, Hockey sur gazon | Hockey sur glace
~ Des sports qui se pratiquent sur l’eau ou dans l’eau | Voile, Surf, Aviron, Kayak, Plongée, Natation, Planche à voile, Ski nautique, Kitesurf | Parapente
~ Des mots du rugby | Essai, Mêlée, Touche, Plaquage, Pénalité, Drop, Transformation, Maul, Ruck | Corner
~ Des marques de sport | Nike, Adidas, Puma, Reebok, Asics, New Balance, Le Coq sportif, Lacoste, Under Armour | Levi’s
~ Des légendes du tennis | Roger Federer, Rafael Nadal, Novak Djokovic, Pete Sampras, Andre Agassi, Björn Borg, Serena Williams, Steffi Graf, Martina Navratilova | Tiger Woods
~ Des pilotes de Formule 1 | Lewis Hamilton, Max Verstappen, Ayrton Senna, Alain Prost, Michael Schumacher, Fernando Alonso, Sebastian Vettel, Charles Leclerc, Pierre Gasly | Sébastien Loeb
~ Des exercices de musculation | Pompes, Abdos, Squats, Gainage, Burpees, Corde à sauter, Tractions, Fentes, Développé couché | Sieste`],
  ecrans: ['Films et séries', '#6b3fc4', `
= Les neuf épisodes de la saga Star Wars | La Menace fantôme, L’Attaque des clones, La Revanche des Sith, Un nouvel espoir, L’Empire contre-attaque, Le Retour du Jedi, Le Réveil de la Force, Les Derniers Jedi, L’Ascension de Skywalker | Rogue One
= Les neuf membres de la Communauté de l’Anneau | Frodon, Sam, Merry, Pippin, Gandalf, Aragorn, Legolas, Gimli, Boromir | Gollum
~ Des princesses Disney | Blanche-Neige, Cendrillon, Aurore, Ariel, Belle, Jasmine, Mulan, Raiponce, Tiana | Fiona
~ Des films Pixar | Toy Story, Le Monde de Nemo, Cars, Ratatouille, Wall-E, Là-haut, Vice-versa, Coco, Monstres et Cie | Shrek
~ Des personnages de Harry Potter | Harry, Ron, Hermione, Dumbledore, Hagrid, Voldemort, Rogue, Drago, Dobby | Gandalf
~ Des super-héros Marvel | Spider-Man, Iron Man, Captain America, Hulk, Thor, Black Widow, Wolverine, Black Panther, Doctor Strange | Batman
~ Des personnages d’Astérix | Astérix, Obélix, Idéfix, Panoramix, Abraracourcix, Assurancetourix, Bonemine, Falbala, Cétautomatix | Milou
~ Des personnages de Tintin | Tintin, Milou, Capitaine Haddock, Professeur Tournesol, Dupond et Dupont, La Castafiore, Rastapopoulos, Nestor, Tchang | Spirou
~ Des films avec Louis de Funès | La Grande Vadrouille, Le Corniaud, Rabbi Jacob, Le Gendarme de Saint-Tropez, L’Aile ou la Cuisse, La Soupe aux choux, Fantômas, Hibernatus, La Folie des grandeurs | Le Dîner de cons
~ Des comédies françaises | Les Bronzés, Le Dîner de cons, Le père Noël est une ordure, Les Visiteurs, Intouchables, La Cité de la peur, Bienvenue chez les Ch’tis, Camping, Taxi | Mr. Bean
~ Des séries télévisées | Friends, Game of Thrones, Breaking Bad, Stranger Things, Lost, Dr House, La Casa de papel, Lupin, Les Simpson | Titanic
~ Des films avec Leonardo DiCaprio | Titanic, Inception, The Revenant, Django Unchained, Le Loup de Wall Street, Shutter Island, Gatsby le Magnifique, Les Infiltrés, Roméo + Juliette | Avatar
~ Des réalisateurs de cinéma | Steven Spielberg, Quentin Tarantino, Martin Scorsese, Alfred Hitchcock, Stanley Kubrick, François Truffaut, Luc Besson, Christopher Nolan, James Cameron | Brad Pitt
~ Des jeux vidéo célèbres | Mario, Zelda, Sonic, Pac-Man, Tetris, Minecraft, Fortnite, Pokémon, Les Sims | Monopoly
~ Des personnages du Roi lion | Simba, Mufasa, Scar, Nala, Timon, Pumbaa, Rafiki, Zazu, Sarabi | Baloo
~ Des méchants de Disney | Cruella, Maléfique, Ursula, Jafar, Scar, Capitaine Crochet, Gaston, Hadès, La Méchante Reine | Voldemort
~ Ce qu’on trouve sur un plateau de tournage | Caméra, Clap, Réalisateur, Acteurs, Micro, Projecteurs, Décors, Costumes, Maquilleuse | Popcorn
~ Des films du studio Ghibli | Mon voisin Totoro, Le Voyage de Chihiro, Princesse Mononoké, Le Château ambulant, Kiki la petite sorcière, Ponyo, Porco Rosso, Le vent se lève, Le Tombeau des lucioles | Your Name`],
  arts: ['Musique et arts', '#d6336c', `
~ Des instruments à cordes | Violon, Guitare, Harpe, Violoncelle, Contrebasse, Alto, Banjo, Ukulélé, Mandoline | Accordéon
~ Des instruments à vent | Flûte, Trompette, Saxophone, Clarinette, Trombone, Hautbois, Cor, Tuba, Harmonica | Xylophone
~ Des percussions | Tambour, Batterie, Djembé, Triangle, Cymbales, Xylophone, Maracas, Tambourin, Castagnettes | Cornemuse
~ Des peintres célèbres | Picasso, Van Gogh, Monet, Dalí, Renoir, Cézanne, Matisse, Gauguin, Léonard de Vinci | Mozart
~ Des compositeurs de musique classique | Mozart, Beethoven, Bach, Chopin, Vivaldi, Verdi, Debussy, Ravel, Tchaïkovski | Pavarotti
~ Des écrivains français | Victor Hugo, Émile Zola, Balzac, Flaubert, Proust, Albert Camus, Maupassant, Stendhal, Alexandre Dumas | Shakespeare
~ Des pièces de Molière | L’Avare, Tartuffe, Le Malade imaginaire, Dom Juan, Le Misanthrope, Le Bourgeois gentilhomme, Les Fourberies de Scapin, L’École des femmes, Les Précieuses ridicules | Cyrano de Bergerac
~ Des fables de La Fontaine | La Cigale et la Fourmi, Le Corbeau et le Renard, Le Lièvre et la Tortue, Le Loup et l’Agneau, Le Lion et le Rat, La Laitière et le Pot au lait, Le Chêne et le Roseau, La Grenouille et le Bœuf, La Poule aux œufs d’or | Le Petit Chaperon rouge
~ Des contes | Cendrillon, Blanche-Neige, Le Petit Chaperon rouge, Le Petit Poucet, Hansel et Gretel, La Belle au bois dormant, Le Chat botté, Barbe-Bleue, Peau d’Âne | Le Petit Prince
~ Des chanteuses françaises | Édith Piaf, Vanessa Paradis, Mylène Farmer, France Gall, Françoise Hardy, Barbara, Zazie, Patricia Kaas, Aya Nakamura | Céline Dion
~ Des groupes de rock et de pop | Les Beatles, Les Rolling Stones, Queen, U2, Pink Floyd, AC/DC, ABBA, Coldplay, Nirvana | Elton John
~ Des chansons de Johnny Hallyday | Allumer le feu, Que je t’aime, Marie, Gabrielle, Le Pénitencier, Quelque chose de Tennessee, Laura, L’Envie, Noir c’est noir | Ne me quitte pas
~ Des genres de musique | Rock, Rap, Jazz, Reggae, Techno, Blues, Country, Metal, Disco | Karaoké
~ Des danses | Valse, Tango, Salsa, Rock, Flamenco, Hip-hop, Cha-cha-cha, Samba, Madison | Slam
~ Des comptines et des chansons d’enfance | Au clair de la lune, Frère Jacques, Alouette, Une souris verte, Sur le pont d’Avignon, Ainsi font font font, Il était un petit navire, À la claire fontaine, Meunier tu dors | La Marseillaise
~ Des nuances de rouge | Bordeaux, Vermillon, Carmin, Écarlate, Rubis, Grenat, Cerise, Brique, Pourpre | Indigo
~ Des musées célèbres | Louvre, Orsay, Centre Pompidou, Prado, British Museum, MoMA, Guggenheim, Les Offices, L’Ermitage | Moulin-Rouge
~ Des personnages des Misérables | Jean Valjean, Cosette, Javert, Fantine, Gavroche, Marius, Thénardier, Éponine, Monseigneur Myriel | Quasimodo
~ Des romans de Jules Verne | Le Tour du monde en 80 jours, Vingt mille lieues sous les mers, Voyage au centre de la Terre, De la Terre à la Lune, Michel Strogoff, L’Île mystérieuse, Cinq semaines en ballon, Les Enfants du capitaine Grant, Un capitaine de quinze ans | L’Île au trésor`],
  mots: ['Jeux de mots', '#b8860b', `
~ Des expressions avec un animal | Un chat dans la gorge, Poser un lapin, Une poule mouillée, Une faim de loup, Avoir le cafard, Peigner la girafe, Prendre la mouche, Des larmes de crocodile, Sauter du coq à l’âne | Tomber dans les pommes
~ Des expressions avec un fruit ou un légume | Tomber dans les pommes, Raconter des salades, Avoir la pêche, Avoir le melon, La fin des haricots, Un cœur d’artichaut, Ramener sa fraise, Les carottes sont cuites, Couper la poire en deux | Vendre la mèche
~ Des expressions avec une couleur | Rire jaune, Voir rouge, Vert de jalousie, Une peur bleue, La vie en rose, Broyer du noir, Une nuit blanche, Avoir la main verte, Travailler au noir | Tomber des nues
~ Des mots familiers pour dire l’argent | Fric, Blé, Oseille, Thune, Pognon, Flouze, Pèze, Sous, Biftons | Bicoque
~ Des mots français venus de l’arabe | Algèbre, Café, Coton, Sucre, Zéro, Hasard, Alcool, Chiffre, Magasin | Thé
~ Des mots français venus de l’italien | Pizza, Piano, Balcon, Opéra, Carnaval, Soldat, Banque, Concert, Caprice | Yaourt
~ Des verbes pour dire manger | Dévorer, Grignoter, Bouffer, Avaler, Déguster, Engloutir, Se régaler, Picorer, Boulotter | Siroter
~ Des façons de dire bonjour dans une autre langue | Hello, Hola, Ciao, Guten Tag, Buongiorno, Salam, Konnichiwa, Olá, Namasté | Arigato
~ Des façons de dire merci dans une autre langue | Thank you, Gracias, Grazie, Danke, Obrigado, Arigato, Spassiba, Choukran, Xièxie | Por favor
~ Des mots qui finissent par les lettres E, A, U | Bateau, Château, Gâteau, Chapeau, Cadeau, Oiseau, Rideau, Couteau, Marteau | Vélo
~ Des mots qui contiennent un W | Wagon, Kiwi, Sandwich, Week-end, Western, Clown, Bowling, Tramway, Web | Vagabond
~ Des mots qui se lisent dans les deux sens | Kayak, Radar, Été, Ressasser, Elle, Rotor, Non, Solos, Anna | Banane
~ Des signes de ponctuation | Point, Virgule, Point-virgule, Deux-points, Point d’interrogation, Point d’exclamation, Points de suspension, Guillemets, Parenthèses | Accent aigu
~ Des prénoms qui sont aussi des plantes | Rose, Marguerite, Violette, Iris, Capucine, Églantine, Garance, Anémone, Angélique | Juliette
~ Des petits mots doux | Mon cœur, Mon chéri, Mon amour, Ma puce, Mon lapin, Mon trésor, Mon ange, Doudou, Bébé | Mon général
~ Des façons de dire au revoir | Salut, Ciao, Adieu, À bientôt, À demain, Bonne journée, À plus, Bye bye, À tout à l’heure | Enchanté
~ Des lettres grecques | Alpha, Bêta, Gamma, Delta, Epsilon, Oméga, Pi, Sigma, Lambda | Aleph
~ Des onomatopées | Boum, Plouf, Miaou, Toc toc, Atchoum, Dring, Cocorico, Splash, Vroum | Chuchoter
~ Des mots composés avec porte | Portefeuille, Porte-monnaie, Porte-clés, Portemanteau, Porte-bonheur, Porte-avions, Porte-bébé, Porte-parole, Porte-bagages | Portail
~ Des mots composés avec casse | Casse-noix, Casse-tête, Casse-croûte, Casse-pieds, Casse-cou, Casse-gueule, Casse-dalle, Casse-pipe, Casse-noisette | Casserole`],
  sciences: ['Sciences', '#3b56c9', `
= Les huit planètes du Système solaire, et leur étoile | Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune, Soleil | Pluton
= Les nombres premiers plus petits que 25 | 2, 3, 5, 7, 11, 13, 17, 19, 23 | 21
= Les résultats de la table de 9, de 1 fois 9 à 9 fois 9 | 9, 18, 27, 36, 45, 54, 63, 72, 81 | 64
~ Des éléments chimiques | Hydrogène, Oxygène, Carbone, Azote, Fer, Or, Argent, Cuivre, Hélium | Bronze
~ Des organes du corps humain | Cœur, Poumons, Foie, Estomac, Reins, Cerveau, Intestin, Pancréas, Rate | Fémur
~ Des os du corps humain | Fémur, Tibia, Péroné, Humérus, Radius, Cubitus, Omoplate, Clavicule, Crâne | Biceps
~ Des muscles | Biceps, Triceps, Quadriceps, Abdominaux, Pectoraux, Mollets, Fessiers, Deltoïdes, Trapèzes | Tendon d’Achille
~ De grands scientifiques | Einstein, Newton, Marie Curie, Pasteur, Galilée, Darwin, Archimède, Stephen Hawking, Nikola Tesla | Professeur Tournesol
~ Des unités de mesure | Mètre, Kilo, Seconde, Litre, Watt, Volt, Degré, Newton, Ampère | Thermomètre
~ Des figures géométriques plates | Carré, Rectangle, Triangle, Cercle, Losange, Trapèze, Hexagone, Parallélogramme, Pentagone | Cube
~ Des pierres précieuses et des pierres fines | Diamant, Rubis, Saphir, Émeraude, Topaze, Améthyste, Opale, Turquoise, Jade | Perle
~ Des sources d’énergie | Soleil, Vent, Nucléaire, Eau, Charbon, Pétrole, Gaz, Géothermie, Bois | Ampoule
~ Des pièces et accessoires d’un ordinateur | Souris, Clavier, Écran, Processeur, Disque dur, Carte mère, Mémoire vive, Webcam, Ventilateur | Internet
~ Des constellations | Grande Ourse, Petite Ourse, Orion, Cassiopée, Lion, Scorpion, Cygne, Pégase, Andromède | Étoile du Berger
~ Des spécialités de médecins | Cardiologue, Radiologue, Pédiatre, Dermatologue, Ophtalmologue, Gynécologue, Psychiatre, Neurologue, Chirurgien | Astrologue
~ Des maladies | Grippe, Varicelle, Rougeole, Angine, Otite, Bronchite, Gastro, Rhume, Asthme | Vaccin
~ Des astronautes et des cosmonautes | Neil Armstrong, Thomas Pesquet, Youri Gagarine, Buzz Aldrin, Claudie Haigneré, Valentina Terechkova, Jean-Loup Chrétien, Patrick Baudry, Sophie Adenot | Buzz l’Éclair
~ Des géants de l’informatique | Google, Apple, Microsoft, Amazon, Facebook, Samsung, IBM, Intel, Nvidia | Ikea
~ Ce qu’on trouve dans un laboratoire | Microscope, Éprouvette, Pipette, Blouse, Gants, Bécher, Lunettes, Balance, Bec Bunsen | Baguette magique`],
  maison: ['Vie de tous les jours', '#c2570c', `
~ Ce qu’on trouve dans un sac à main | Clés, Portefeuille, Téléphone, Mouchoirs, Rouge à lèvres, Stylo, Chewing-gums, Miroir, Lunettes de soleil | Valise
~ Ce qu’on trouve dans une salle de bains | Brosse à dents, Dentifrice, Savon, Serviette, Shampoing, Miroir, Lavabo, Peigne, Gant de toilette | Micro-ondes
~ Des pièces d’une maison | Cuisine, Salon, Chambre, Salle de bains, Grenier, Cave, Garage, Buanderie, Toilettes | Balcon
~ Des outils de bricolage | Marteau, Tournevis, Scie, Pince, Perceuse, Clé à molette, Niveau, Mètre, Ponceuse | Clou
~ Des vêtements d’hiver | Bonnet, Écharpe, Gants, Manteau, Pull, Bottes, Doudoune, Collants, Cagoule | Tongs
~ Des chaussures | Baskets, Bottes, Sandales, Tongs, Mocassins, Escarpins, Ballerines, Espadrilles, Chaussons | Chaussettes
~ Des chapeaux et tout ce qui se porte sur la tête pour se couvrir | Casquette, Béret, Bonnet, Haut-de-forme, Sombrero, Chapeau de paille, Képi, Casque, Canotier | Écharpe
~ Des jeux de société | Monopoly, Scrabble, Cluedo, Échecs, Dames, Uno, Trivial Pursuit, La Bonne Paye, Dixit | Pétanque
~ Des jeux de cartes | Belote, Poker, Tarot, Rami, Bataille, Bridge, Blackjack, Réussite, Président | Dominos
~ Des excuses pour un retard au travail | Réveil en panne, Embouteillages, Grève, Panne de voiture, Enfant malade, Clés perdues, Métro bloqué, Rendez-vous médical, Mauvaise nuit | Extraterrestres
~ Ce qu’on emporte à la plage | Serviette, Parasol, Crème solaire, Maillot, Seau, Pelle, Lunettes de soleil, Raquettes, Glacière | Sable
~ Ce qui évoque un mariage | Mariée, Alliances, Pièce montée, Témoins, Robe blanche, Bouquet, Maire, Discours, Photographe | Divorce
~ Ce qui évoque Noël | Sapin, Père Noël, Cadeaux, Guirlandes, Bûche, Dinde, Crèche, Boules, Rennes | Œufs en chocolat
~ Ce qu’on trouve à une fête d’anniversaire | Gâteau, Bougies, Cadeaux, Ballons, Invités, Chanson, Cotillons, Bonbons, Carte | Sapin
~ Ce qu’on trouve dans une voiture | Volant, Frein, Embrayage, Ceinture, Rétroviseur, Klaxon, GPS, Boîte à gants, Siège | Guidon
~ Des réseaux sociaux et des messageries | Facebook, Instagram, TikTok, Snapchat, X ou Twitter, LinkedIn, Pinterest, YouTube, WhatsApp | Wikipédia
~ Des commerces du quartier | Boulangerie, Boucherie, Pharmacie, Fleuriste, Coiffeur, Librairie, Fromagerie, Tabac, Poissonnerie | Mairie
~ Des marques de voitures | Renault, Peugeot, Citroën, Toyota, Ford, BMW, Audi, Fiat, Ferrari | Michelin
~ Des moyens de transport | Voiture, Train, Avion, Vélo, Bus, Métro, Bateau, Tramway, Trottinette | Parapluie
~ Ce qui pique | Cactus, Hérisson, Abeille, Ortie, Rose, Moustique, Aiguille, Moutarde, Oursin | Papillon
~ Ce qu’on perd tout le temps | Clés, Téléphone, Chaussettes, Lunettes, Télécommande, Parapluie, Stylo, Briquet, Patience | Frigo
~ Ce qui fait peur à beaucoup de monde | Araignées, Vide, Serpents, Noir, Avion, Clowns, Foule, Souris, Sang | Chatons`],
  petits: ['Avec les enfants', '#e07a00', `
~ Des couleurs | Rouge, Bleu, Vert, Jaune, Orange, Rose, Violet, Noir, Blanc | Transparent
~ Des animaux de la ferme | Vache, Cochon, Poule, Mouton, Cheval, Canard, Chèvre, Lapin, Âne | Loup
~ Des fruits | Pomme, Banane, Fraise, Orange, Poire, Raisin, Cerise, Kiwi, Ananas | Carotte
~ Ce qu’on trouve dans une trousse | Stylo, Crayon, Gomme, Règle, Ciseaux, Colle, Feutres, Taille-crayon, Surligneur | Cartable
~ Des parties du visage | Nez, Bouche, Yeux, Oreilles, Front, Menton, Joues, Sourcils, Lèvres | Cou
~ Des Pokémon | Pikachu, Salamèche, Bulbizarre, Carapuce, Évoli, Mewtwo, Dracaufeu, Ronflex, Miaouss | Mario
~ Ce qui vole dans le ciel | Oiseau, Avion, Papillon, Hélicoptère, Abeille, Fusée, Cerf-volant, Montgolfière, Chauve-souris | Autruche
~ Ce qui a des roues | Voiture, Vélo, Camion, Moto, Bus, Trottinette, Train, Tracteur, Rollers | Luge
~ Ce qui évoque les pirates | Bateau, Trésor, Perroquet, Crochet, Jambe de bois, Drapeau, Sabre, Carte, Bandeau | Baguette magique
~ Ce qui évoque les sorcières | Balai, Chaudron, Chapeau pointu, Chat noir, Potion, Crapaud, Verrue, Grimoire, Baguette | Auréole
~ Ce qu’on voit au cirque | Clown, Chapiteau, Acrobate, Jongleur, Trapéziste, Magicien, Équilibriste, Piste, Nez rouge | Toboggan
~ Des desserts | Glace, Gâteau, Yaourt, Crêpe, Mousse au chocolat, Tarte, Compote, Flan, Salade de fruits | Soupe
~ Des légumes | Carotte, Tomate, Haricot, Courgette, Petit pois, Chou-fleur, Radis, Poireau, Aubergine | Pastèque
~ Des jeux de la cour de récréation | Cache-cache, Chat, Billes, Corde à sauter, Marelle, Football, Élastique, Un deux trois soleil, Épervier | Jeu vidéo
~ Ce qu’on trouve au parc | Toboggan, Balançoire, Bac à sable, Tourniquet, Banc, Arbre, Fontaine, Canards, Poubelle | Requin
~ Ce qu’on voit en levant la tête vers le ciel | Soleil, Lune, Étoiles, Nuages, Arc-en-ciel, Oiseaux, Avion, Éclair, Cerf-volant | Vagues
~ Des animaux de la mer | Dauphin, Requin, Baleine, Pieuvre, Crabe, Méduse, Étoile de mer, Hippocampe, Tortue | Grenouille
~ Ce qui évoque Halloween | Citrouille, Fantôme, Sorcière, Bonbons, Vampire, Squelette, Araignée, Chauve-souris, Momie | Père Noël
~ Des parties du corps | Bras, Jambe, Main, Pied, Genou, Ventre, Dos, Épaule, Tête | Gant
~ Des animaux à rayures ou à taches | Zèbre, Tigre, Girafe, Léopard, Coccinelle, Dalmatien, Guépard, Abeille, Vache | Éléphant
~ Ce qu’on prend au petit déjeuner | Lait, Céréales, Tartines, Confiture, Chocolat chaud, Jus d’orange, Beurre, Croissant, Miel | Frites`],
};
/** THEMES : { clé: { nom, teinte, questions: [{ q, genre, r: [9 réponses], piege }] } } */
export const THEMES = Object.fromEntries(Object.entries(BRUT).map(([k, [nom, teinte, texte]]) => [k, { nom, teinte, questions: texte.trim().split('\n').map(l => { const [q, r, piege] = l.slice(2).split(' | '); return { q, genre: l[0], r: r.split(', '), piege }; }) }]));
export const TOTAL = Object.values(THEMES).reduce((s, t) => s + t.questions.length, 0);
