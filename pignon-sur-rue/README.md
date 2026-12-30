# Pignon sur Rue

Jeu de tour : on mise des jetons fictifs, une grue (l'oiseau) livre des étages, et chaque étage posé fait monter le coefficient. On encaisse en posant le toit, avant que la tour ne tombe. Aucun argent réel, aucun achat.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Coefficient, équilibre de la tour, étages spéciaux, vitesse de la grue. Aucun dessin : sert aussi au simulateur |
| `js/quartiers.js` | Les cinq quartiers : couleurs, prix, mise maximale, décor |
| `js/dessins.js` | Tous les dessins en SVG, partagés avec l'accueil |
| `js/vue.js` | Ciel, décor, tour, grue, éclats, caméra |
| `js/main.js` | Déroulé d'une partie, panneau, chute, encaissement |
| `js/save.js`, `js/audio.js` | Bourse et tour en cours, sons |
| `tools/equilibre.mjs` | Fait jouer des milliers de tours pour régler la difficulté |
| `tools/affiche.mjs`, `tools/sons.py` | Refont l'affiche de l'accueil, les sons et la musique |

La chute ne dépend jamais du hasard : la tour bascule quand le poids de ce que porte un étage dépasse son bord. Le niveau à bulle montre l'étage le plus fragile. Seuls l'arrivée des étages spéciaux et le lot du carillon sont tirés au sort.

- Pile (à moins de 7 % de la largeur) : bonus de coefficient, et la tour se redresse un peu.
- Ancres : le gain du moment est gardé même si la tour tombe. Carillon : coefficient × 1,2 à × 3. Compagnons : trois étages posés tout seuls.
- La mise est perdue si la tour tombe. Sous 10 jetons, la mairie remet 200 jetons.
- Une tour en cours est gardée quand on quitte le jeu.

Après un changement de `regles.js`, lancer `node tools/equilibre.mjs`.

Polices : Gorditas et Overlock (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
