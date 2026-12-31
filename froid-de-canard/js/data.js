// Tout l'équilibrage : ressources, objets à casser, outils, chantiers, créatures et étapes de l'histoire.
export const RES = ['bois', 'laine', 'ferraille', 'givre', 'charbon', 'cuivre', 'rouage'];
export const NOMS = { bois: 'du bois', laine: 'de la laine', ferraille: 'de la ferraille', givre: 'du givre', charbon: 'du charbon', cuivre: 'du cuivre', rouage: 'des rouages' };

export const OUTILS = [null, { nom: 'Hachette', d: 1 }, { nom: 'Hache', d: 1.8 }, { nom: 'Pic en fer', d: 3 }, { nom: 'Pic en givre', d: 4.8 }, { nom: 'Grand pic en cuivre', d: 7.2 }, { nom: 'Pic à vapeur', d: 11 }];
export const COUP = .42, PORTEE = 1.35;                                    // un coup toutes les 0,42 s
export const SACS = [30, 60, 110, 180, 280, 420];
export const MARRONS = [0, 3, 5.5, 9, 14, 22], MARRON_T = .9, MARRON_R = 8.5;
export const CHALEUR = [2.6, 9.5, 11.5, 13.5, 15.5, 18], FEU_MAX = [0, 120, 180, 240, 320, 420];   // rayon chauffé, secondes de feu
export const FEU = { bois: 10, charbon: 45 };
export const VITESSE = 5.4;

// hp : coups, t : outil minimal, r : encombrement, d : ce qui tombe
export const OBJETS = {
  fagot: { hp: 3, t: 1, r: .6, d: { bois: 3 } }, sapin: { hp: 5, t: 1, r: .5, d: { bois: 5 } }, grandsapin: { hp: 13, t: 2, r: .65, d: { bois: 12 } },
  caisse: { hp: 3, t: 1, r: .55, d: { bois: 2, ferraille: 1 } }, valise: { hp: 2, t: 1, r: .5, d: { laine: 2 } }, banc: { hp: 5, t: 1, r: .75, d: { bois: 3, ferraille: 2 } },
  fauteuil: { hp: 9, t: 2, r: .7, d: { laine: 5, bois: 2 } }, velo: { hp: 8, t: 2, r: .65, d: { ferraille: 4 } }, poele: { hp: 14, t: 2, r: .6, d: { ferraille: 6 } }, auto: { hp: 36, t: 2, r: 1.35, d: { ferraille: 14, laine: 4 } },
  barque: { hp: 24, t: 3, r: 1.1, d: { bois: 14, ferraille: 5 } }, cristal: { hp: 18, t: 3, r: .6, d: { givre: 4 } }, grandcristal: { hp: 46, t: 4, r: .95, d: { givre: 12 } },
  charbon: { hp: 26, t: 4, r: .8, d: { charbon: 6 } }, wagonnet: { hp: 50, t: 4, r: .9, d: { ferraille: 12, charbon: 7 } }, cuivre: { hp: 36, t: 4, r: .85, d: { cuivre: 5 } },
  coffre: { hp: 16, t: 1, r: .7, d: { rouage: 3 }, une: 1 },
  planches: { hp: 30, t: 2, r: 2.9, d: { bois: 18 }, une: 1 }, murglace: { hp: 80, t: 3, r: 2.9, d: { givre: 14 }, une: 1 }, eboulis: { hp: 190, t: 4, r: 2.9, d: { charbon: 10, ferraille: 12 }, une: 1 }, grille: { hp: 360, t: 5, r: 3.1, d: { givre: 30, cuivre: 10 }, une: 1 },
  glacon: { hp: 10, t: 1, r: .85, d: {}, une: 1 },
};
export const RETOUR = 80;                                                 // secondes avant qu'un objet cassé revienne, hors de vue

// Les oiseaux à délivrer. gain : [ressource, secondes pour en trouver une]
export const OISEAUX = {
  pic: { nom: 'Pic le pivert', hp: 10, t: 1, gain: ['bois', 5], mot: 'Il coupera du bois pour la gare.' },
  berthe: { nom: 'Berthe la cigogne', hp: 26, t: 2, gain: ['laine', 12], mot: 'Elle coud des manteaux bien chauds.' },
  rosa: { nom: 'Rosa la flamande', hp: 34, t: 2, mot: 'Elle cuisine une soupe qui tient chaud.' },
  gustave: { nom: 'Gustave le pélican', hp: 70, t: 3, gain: ['ferraille', 7], mot: 'Il rapporte de la ferraille plein le bec.' },
  zelie: { nom: 'Zélie l’hirondelle', hp: 150, t: 4, mot: 'Elle sait réparer la locomotive.' },
};

