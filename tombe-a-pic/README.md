# Tombe à Pic

Des rondins tombent dans un tronc creux de 9 colonnes sur 16 étages. Un étage complet est picoré par un pic-vert. Nom, dessins, couleurs, musique et règles bonus originaux : ne pas les rapprocher d'un jeu de marque, le site est public.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Rondins, tronc, points, vitesse, nid, coup de bec. Aucun dessin : sert aussi au robot |
| `js/dessins.js` | Tous les dessins et les quatre saisons, partagés avec l'accueil |
| `js/vue.js` | Forêt, tronc, pic-vert, copeaux, animations |
| `js/main.js` | Écrans, doigt, clavier, déroulé d'une partie |
| `js/save.js`, `js/audio.js` | Records et parties en cours (clé `tombe-a-pic.v1`, à ne jamais changer), sons |
| `tools/essai.mjs` | Vérifie les règles et fait jouer un robot |
| `tools/affiche.mjs`, `tools/sons.py` | Refont l'affiche de l'accueil, les sons et la musique |

- La grimpe : de plus en plus vite, pour le record. La flânerie : vitesse douce, et si le tronc est plein, le pic en vide la moitié. Le sprint : 20 étages contre la montre.
- Doigt : glisser déplace, toucher tourne, descendre lentement fait descendre, balayer vers le bas lâche, balayer vers le haut met au nid. Clavier : flèches, espace, C (nid), B (coup de bec), P (pause).
- Chaque étage fait sortir un habitant dans la clairière. Au huitième, la saison change et la vitesse monte.
- Points : 50, 150, 300, 600 pour 1 à 4 étages, plus 40 par étape de série, multipliés par le niveau dans la grimpe.
- Trois étages ou plus d'un coup : le rondin suivant est un gland d'une seule case.
- Dix étages remplissent la jauge du pic : le toucher vide les trois étages du bas, sans points.
- Un rondin coupé montre sa coupe : chaque case garde ses attaches (voir le début de `regles.js`).

Polices : Chelsea Market et Livvic (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
