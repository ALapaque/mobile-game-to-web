# Casse-Carreaux

Puzzle de blocs sur un mur de 8 sur 8 : on pose trois pièces de carreaux, une ligne ou une colonne complète vole en éclats. Deux modes : sans fin, pour le record, et par chantiers, où il faut récupérer tous les carreaux d'or.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Pièces, lignes, points et donne |
| `js/chantiers.js` | Murs de départ, calculés à partir du numéro du chantier |
| `js/partie.js` | Une partie : poser, casser, gagner, perdre |
| `js/vue.js`, `js/carreaux.js` | Animations et dessins des carreaux |
| `js/decor.js` | Les trois quartiers et leurs figurines, qui surgissent à chaque ligne cassée |
| `js/main.js` | Écrans, doigt, clavier, réglages |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/essai.mjs` | Fait jouer un robot pour vérifier la difficulté |
| `tools/sons.py` | Refait les sons |

Les trois pièces données peuvent toujours toutes se poser, dans au moins un ordre, sauf quand le mur est presque plein : on reçoit alors les plus petites qui rentrent.

Points : 1 par carreau posé, puis 10, 30, 60, 100 pour 1, 2, 3 ou 4 lignes, multipliés par le combo, sans plafond. Le combo tombe après trois poses sans casse. Mur entièrement vidé : 300 de plus, et on change de quartier. Le jeu s'ouvre directement sur le dernier mode joué.

Police : Bricolage Grotesque (SIL OFL, `fonts/OFL.txt`). Sons CC0 : `sounds/CREDITS.md`.
