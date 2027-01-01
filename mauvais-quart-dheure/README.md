# Mauvais Quart d’Heure

Un jeu de plateau contre la montre, de 2 à 8 joueurs autour d'un seul téléphone. Monsieur Malemort, un homme de cire aux bougies plantées dans le crâne, a caché les affaires de ses invités dans son manoir. Il faut retrouver toutes les siennes et sortir avant la fin des quinze (ou vingt-cinq) minutes. Il surgit en 3D à tout moment, appelle les joueurs par leur prénom, donne des ordres et envoie face au mur.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Plateau, dé, fouilles, la Rampante (`barnabe` dans la sauvegarde), interventions de Monsieur Malemort |
| `js/textes.js` | Tout ce qu'il dit |
| `js/main.js` | Écrans, chronomètre, déroulement et apparitions |
| `js/malemort.js` | Sa tête en 3D : matières, lumières, bouche, bougies |
| `js/hote.js` | La 3D, ou deux images (`modele/*.webp`) si le téléphone ne suit pas |
| `js/dessins.js` | Manoir, invités, affaires, la Rampante, l'horloge aux bougies |
| `js/son.js` | Voix, musique, bruitages |
| `js/save.js` | Invités, réglages et partie en cours |
| `voix/` | La voix enregistrée |
| `tools/sculpte.py` | Sculpte la tête : `modele/malemort.bin` |
| `tools/simuler.mjs` | Estime les chances de gagner selon le nombre de joueurs |
| `tools/verifier.mjs` | Vérifie les textes, la voix et les règles |

## La voix

Même méthode que le conteur d'Entre Chien et Loup, dont le jeu reprend la liste de prénoms. Le timbre est dans `tools/timbre.flac`, les consignes de jeu dans `tools/voix.json`. `ombre` y glisse la même voix sept demi-tons plus bas. L'écho est ajouté par le jeu.

**Après tout changement dans `js/textes.js`** (ou de la liste de prénoms) : `JEU=mauvais-quart-dheure python3 entre-chien-et-loup/tools/voix.py <modèle> <whisper>` (mode d'emploi en tête de ce fichier), puis `node mauvais-quart-dheure/tools/verifier.mjs`.

Un prénom sans voix est remplacé par « Toi. » et montré à l'écran. Aucune phrase ne dit « il » ou « elle » d'un joueur.

## À savoir

- Le temps continue quand il parle, et s'arrête quand le téléphone est verrouillé, l'app cachée ou les réglages ouverts.
- Ses sept bougies sont l'horloge. Plus il en manque, plus il fond, plus la lumière rougit et plus il surgit vite.
- Une visite commence par un silence. La suite est tirée au sort : il saute, il attend au loin, ou il s'allume doucement. Il peut revenir après être parti, ou ne pas attendre la fin d'un « plus un bruit ».
- Entre deux visites, `frissonne()` fait vivre la maison : bruits à gauche ou à droite, prénom soufflé, silhouette dans une pièce vide, visage le temps d'un clignement.
- « Apparitions et cris soudains » se coupe dans les réglages, et l'est toujours si le téléphone demande moins d'animations.
- `?3d` dans l'adresse garde la 3D même si elle est lente. Sous 24 images par seconde, l'image devient moins fine, puis les deux images prennent le relais.
- Les interdits ne sont pas réaffichées pendant la partie : c'est à la table de s'en souvenir.
- La question de la porte porte toujours sur une confidence déjà entendue.

Polices : IM FELL DW Pica d'Igino Marini (SIL OFL, `fonts/OFL.txt`). Sons et voix : `sounds/CREDITS.md`.
