# Croûte que Croûte

Jeu de dessin et de bluff sur un seul téléphone, de 3 à 10 joueurs. Tout le monde peint le même tableau, un trait chacun son tour. Un joueur, le faussaire, ne connaît que le thème. On vote, puis on presse le tube du suspect : peinture ou dentifrice.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Tirage, tours, points, simplification et tracé des traits |
| `js/mots.js` | Les mots, par thème |
| `js/dessins.js` | Tubes, tableaux d'exposition, étagère, marteau, jet |
| `js/main.js` | Écrans, dessin au doigt, vote, partage de l'image |
| `js/save.js`, `js/audio.js` | Joueurs, partie en cours et 12 derniers tableaux ; sons |
| `tools/verifier.mjs` | Vérifie mots, tirage, traits et points : à lancer après un ajout de mots |

Ce qui ne doit pas changer :

- **Rien ne trahit le faussaire.** Mêmes écrans, sons et textes pour tous. Son nom et l'ordre des tours sont tirés sans lien, donc il peut commencer. L'étagère ne se remplit que d'après ce qui est public. Le mot n'est dans la page que pendant l'appui.
- **La peinture reste sous le doigt.** Les traits sont gardés sur une feuille de 1000 × 1200, calculés depuis le cadre réel de `#papier`, relu à chaque trait. Pas de bordure ni de transformation sur `#papier`.

Points : 2 par artiste si le faussaire est pris et ne trouve pas le mot, sinon 3 pour le faussaire.

Polices : Knewave et Hanken Grotesk (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
