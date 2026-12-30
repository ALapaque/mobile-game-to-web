# Sacré Bazar

Jeu de rangement : la pièce apparaît rangée, Bazar le raton laveur la traverse et tout tombe par terre. On remet chaque objet sur une étagère qui l'accepte, et le décor se remet en place à mesure. Pas de vies ni de chrono, trois indices par pièce.

Une étagère a une largeur, une hauteur et parfois une étiquette : famille d'objets, couleur (niveau 11), escalier du plus petit au plus grand (21), crochets pour ce qui se suspend (6). Sans étiquette (4), tout est permis. Tout doit tenir, donc il faut parfois déplacer un objet déjà rangé. Des cartons fermés arrivent au niveau 8. La pièce change tous les 10 niveaux, sept en tout, sans fin.

| Fichier | Rôle |
| --- | --- |
| `js/objets.js` | Les objets et les familles, dessinés en SVG (une unité = 40 points) |
| `js/regles.js` | Règles et fabrique de niveaux, calculés à partir de leur numéro |
| `js/decor.js` | Les sept pièces, leur décor et Bazar |
| `js/main.js` | Partie, mise en page, doigt, clavier, animations |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/verifier.mjs` | Vérifie que chaque pièce peut se ranger |
| `tools/sons.py` | Refait les sons |

Ajouter ou modifier un objet dans `objets.js`, ou toucher à `regles.js`, change les niveaux : relancer `node tools/verifier.mjs`.

Police : Boogaloo (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
