# Compte de Fées

Mots croisés de calculs dans un livre animé : on place les nombres donnés pour que chaque calcul soit juste, en ligne et en colonne. Chaque calcul juste fait surgir un élément du décor.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Lecture d'une grille, calculs, résolution par déduction |
| `js/niveaux.js` | Les 200 grilles, écrites par `tools/niveaux.mjs` |
| `js/decor.js`, `css/livre.css` | Dessins en papier découpé et chapitres, partagés avec l'accueil |
| `js/main.js` | Partie, mise en page, doigt, clavier, fée et paillettes |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/verifier.mjs` | Vérifie que chaque grille est juste et n'a qu'une solution |
| `tools/sons.py` | Refait les sons |

Les calculs se lisent de gauche à droite et de haut en bas. Les grilles évitent les cas où les priorités donneraient un autre résultat. Chaque grille se résout sans deviner, donc n'a qu'une solution. Le chapitre change tous les 10 niveaux ; après le niveau 200, les grilles difficiles reviennent.

Polices : Grenze et Grenze Gotisch (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
