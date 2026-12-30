# Bouquet Final

Un poker à combos les soirs de fête. On choisit de 1 à 5 cartes pour former une combinaison ; le tir rapporte Points × Multi et part en feu d'artifice. Il faut atteindre l'objectif avant d'épuiser ses tirs. Huit soirs de trois manches ; la troisième, le grand soir, a sa météo. Entre deux manches, le stand vend des cartes bonus, des fusées (améliorent une combinaison) et des retouches (changent les cartes du jeu). Les tickets se gagnent seulement en jouant : ni achat, ni argent réel.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Combinaisons, 40 cartes bonus, météo, calcul d'un tir |
| `js/partie.js` | Déroulé d'une partie, objectifs, stand, retouches |
| `js/dessins.js` | Figures, cartes bonus, fusées |
| `js/decor.js`, `css/fete.css` | Les 8 lieux de la fête, qui se lèvent au fil du score |
| `js/feux.js` | Feu d'artifice : une gerbe par combinaison |
| `js/main.js` | Écran, doigt, décompte, stand |
| `js/save.js`, `js/audio.js` | Partie et records gardés dans le navigateur, sons |
| `tools/essai.mjs` | Vérifie les règles, puis fait jouer trois robots pour régler la difficulté |
| `tools/sons.py` | Refait les sons |

Pour ajouter une carte bonus : son effet dans `BONUS` (`js/regles.js`), son dessin sous la même clé dans `ART` (`js/dessins.js`).

Polices : Ranchers et Signika (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
