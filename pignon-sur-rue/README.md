# Pignon sur Rue

Jeu de tour, dans le déroulement de Tower Rush (Galaxsys) : on mise des jetons fictifs, une grue (l'oiseau) balance un étage, on le lâche, et sa cote multiplie le gain. On encaisse en posant le toit, avant que la tour ne tombe. Aucun argent réel, aucun achat. Nom, dessins et sons originaux.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Cotes, risque, étages bonus, roue, vitesse de la grue. Aucun dessin : sert aussi au simulateur |
| `js/quartiers.js` | Les cinq quartiers : couleurs, prix, décor |
| `js/dessins.js` | Tous les dessins en SVG, partagés avec l'accueil |
| `js/vue.js` | Ciel, décor, tour, grue, éclats, caméra |
| `js/main.js` | Déroulé d'une partie, panneau, chute, encaissement |
| `js/save.js`, `js/audio.js` | Bourse et tour en cours, sons |
| `tools/equilibre.mjs` | Fait jouer des milliers de tours pour régler la difficulté |
| `tools/affiche.mjs`, `tools/sons.py` | Refont l'affiche de l'accueil, les sons et la musique |

- Bâtir en deux appuis : le premier amène l'étage, le second le lâche. Rien ne presse entre les deux.
- Chaque étage a sa cote (de ×0,4 à ×4), et les cotes se multiplient. Un étage centré a une meilleure cote et moins de risque.
- Le hasard compte toujours : le vent peut emporter un étage bien visé (environ une fois sur neuf, `risque()`). À plus d'un demi-étage du centre, la chute est certaine.
- Bonus tirés au sort et révélés une fois l'étage posé. Étage gelé : gain gardé, une fois par partie, puis plus d'autre bonus. Temple : roue à dix secteurs (×1,5 à ×7, ou gel). Trois d'un coup : trois étages à ×1 ou plus.
- Coefficient plafonné à ×100, encaissé tout seul. Un joueur correct récupère en moyenne autour de 96 % de ses mises.
- Sous 10 jetons, la mairie remet 200 jetons. Une tour en cours est gardée quand on quitte le jeu.

Après un changement de `regles.js`, lancer `node tools/equilibre.mjs`.

Polices : Gorditas et Overlock (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