export const BETES = {
  flocon: { hp: 4, d: 7, v: 3.5, r: .42, vue: 9, drop: { givre: 1 } },
  pique: { hp: 13, d: 9, v: 2.2, r: .5, vue: 10, drop: { givre: 2 } },
  bonhomme: { hp: 42, d: 20, v: 2, r: .9, vue: 10, drop: { givre: 5, laine: 1 } },
};
export const GENERAL = { hp: 1150, d: 26, v: 2.3, r: 1.7 };

// froid : perte par seconde sur 100. f : force des créatures. b : créatures présentes
export const ZONES = [
  { id: 'gare', nom: 'La gare', froid: 1, f: 1, b: {} },
  { id: 'bois', nom: 'Le bois aux sapins', froid: 1.2, f: 1, b: { flocon: 3 } },
  { id: 'village', nom: 'Le village endormi', froid: 1.6, f: 1.25, b: { flocon: 5, pique: 2 } },
  { id: 'lac', nom: 'Le lac gelé', froid: 2, f: 2, b: { flocon: 4, pique: 4, bonhomme: 1 } },
  { id: 'mine', nom: 'La mine', froid: 1.9, f: 3.4, b: { flocon: 4, pique: 3, bonhomme: 3 } },
  { id: 'fort', nom: 'Le fort du Général Hiver', froid: 2, f: 5, b: { flocon: 3, pique: 2, bonhomme: 1 } },
];

/* Chantiers de la gare : on se tient sur la dalle, les ressources s'y versent. x, z : la dalle. ouvert : quand le niveau suivant est proposé */
const B = (G, id) => G.casse.has(id), O = (G, id) => G.oiseaux.has(id), N = (G, id) => G.sites[id].n;
export const SITES = {
  chaudiere: { nom: 'Chaudière', x: -4.4, z: 4.6, cout: [{ bois: 6 }, { bois: 50, ferraille: 25 }, { bois: 70, ferraille: 70, givre: 25 }, { charbon: 60, ferraille: 100, givre: 50 }, { charbon: 130, cuivre: 50 }], ouvert: (G, n) => [G.etape > 1, B(G, 'village'), B(G, 'lac'), B(G, 'mine'), N(G, 'draisine')][n] },
  etabli: { nom: 'Établi', x: -9.6, z: -4.6, cout: [{ bois: 12 }, { bois: 25, ferraille: 6 }, { bois: 60, ferraille: 60 }, { ferraille: 80, givre: 50 }, { charbon: 50, cuivre: 36, givre: 60 }, { cuivre: 110, rouage: 8 }], ouvert: (G, n) => [G.etape > 2, O(G, 'pic'), O(G, 'berthe'), B(G, 'lac'), N(G, 'draisine'), B(G, 'fort')][n] },
  consigne: { nom: 'Consigne', x: 3.6, z: -6, cout: [{ bois: 20, laine: 6 }, { bois: 60, laine: 20, ferraille: 25 }, { laine: 50, ferraille: 70 }, { laine: 70, givre: 60 }, { laine: 120, cuivre: 60 }], ouvert: (G, n) => [N(G, 'etabli') > 1, O(G, 'berthe'), O(G, 'gustave'), B(G, 'mine'), N(G, 'draisine')][n] },
  couture: { nom: 'Couture', x: -5.6, z: -4.6, cout: [{ laine: 20 }, { laine: 45, givre: 15 }, { laine: 80, givre: 50 }, { laine: 130, cuivre: 40 }], ouvert: (G, n) => [O(G, 'berthe'), B(G, 'lac'), B(G, 'mine'), N(G, 'draisine')][n] },
  marrons: { nom: 'Marrons chauds', x: 10.6, z: 4.4, cout: [{ bois: 40, ferraille: 20 }, { ferraille: 60, givre: 15 }, { ferraille: 100, charbon: 30 }, { cuivre: 45, charbon: 60 }, { cuivre: 90, rouage: 6 }], ouvert: (G, n) => [N(G, 'couture'), B(G, 'lac'), B(G, 'mine'), N(G, 'draisine'), B(G, 'fort')][n] },
  buffet: { nom: 'Buffet', x: -1.6, z: -4.6, cout: [{ bois: 50, ferraille: 25 }, { charbon: 50, cuivre: 20 }], ouvert: (G, n) => [O(G, 'rosa'), O(G, 'zelie')][n] },
  draisine: { nom: 'Draisine', x: 6.6, z: 5, cout: [{ bois: 90, ferraille: 80, cuivre: 20 }], ouvert: G => O(G, 'zelie') },
  loco: { nom: 'Locomotive', x: .6, z: 4.6, cout: [{ ferraille: 150, cuivre: 50 }, { charbon: 80, cuivre: 55 }, { rouage: 6, laine: 90 }, { rouage: 8, givre: 120 }], ouvert: (G, n) => G.general },
  feu1: { nom: 'Brasero', x: -31, z: -8, camp: 1, cout: [{ bois: 15 }], ouvert: G => N(G, 'etabli') > 0 },
  feu2: { nom: 'Brasero', x: 9, z: -32, camp: 1, cout: [{ bois: 25 }], ouvert: G => B(G, 'village') },
  feu3: { nom: 'Brasero', x: 34, z: 1, camp: 1, cout: [{ bois: 40 }], ouvert: G => B(G, 'lac') },
  feu4: { nom: 'Brasero', x: -11, z: 32, camp: 1, cout: [{ bois: 60 }], ouvert: G => B(G, 'mine') },
  feu5: { nom: 'Brasero', x: 8, z: -58, camp: 1, cout: [{ bois: 60, charbon: 10 }], ouvert: G => B(G, 'fort') },
};
export const CAMP_R = 4.6;

