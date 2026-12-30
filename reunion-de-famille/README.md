# Réunion de Famille

Un solitaire de mots : on regroupe les cartes par famille, on assoit le chef sur une chaise et ses mots le rejoignent. La tribu surgit autour de la table au fil des cartes, et le niveau finit par une photo de famille.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Règles, joueur simulé, indice, partie bloquée |
| `js/niveaux.js` | Les 200 donnes, écrites par `tools/niveaux.mjs` |
| `js/decor.js` | Convives et lieux, partagés avec l'accueil |
| `js/main.js` | Partie, mise en page, doigt, animations |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/familles.txt` | Les familles et leurs mots |
| `tools/verifier.mjs` | Vérifie que chaque niveau se gagne et qu'aucun mot n'irait dans deux familles |
| `tools/sons.py` | Refait les sons |

Règles : une carte se pose sur une carte de sa famille ou dans une colonne vide. Un chef ferme sa pile. Seul un chef prend une chaise libre. Chaque déplacement et chaque carte tirée coûtent un coup, pas les erreurs.

Pour changer un mot : modifier `tools/familles.txt`, puis `node tools/niveaux.mjs` et `node tools/verifier.mjs`. Refaire change toutes les donnes. Le lieu change tous les 10 niveaux ; après le niveau 200, les donnes difficiles reviennent.

Polices : Ranchers et Asap Condensed (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
