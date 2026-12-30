# Vent de Fronde

Jeu de lance-pierre : on catapulte des fromages en révolte pour faire tomber les murailles des rats. Chaque rat délogé fait se lever un élément du décor.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Monde physique, tirs, dégâts, pouvoirs. Aucun dessin : sert aussi au vérificateur |
| `js/niveaux.js` | Les 60 niveaux, construits étage par étage |
| `js/solutions.js` | Un tir gagnant par niveau, écrit par `tools/verifier.mjs`, pour le bouton « Montre-moi un tir » |
| `js/dessins.js`, `js/decor.js` | Fromages, rats, murailles, chapitres et leur décor, partagés avec l'accueil |
| `js/main.js` | Partie, visée, caméra, éclats |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/verifier.mjs` | Vérifie que chaque niveau tient debout et se gagne en trois étoiles |
| `tools/affiche.mjs` | Refait l'affiche de l'accueil |
| `tools/sons.py` | Refait les sons et la musique |

Trois étoiles : au plus la moitié des fromages. Un nouveau genre de fromage arrive aux niveaux 6, 11, 21 et 31, le vent au niveau 41. Après le niveau 60, les niveaux reviennent avec un fromage de moins.

Après un changement de `regles.js` ou `niveaux.js`, lancer `node tools/verifier.mjs`.

Moteur physique : planck.js 1.4.2 (MIT, `vendor/planck-LICENSE.txt`), réduit avec esbuild. Polices : Rozha One et Alegreya (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
