# Mauvais Quart d’Heure

Un jeu de plateau contre la montre, de 2 à 8 joueurs autour d'un seul téléphone. Tante Hortense a caché les affaires de ses invités dans son manoir. Il faut retrouver toutes les siennes et sortir avant la fin des quinze (ou vingt-cinq) minutes. Son portrait s'anime à tout moment, appelle les joueurs par leur prénom, donne des ordres et envoie au coin.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Plateau, dé, fouilles, Barnabé, interventions de Tante Hortense |
| `js/textes.js` | Tout ce qu'elle dit |
| `js/main.js` | Écrans, chronomètre et déroulement |
| `js/dessins.js` | Manoir, invités, affaires, portrait |
| `js/son.js` | Voix, musique, bruitages |
| `js/save.js` | Invités, réglages et partie en cours |
| `voix/` | La voix enregistrée |
| `tools/simuler.mjs` | Estime les chances de gagner selon le nombre de joueurs |
| `tools/verifier.mjs` | Vérifie les textes, la voix et les règles |

## La voix

Même méthode que le conteur d'Entre Chien et Loup, dont le jeu reprend la liste de prénoms. Le timbre est dans `tools/timbre.flac`, les consignes de jeu dans `tools/voix.json`.

**Après tout changement dans `js/textes.js`** (ou de la liste de prénoms) : `JEU=mauvais-quart-dheure python3 entre-chien-et-loup/tools/voix.py <modèle> <whisper>` (mode d'emploi en tête de ce fichier), puis `node mauvais-quart-dheure/tools/verifier.mjs`.

Un prénom sans voix est remplacé par « Toi. Oui, toi. » et montré à l'écran. Aucune phrase ne dit « il » ou « elle » d'un joueur.

## À savoir

- Le temps continue quand elle parle, et s'arrête quand le téléphone est verrouillé, l'app cachée ou les réglages ouverts.
- Le portrait se gâte en quatre étapes (`body[data-heure]`), et sa bouche suit le volume de la voix (`--b`).
- Les bonnes manières ne sont pas réaffichées pendant la partie : c'est à la table de s'en souvenir.
- La question de la porte porte toujours sur une confidence déjà entendue.

Polices : Elsie et Elsie Swash Caps (SIL OFL, `fonts/OFL.txt`). Sons et voix : `sounds/CREDITS.md`.
