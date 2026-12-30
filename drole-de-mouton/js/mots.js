// Paires de mots, écrites pour ce jeu. Chaque paire doit rester assez proche pour qu'un indice convienne aux deux mots,
// sans que l'un englobe l'autre. Le côté donné aux moutons est tiré au sort.
const t = s => s.trim().split(/\s*[;\n]\s*/).filter(Boolean).map(p => p.split('/').map(m => m.trim()));
export const THEMES = {
  table: { nom: 'À table', paires: t(`Crêpe/Gaufre; Raclette/Fondue; Croissant/Brioche; Ketchup/Mayonnaise; Kiwi/Citron vert; Fraise/Framboise; Pastèque/Melon
Thé/Café; Cidre/Champagne; Frites/Chips; Sushi/Huître; Pizza/Quiche; Lasagnes/Gratin; Miel/Confiture; Moutarde/Wasabi; Œuf au plat/Omelette
Pop-corn/Cacahuètes; Barbe à papa/Guimauve; Glace/Yaourt; Baguette/Biscotte; Camembert/Roquefort; Saucisson/Jambon; Soupe/Purée; Poireau/Asperge
Ail/Oignon; Couscous/Paella; Tacos/Kebab; Hamburger/Croque-monsieur; Ananas/Noix de coco; Avocat/Artichaut; Cornichon/Olive; Chewing-gum/Sucette
Carotte/Betterave; Cerise/Raisin; Tiramisu/Mousse au chocolat; Bûche de Noël/Galette des rois; Limonade/Eau pétillante; Moules/Escargots
Crème brûlée/Flan; Nougat/Caramel; Piment/Poivre`) },
  betes: { nom: 'Bêtes', paires: t(`Lion/Tigre; Abeille/Guêpe; Dauphin/Requin; Crocodile/Serpent; Grenouille/Escargot; Pingouin/Phoque; Kangourou/Lapin
Hibou/Chauve-souris; Pigeon/Mouette; Girafe/Autruche; Zèbre/Cheval; Chameau/Lama; Éléphant/Hippopotame; Hérisson/Oursin; Koala/Paresseux
Panda/Ours polaire; Araignée/Scorpion; Moustique/Mouche; Fourmi/Coccinelle; Papillon/Libellule; Crabe/Homard; Méduse/Pieuvre; Perroquet/Paon
Coq/Canard; Vache/Chèvre; Cochon/Sanglier; Âne/Poney; Souris/Hamster; Écureuil/Castor; Taupe/Ver de terre; Cygne/Flamant rose; Tortue/Caméléon
Poisson rouge/Hippocampe; Dragon/Dinosaure; Licorne/Sirène; Gorille/Chimpanzé; Rhinocéros/Taureau; Aigle/Vautour; Puce/Pou`) },
  maison: { nom: 'Maison', paires: t(`Canapé/Lit; Douche/Baignoire; Fourchette/Cuillère; Couette/Sac de couchage; Miroir/Fenêtre; Lampe/Bougie; Aspirateur/Balai
Frigo/Placard; Micro-ondes/Grille-pain; Lave-linge/Lave-vaisselle; Clé/Cadenas; Escalier/Ascenseur; Tapis/Rideau; Réveil/Sonnette; Brosse à dents/Peigne
Savon/Shampoing; Serviette/Peignoir; Télécommande/Manette; Chaise/Tabouret; Marteau/Tournevis; Perceuse/Mixeur; Parapluie/Parasol; Valise/Sac à dos
Cheminée/Radiateur; Ventilateur/Climatiseur; Stylo/Pinceau; Ciseaux/Couteau; Colle/Scotch; Plante verte/Bouquet de fleurs; Poubelle/Panier à linge
Casserole/Poêle; Tasse/Verre; Cave/Grenier; Balcon/Jardin; Lunettes/Jumelles; Bague/Collier; Chaussettes/Gants; Écharpe/Cravate; Pantoufles/Tongs
Casquette/Bonnet; Pyjama/Survêtement; Fer à repasser/Sèche-cheveux; Ceinture/Bretelles`) },
  dehors: { nom: 'Dehors', paires: t(`Plage/Piscine; Mer/Lac; Montagne/Volcan; Forêt/Jungle; Désert/Banquise; Lune/Étoile; Soleil/Feu de camp; Neige/Grêle
Pluie/Brouillard; Orage/Feu d’artifice; Arc-en-ciel/Aurore boréale; Tente/Cabane; Château/Cathédrale; Pont/Tunnel; Métro/Bus; Train/Avion; Vélo/Trottinette
Moto/Scooter; Voilier/Canoë; Hélicoptère/Montgolfière; Camion/Tracteur; Taxi/Ambulance; Phare/Moulin; École/Bureau; Hôpital/Pharmacie
Boulangerie/Pâtisserie; Supermarché/Marché; Bibliothèque/Librairie; Cimetière/Église; Gare/Aéroport; Hôtel/Camping; Parking/Garage; Igloo/Tipi
Cactus/Rosier; Champignon/Truffe; Sapin/Palmier; Trèfle/Pissenlit; Grotte/Puits; Île/Oasis; Statue/Fontaine; Zoo/Cirque; Banc/Hamac; Paris/Londres
Italie/Espagne; Égypte/Mexique; Japon/Chine; Tour Eiffel/Statue de la Liberté`) },
  loisirs: { nom: 'Loisirs', paires: t(`Football/Rugby; Tennis/Badminton; Ski/Patinage; Judo/Boxe; Yoga/Gymnastique; Natation/Plongée; Escalade/Randonnée
Parachute/Saut à l’élastique; Pétanque/Bowling; Billard/Ping-pong; Échecs/Dames; Poker/Loto; Puzzle/Mots croisés; Cache-cache/Chat perché
Toboggan/Balançoire; Trampoline/Château gonflable; Manège/Grande roue; Guitare/Violon; Piano/Accordéon; Batterie/Xylophone; Flûte/Trompette
Karaoké/Chorale; Concert/Théâtre; Cinéma/Télévision; Bande dessinée/Roman; Magicien/Clown; Danse classique/Hip-hop; Film d’horreur/Film policier
Dessin animé/Jeu vidéo; Peinture/Sculpture; Tricot/Couture; Jardinage/Bricolage; Anniversaire/Mariage; Noël/Pâques; Halloween/Carnaval
Boîte de nuit/Bar; Croisière/Safari; Marionnette/Peluche; Cerf-volant/Drone; Yoyo/Toupie; Pirate/Viking; Vampire/Zombie; Fantôme/Momie; Sorcière/Fée
Super-héros/Chevalier; Extraterrestre/Robot; Cow-boy/Samouraï; Roi/Président`) },
  vie: { nom: 'La vie', paires: t(`Dentiste/Coiffeur; Médecin/Vétérinaire; Pompier/Policier; Professeur/Baby-sitter; Facteur/Livreur; Boulanger/Boucher
Serveur/Cuisinier; Astronaute/Pilote; Juge/Arbitre; Plombier/Électricien; Voisin/Colocataire; Grand-mère/Tante; Jumeaux/Meilleurs amis; Bébé/Chiot
Premier baiser/Premier rendez-vous; Rêve/Souvenir; Sieste/Grasse matinée; Rhume/Allergie; Moustache/Barbe; Tatouage/Piercing; Maquillage/Déguisement
Bronzage/Coup de soleil; Rire/Chatouilles; Larme/Sueur; Ronflement/Hoquet; Bâillement/Éternuement; Secret/Mensonge; Gros mot/Blague; Vacances/Week-end
Lundi/Dimanche; Embouteillage/File d’attente; Retard/Oubli; Examen/Entretien d’embauche; Permis de conduire/Passeport; Facture/Amende
Téléphone/Ordinateur; Message vocal/Carte postale; Mot de passe/Signature; Wi-Fi/Électricité; Régime/Musculation; Déménagement/Grand ménage
Cadeau/Pourboire; Prison/Internat; Argent de poche/Salaire; Cauchemar/Insomnie; Bisou/Câlin; Ongles/Cheveux; Genou/Coude; Cœur/Cerveau`) },
};
