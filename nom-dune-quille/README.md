# Nom d'une Quille !

Quiz en équipes sur un seul téléphone, dans une fête de village. Une équipe lit la question, l'autre a une minute pour trouver neuf réponses. Chaque bonne réponse fait tomber une quille. Une dixième réponse est un piège : le chien.

- Points : 1 par quille, 3 de plus pour les neuf, 3 de moins pour le chien, jamais moins de 0 par question.
- Trois jokers par équipe, une fois par partie : points doublés, autre question, 20 secondes de plus.
- En cas d'égalité, les équipes en tête peuvent jouer la belle.

| Fichier | Rôle |
| --- | --- |
| `js/questions.js` | les questions, une par ligne |
| `js/regles.js` | tours, points, jokers, tirage (sans affichage) |
| `js/dessins.js` | quilles, chien et baraques, aussi utilisés par la page d'accueil |
| `js/fete.js` | décor qui se lève, jour qui tombe, boule, confettis |
| `js/main.js` | écrans et gestes |

Après un ajout de questions : `node nom-dune-quille/tools/verifier.mjs`. Les sons sont montés par `tools/sons.py`.
