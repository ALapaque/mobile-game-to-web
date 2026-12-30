# Poule Mouillée

Une poule en ciré traverse la route. On mise des grains, le coefficient monte à chaque voie, et on encaisse avant qu'une voiture l'arrose. Les grains sont fictifs : aucun argent réel, aucun achat.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Risques, coefficients, tirage au sort, prix des chapeaux |
| `js/dessins.js` | Tous les dessins en SVG : poule, chapeaux, véhicules, quatre lieux. Partagé avec l'accueil |
| `js/scene.js` | Route en perspective, trafic, pluie, décor qui se lève, essuie-glace |
| `js/main.js` | Partie, commandes, chapeaux, réglages |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/chances.mjs` | Vérifie que le tirage suit le risque affiché |
| `tools/affiche.mjs`, `tools/sons.py` | Refont l'affiche et les sons |

| Temps | Voies | Risque par voie | Coefficient maximal |
| --- | --- | --- | --- |
| Bruine | 24 | 1 sur 25 | ×2,66 |
| Averse | 20 | 1 sur 8 | ×14,44 |
| Déluge | 16 | 1 sur 4 | ×99,77 |
| Orage | 12 | 2 sur 5 | ×459,39 |

Le coefficient est l'inverse de la probabilité d'arriver jusque-là, arrondi vers le bas : le jeu est équitable. Chaque voie est tirée quand on avance, sans tenir compte de la mise ni des tours d'avant, et le résultat est enregistré avant l'animation. Une traversée interrompue est encaissée à la voie atteinte. À sec, le joueur reçoit 500 grains.

`?essai` dans l'adresse expose `window.jeu` pour les tests. Polices : Titan One et Rubik (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
