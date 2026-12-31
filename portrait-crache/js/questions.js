// Les questions, une par ligne, sans le « Qui » du début ni le point d'interrogation.
// Chaque ligne sert deux fois : « Qui [ligne] ? », puis sur l'étiquette du tableau, sous le nom de l'élu.
// Donc rien qui s'accorde avec la personne : « en premier » plutôt que « le premier », pas de participe avec « être ».
// Taquin, jamais blessant : rien sur le physique, l'argent, la santé, les origines, les croyances ou les amours réelles.
const lignes = t => t.trim().split('\n').map(l => l.trim());
export const THEMES = {
  maison: { nom: 'À la maison', q: lignes(`
arriverait en retard à son propre mariage
remet le réveil cinq fois avant de sortir du lit
cherche ses lunettes alors qu’elles sont sur son nez
met trois heures à dire au revoir sur le pas de la porte
garde toutes les boîtes vides, au cas où
appelle son chien, son frère et sa sœur du même prénom
dit « j’arrive » avec encore la serviette sur la tête
relit la notice une fois le meuble monté à l’envers
laisse un seul carré de papier sur le rouleau
parle à ses plantes, et attend une réponse
s’enferme dehors en sortant la poubelle
a déjà mis son téléphone au frigo
vide tout son sac pour trouver une clé
connaît la vie des voisins mieux que les voisins
prend une douche plus longue qu’un film
monte le chauffage en cachette
fait semblant de dormir quand il faut débarrasser
a un tiroir où plus personne n’ose regarder
garde des câbles dont plus personne ne connaît l’usage
lave la vaisselle avant de la mettre au lave-vaisselle
mettrait un pull en laine à la machine, à 90 degrés
accuserait le chat
répond à la télé comme si elle l’entendait
regarde l’épisode en avance, puis joue la surprise
range si bien les choses qu’on ne les revoit jamais
achète un livre de plus alors que la pile touche le plafond
survivrait le moins longtemps sans téléphone
ferait un drame pour une araignée minuscule
essaie de réparer, et appelle quelqu’un une heure après
a encore les cartons du dernier déménagement
met de la musique à fond pour passer l’aspirateur
entre dans une pièce et oublie pourquoi
raconte ses rêves en entier, avec les détails
gagnerait un concours de sieste
occupe toute la place dans le lit
tient une conversation entière depuis les toilettes
allume toutes les lampes, et n’en éteint aucune
plie ses chaussettes par couleur
porte trois tenues par jour et n’en lave aucune
a un avis précis sur la bonne façon de plier une serviette`) },
  table: { nom: 'À table', q: lignes(`
finit l’assiette des autres
dit « je n’ai plus faim », puis reprend du dessert
mange la dernière part sans demander
brûlerait des pâtes
goûte tellement la sauce qu’il n’en reste plus
met du fromage sur absolument tout
lit la carte vingt minutes et prend comme d’habitude
commande un plat, puis regrette en voyant celui du voisin
cuisine pour douze quand il y a quatre invités
cache le bon chocolat derrière les légumes
prend la plus grosse part « sans faire exprès »
mangerait de la raclette en plein mois d’août
fait des miettes jusque dans la pièce d’à côté
photographie son assiette pendant que ça refroidit
a une recette secrète que tout le monde connaît
se tacherait avec un verre d’eau
pique des frites après avoir dit « non merci »
remue la salade jusqu’à en mettre par terre
trouve toujours que ça manque de sel
ouvre le paquet de chips pour l’apéritif, et le finit avant l’apéritif
pourrait vivre de tartines
relance un débat sur le nom du pain au chocolat
dirait au chef comment faire, dans un grand restaurant
renverse son verre à chaque repas de fête
lèche le couvercle du yaourt, même en public
goûterait des insectes grillés sans hésiter
garde le même plat au congélateur depuis trois hivers
met le couvert à l’envers et soutient que c’est voulu
mange sa pizza avec un couteau et une fourchette
a une technique très personnelle pour manger un mille-feuille
rate les crêpes, puis accuse la poêle
trempe tout dans son café, vraiment tout
rapporte un goûter à la maison, mais vide
gagnerait un concours de crêpes, côté mangeurs
mange en deux minutes et regarde les autres finir
épluche une clémentine en un seul morceau et le montre à tous
sert « un tout petit peu » jusqu’au bord
fait des mélanges que la science n’explique pas
prend le menu enfant pour avoir le jouet
sait déjà ce qu’on mange demain soir`) },
  vacances: { nom: 'En vacances', q: lignes(`
prépare sa valise dix minutes avant le départ
emporte huit paires de chaussures pour deux jours
oublie son maillot de bain pour aller à la mer
arrive à l’aéroport avec cinq heures d’avance
s’endort dans la voiture avant le premier rond-point
demande « on arrive quand ? » toutes les dix minutes
refuse de demander son chemin et ajoute deux heures de route
ressort rouge comme une écrevisse après une heure de plage
se ferait voler son goûter par une mouette
connaîtrait tout le camping en une soirée
prend quatre cents photos et n’en regarde aucune
met un pied dans l’eau et déclare qu’elle est glacée
saute dans la piscine sans regarder si elle est chaude
parle anglais avec les mains
ramène un souvenir hideux et l’expose au salon
monte la tente à l’envers
fait griller les autres au soleil pour lire un dernier panneau du musée
monte dans le mauvais train avec assurance
garde un programme à la minute près, même en vacances
perd son billet entre le guichet et le quai
ramasse des cailloux jusqu’à ne plus pouvoir porter son sac
fait un château de sable plus sérieusement que les enfants
tomberait du pédalo
suit un groupe de touristes qui n’est pas le sien
propose une « petite balade » de vingt-cinq kilomètres
râle dans la montée, et se vante au sommet
bronze avec la marque des lunettes
emporte un parapluie dans le désert
pleure en quittant le chien du gîte
revient de vacances avec besoin de vacances
fait la queue une heure pour une attraction, puis renonce devant
crie le plus fort dans les montagnes russes
achète un chapeau ridicule et l’assume toute la semaine
envoie ses cartes postales une fois de retour
chante faux pendant tout le trajet
connaît les horaires du buffet par cœur
discute une demi-heure avec un inconnu dans un ascenseur
dort jusqu’à midi, puis demande ce qu’on fait ce matin
se perdrait dans un parking
négocie le prix d’un aimant de frigo`) },
  caractere: { nom: 'Le caractère', q: lignes(`
a toujours raison, surtout quand c’est faux
éclate de rire avant la fin de sa propre blague
raconte la même histoire pour la vingtième fois
pleure devant les publicités
ne sait pas garder un secret plus d’une heure
dit « je le savais » après chaque surprise
triche aux jeux de société avec le sourire
boude quand le jeu ne tourne pas à son avantage
change les règles au milieu de la partie
répond à une question par une autre question
exagère un peu, enfin, énormément
fait une liste de ses listes
parle plus fort que le film
s’excuse auprès d’une porte
a un surnom pour chacun de nous
promet « cinq minutes » et revient une heure plus tard
donne des conseils que personne n’a demandés
garde son calme quand tout s’écroule
fait rire tout le monde dans les moments les plus sérieux
aurait un fou rire pendant une minute de silence
ne supporte pas d’attendre plus de trois secondes
adore qu’on lui dise que c’était une excellente idée
dit « non mais moi, ça va » alors que ça ne va pas du tout
ne lit jamais les messages jusqu’au bout
répond « ok » à un message de trois pages
envoie des messages vocaux de sept minutes
connaît toutes les paroles, mais aucune mélodie
se vexe pour une blague, puis en fait une bien pire
a peur de téléphoner pour commander une pizza
prend une décision en une seconde
met deux heures à choisir un film
trouve une excuse avant même de faire la bêtise
fait semblant d’avoir compris
devine la fin du film et la dit tout haut
consolerait n’importe qui en trois phrases
apprivoiserait un ours rien qu’en lui parlant
défend toujours celui qui n’est pas là
pourrait débattre une heure de la meilleure sorte de nouilles
croit encore ses propres bobards
finit toujours par dire oui`) },
  aventure: { nom: 'Catastrophes', q: lignes(`
tiendrait le moins longtemps sur une île déserte
deviendrait chef de l’île déserte en deux jours
appuierait sur le bouton rouge marqué « ne pas toucher »
ferait équipe avec les zombies
se cacherait derrière un rideau trop court
survivrait à la fin du monde grâce à ses placards
ferait accuser tout le monde pendant une enquête
avouerait tout, même sans avoir rien fait
raterait son évasion à cause d’un éternuement
se perdrait dans un labyrinthe pour enfants
adopterait l’extraterrestre au lieu de prévenir quelqu’un
ouvrirait la porte de la cave dans un film d’horreur
dirait « on se sépare » dans une maison hantée
hurlerait en croisant son reflet
négocierait avec un dragon, et gagnerait
trébucherait sur la seule pierre du chemin
ferait sonner l’alarme du musée
garderait la tête froide sur un bateau qui coule
aurait préparé un plan B, un plan C et un plan D
mangerait toutes les provisions dès la première nuit
partirait à l’aventure en chaussons
retrouverait le trésor, puis perdrait la carte du retour
se battrait contre un pigeon, et perdrait
resterait bien au chaud pendant que les autres sauvent le monde
ferait un très bon pirate
changerait de camp pour un bon goûter
ferait de l’auto-stop avec un tracteur
parlerait aux fantômes comme à des collègues
réussirait un cambriolage, mais y oublierait son portefeuille
tiendrait une semaine sans dire un mot
allumerait un feu avec deux bouts de bois
allumerait un feu sans le vouloir
sauterait en parachute juste pour la photo
mènerait la révolution, mais après le goûter
survivrait en mangeant uniquement des glands
ferait tomber le château de cartes en respirant
irait vivre sur Mars demain matin
apprivoiserait un crocodile et l’appellerait Bernard
se ferait coincer dans un tourniquet
raconterait l’accident en ajoutant deux requins`) },
  destin: { nom: 'Dans dix ans', q: lignes(`
aura sa statue au milieu d’un rond-point
passera au journal télévisé pour une raison absurde
présentera sa propre émission
vivra à la campagne avec trente-deux poules
aura le permis, et une collection de points en moins
écrira ses mémoires en six volumes
deviendra célèbre grâce à une vidéo ratée
ouvrira un restaurant avec un seul plat à la carte
aura appris le japonais, enfin, trois mots
dirigera le pays, ou au moins le quartier
battra un record du monde complètement inutile
aura encore le même vieux pull
fera le tour du monde sans prévenir
gagnera au loto et perdra le ticket
inventera un objet dont personne n’a besoin
aura adopté tous les chats du quartier
aura un tatouage impossible à expliquer
aura déjà changé douze fois de métier
habitera dans un phare
sera sur un timbre
racontera cette soirée à ses petits-enfants
portera des chaussettes avec ses sandales
aura gagné un procès contre une trottinette
fera de la trompette, au grand regret des voisins
vivra dans une maison entièrement automatique et en panne
aura monté un groupe de rock du troisième âge
fêtera encore le même âge qu’aujourd’hui
aura une rue à son nom, en travaux
écrira un livre de cuisine sans savoir cuisiner
enseignera la sieste à l’université
sera juge dans un concours de fromages
aura donné son nom à une sauce
aura un perroquet qui répète tous ses secrets
fera toujours les mêmes blagues
aura traversé un pays à vélo
découvrira une nouvelle espèce dans son frigo
aura un bateau, mais le mal de mer
aura fondé un club dont personne ne comprend les règles
jouera un arbre dans une grande pièce de théâtre
refusera un prix très prestigieux, puis demandera à le ravoir`) },
  fete: { nom: 'En fête', q: lignes(`
met l’ambiance avant même d’enlever son manteau
danse comme si personne ne regardait
ne quitte jamais la piste de danse
garde le buffet toute la soirée
refuse de chanter, puis ne rend plus le micro
invente les paroles au karaoké
s’en va sans dire au revoir à personne
dit au revoir, puis reste encore deux heures
s’endort sur le tas de manteaux
organise tout, jusqu’à la couleur des serviettes
offre surtout les cadeaux qui lui font envie
oublie l’anniversaire, mais improvise très bien
ouvre ses cadeaux en déchirant tout
garde le papier cadeau et le repasse
connaît toute la chorégraphie, avec un temps de retard
fait tourner les serviettes en premier
viendrait en costume à une fête sans costumes
gâche la surprise en voulant aider
arrive avec un gâteau acheté et dit « fait maison »
fait un discours qui dure plus que le repas
pleure pendant le discours des autres
imite tout le monde à la perfection
raconterait nos dossiers au micro
gagne aux chaises musicales par tous les moyens
souffle les bougies des autres
monte sur scène quand on demande un volontaire
regarde ses chaussures quand on demande un volontaire
ferait un numéro de magie avec un seul tour, raté
prend le ballon et parle avec une drôle de voix
casse la piñata, et la lampe avec
passe la soirée à caresser le chien
connaît chaque invité au bout de dix minutes
choisit la musique et n’accepte aucune critique
propose un dernier jeu à deux heures du matin
range les verres pendant que les autres dansent
porte le chapeau pointu sans aucune honte
ferait une entrée en montgolfière
applaudit entre deux mouvements au concert
filme tout le feu d’artifice, et ne regarde pas le ciel
s’inscrit au tournoi de pétanque et le prend très au sérieux`) },
  absurde: { nom: 'Et si…', q: lignes(`
ferait le meilleur lama
serait un canapé très confortable
serait un meuble en kit, avec une vis en trop
aurait un musée consacré à ses chaussettes
convaincrait une oie de changer d’avis
gagnerait les élections dans un village de chèvres
apprendrait à lire à un poisson rouge
porterait une cape tous les jours
ferait une bonne météo : soleil le matin, orage à midi
parlerait couramment le dauphin
se marierait avec un fromage
serait le méchant d’un dessin animé
serait l’acolyte rigolo du héros
ferait peur à un fantôme
gagnerait une bataille de regards contre une chouette
gagnerait une course contre un escargot, de justesse
vendrait du sable dans le désert
vendrait un peigne à un œuf
serait un jour férié
serait une alarme impossible à éteindre
dompterait un aspirateur robot
aurait un hamster comme avocat
échangerait n’importe lequel d’entre nous contre un croissant
porterait plainte contre la pluie
aurait pour super-pouvoir de trouver une place de parking
aurait pour super-pouvoir de disparaître à l’heure de la vaisselle
apprendrait une chorégraphie à des pingouins
ferait une grève de la faim entre deux repas
déclarerait la guerre à un moustique
serait la mascotte d’une marque de moutarde
donnerait un prénom à sa voiture, et lui parlerait
tiendrait une conférence sur les cailloux
volerait la vedette à un feu d’artifice
serait un GPS : « faites demi-tour », sans arrêt
passerait un entretien d’embauche en pyjama
ferait un très bon épouvantail
mériterait son propre panneau « attention »
réveillerait un volcan en chantant
serait le boss de fin d’un jeu vidéo
serait la réponse introuvable des mots croisés`) },
};
