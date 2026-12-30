# Anneaux Siffleurs

Puzzle à tourner : des serpents enroulés sont retenus par des attaches. Une attache coulisse sur un serpent et se visse sur son voisin. Amener l'ouverture d'un serpent sous l'attache qui le tient la fait sauter. Un serpent sur lequel une attache est vissée ne tourne pas, et le forcer coûte un cœur (réglage à part). Sans attache, il file. Trois indices et une attache à couper par niveau.

Nouveautés au fil des niveaux : œufs avalés qui butent contre les attaches (niveau 13), roues dentées (24), dormeurs (34), deux serpents par anneau (45).

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Règles et solveur, utilisé aussi par les indices |
| `js/niveaux.js` | Les 120 niveaux, écrits par `tools/niveaux.mjs` |
| `js/main.js` | Partie, toucher, animations, réglages |
| `js/dessin.js` | Serpents, roues, attaches et sable, calculés sur l'appareil |
| `js/jardin.js` | Le désert qui fleurit : plantes, mares, petits qui éclosent, un paysage tous les 10 niveaux |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/niveaux.mjs` | Refait les niveaux (quelques secondes) ; `--verifier` contrôle que chacun a une solution |
| `tools/sons.py` | Refait les sons |

Ouvrir une attache ne bloque jamais rien : un niveau reste toujours faisable, seuls les cœurs font perdre. Après le niveau 120, les niveaux 51 à 120 reviennent en miroir.

Polices : Bagel Fat One et Outfit (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
