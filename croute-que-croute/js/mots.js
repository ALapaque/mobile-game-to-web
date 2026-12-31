// Mots écrits pour ce jeu : tous se dessinent en quelques traits. Le thème est annoncé à tout le monde, faussaire compris.
const t = s => s.trim().split(/\s*[;\n]\s*/).filter(Boolean);
export const THEMES = {
  animal: { nom: 'Animal', mots: t(`Girafe; Éléphant; Escargot; Tortue; Serpent; Lapin; Chat; Cochon; Hérisson; Pieuvre; Requin; Baleine; Papillon; Araignée; Crocodile
Chauve-souris; Canard; Coq; Hibou; Flamant rose; Pingouin; Kangourou; Chameau; Cheval; Vache; Mouton; Souris; Crabe; Méduse; Hippocampe; Abeille; Coccinelle; Grenouille; Ours; Écureuil; Paon`) },
  manger: { nom: 'À manger', mots: t(`Banane; Ananas; Cerise; Fraise; Pastèque; Carotte; Champignon; Artichaut; Maïs; Brocoli; Citron; Raisin; Poire; Œuf au plat; Pizza; Hamburger
Frites; Hot-dog; Croissant; Baguette; Crêpe; Gaufre; Donut; Glace; Sucette; Gâteau d’anniversaire; Fromage; Spaghettis; Brochette; Sushi; Pop-corn; Bûche de Noël; Saucisson; Tablette de chocolat`) },
  personnage: { nom: 'Personnage', mots: t(`Pirate; Sorcière; Fantôme; Vampire; Sirène; Fée; Père Noël; Clown; Astronaute; Cow-boy; Chevalier; Princesse; Roi; Magicien; Momie; Robot
Extraterrestre; Ange; Ninja; Super-héros; Pompier; Facteur; Cuisinier; Plongeur; Danseuse étoile; Bébé; Grand-mère; Bonhomme de neige; Squelette; Viking; Pharaon; Dragon; Licorne; Cyclope`) },
  transport: { nom: 'Transport', mots: t(`Vélo; Trottinette; Moto; Voiture; Camion; Tracteur; Bus; Train; Avion; Hélicoptère; Fusée; Montgolfière; Bateau à voile; Sous-marin; Canoë
Paquebot; Skateboard; Luge; Télésiège; Camion de pompiers; Ambulance; Caravane; Poussette; Monocycle; Parachute; Traîneau; Tapis volant; Soucoupe volante; Tank; Calèche; Brouette; Fauteuil roulant`) },
  maison: { nom: 'Dans la maison', mots: t(`Lampe; Canapé; Lit; Baignoire; Toilettes; Brosse à dents; Ciseaux; Clé; Réveil; Bougie; Théière; Casserole; Fourchette; Tire-bouchon
Aspirateur; Balai; Fer à repasser; Machine à laver; Télévision; Téléphone; Ordinateur; Escabeau; Marteau; Scie; Ventilateur; Chaise; Miroir; Arrosoir; Aquarium; Poubelle; Cheminée; Biberon; Rouleau de papier toilette; Ampoule`) },
  dehors: { nom: 'Dehors', mots: t(`Arc-en-ciel; Volcan; Palmier; Sapin; Cactus; Tournesol; Montagne; Soleil; Lune; Étoile filante; Nuage de pluie; Éclair; Flocon; Vague; Île déserte
Phare; Moulin; Château fort; Pont; Igloo; Tente; Cabane dans un arbre; Tour Eiffel; Pyramide; Église; Fontaine; Puits; Toile d’araignée; Feu de camp; Feu rouge; Lampadaire; Épouvantail; Boîte aux lettres; Niche`) },
  porter: { nom: 'À porter', mots: t(`Chapeau melon; Casquette; Bonnet; Couronne; Lunettes; Moustache; Nœud papillon; Cravate; Écharpe; Gants; Moufles; Chaussettes; Bottes; Tongs
Talons aiguilles; Pantalon; Short; Jupe; Robe de mariée; Maillot de bain; Culotte; Salopette; Collier; Bague; Montre; Boucles d’oreilles; Sac à dos; Sac à main; Parapluie; Ceinture; Perruque; Pyjama; Baskets; Tablier`) },
  loisirs: { nom: 'Loisirs', mots: t(`Guitare; Piano; Trompette; Violon; Batterie; Accordéon; Football; Basket; Tennis; Pétanque; Bowling; Golf; Ski; Surf; Pêche; Boxe; Escalade
Yoga; Danse; Équitation; Jeux de cartes; Dés; Échecs; Fléchettes; Billard; Puzzle; Cerf-volant; Balançoire; Toboggan; Manège; Grande roue; Camping; Cinéma; Jardinage; Lecture; Trampoline`) },
};
