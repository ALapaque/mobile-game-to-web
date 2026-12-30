# Drôle de Mouton

Jeu d'ambiance sur un seul téléphone, de 3 à 12 joueurs. Chacun voit un mot secret. Les moutons ont le même, un loup a un mot voisin sans le savoir, le renard n'en a aucun. Un indice chacun, un vote, puis on tond le suspect pour voir qui se cachait sous la laine.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Rôles, tirage, victoire, points, réponse du renard |
| `js/mots.js` | Les 267 paires de mots, par thème |
| `js/dessins.js` | Moutons, loup, renard, laine |
| `js/pre.js` | Le décor qui pousse au fil de la partie, sans rien révéler des rôles |
| `js/main.js` | Écrans, toucher, tonte, réglages |
| `js/save.js`, `js/audio.js` | Troupeau, scores et partie en cours ; sons |
| `tools/verifier.mjs` | Vérifie les paires et les règles : à lancer après un ajout de mots |

Points : 3 par mouton gagnant, 5 par intrus gagnant, 8 pour un renard qui devine le mot.

Polices : Chango et Gabarito (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