/* L'histoire : une étape à la fois. ok : réussie ? site : chantier visé ; obj : objet visé ; at : lieu visé */
const site = (id, n, txt) => ({ txt, site: id, n, ok: G => G.sites[id].n >= n }), voie = (id, txt) => ({ txt, obj: id, ok: G => G.casse.has(id) }), sauve = (id, txt) => ({ txt, obj: id, ok: G => G.oiseaux.has(id) });
export const ETAPES = [
  { txt: 'Rejoins la vieille locomotive', at: { x: -4.4, z: 4.2 }, ok: G => Math.hypot(G.x + 4.4, G.z - 4.2) < 3 },
  { txt: 'Casse caisses et fagots : 6 bois', res: { bois: 6 }, ok: G => G.stock.bois + G.sac.bois >= 6 || G.sites.chaudiere.n > 0 },
  site('chaudiere', 1, 'Allume la chaudière'),
  site('etabli', 1, 'Monte un établi'),
  sauve('pic', 'Délivre l’oiseau pris dans la glace'),
  site('etabli', 2, 'Fabrique une vraie hache'),
  site('consigne', 1, 'Ouvre la consigne pour un plus grand sac'),
  voie('village', 'Dégage le chemin du village'),
  sauve('berthe', 'Délivre la cigogne'),
  site('couture', 1, 'Fais coudre un manteau'),
  site('marrons', 1, 'Installe le lance-marrons'),
  sauve('rosa', 'Délivre la flamande'),
  site('buffet', 1, 'Rouvre le buffet de la gare'),
  site('chaudiere', 2, 'Renforce la chaudière'),
  site('etabli', 3, 'Forge un pic en fer'),
  voie('lac', 'Perce le mur de glace'),
  sauve('gustave', 'Délivre le pélican'),
  site('etabli', 4, 'Forge un pic en givre'),
  site('chaudiere', 3, 'Chauffe toute la gare'),
  voie('mine', 'Déblaie l’entrée de la mine'),
  sauve('zelie', 'Délivre l’hirondelle'),
  site('draisine', 1, 'Répare la draisine'),
  { txt: 'Pars en expédition et trouve des rouages', at: { x: 6.6, z: 5 }, ok: G => G.exped > 0 },
  site('etabli', 5, 'Forge le grand pic en cuivre'),
  voie('fort', 'Brise la grille du fort'),
  site('feu5', 1, 'Allume le brasero du fort'),
  { txt: 'Bats le Général Hiver', at: { x: 8, z: -72 }, ok: G => G.general },
  site('loco', 1, 'Répare les roues de la locomotive'),
  site('loco', 2, 'Remets la chaudière sous pression'),
  site('loco', 3, 'Regarnis le wagon'),
  site('loco', 4, 'Remonte la bielle et le sifflet'),
  { txt: 'Monte à bord, direction le sud', at: { x: .6, z: 4.6 }, ok: G => G.parti },
  { txt: 'Bonus : explore la ligne en draisine', at: { x: 6.6, z: 5 }, libre: 1, ok: () => false },
];
