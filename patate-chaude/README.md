# Patate Chaude

Le jeu de la bombe, à plusieurs sur un seul téléphone : on dit un mot du thème et on passe la patate avant qu'elle explose. De 2 à 12 joueurs. Nom, dessins, sons et textes originaux : ne pas les rapprocher d'un jeu de marque, le site est public.

| Fichier | Rôle |
| --- | --- |
| `js/themes.js` | Thèmes par catégorie, consignes tordues et gages |
| `js/regles.js` | Mèche, tirages, purées. Aucun affichage |
| `js/dessins.js` | Tous les dessins, partagés avec l'accueil |
| `js/main.js` | Écrans et déroulé |
| `js/save.js`, `js/audio.js` | Joueurs et partie en cours (clé `patate-chaude.v1`, à ne jamais changer), sons |
| `tools/verifier.mjs` | Vérifie les thèmes et les règles, à lancer après un ajout |
| `tools/sons.py` | Refait les sons |

- La durée de la mèche est tirée au hasard et jamais affichée. La couleur et le tic-tac s'emballent par paliers, mais la patate explose avant d'être rouge trois fois sur dix, et le tic-tac s'arrête parfois pour rien.
- Pendant que la mèche brûle, aucun bouton ne répond à un simple toucher : la main qui passe le téléphone ne doit rien arrêter. Pour éteindre, on maintient.
- Écran verrouillé ou application quittée : la mèche s'éteint et la manche repart, avec le même thème.
- Celui qui tenait la patate prend une purée et commence la manche suivante. Le premier à 2, 3 ou 5 purées perd et reçoit un gage.
- Une consigne tordue s'ajoute de temps en temps, à partir de la troisième manche.

Polices : Rammetto One et Lexend (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
