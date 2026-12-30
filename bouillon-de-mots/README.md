# Bouillon de Mots

Jeu de lettres : on relie du doigt les pâtes alphabet d'un bol de soupe pour trouver les mots d'une petite grille croisée. 200 niveaux, une soupe différente tous les dix niveaux. Un mot juste absent de la grille rapporte des croûtons, qui paient les indices.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Lire un niveau, juger un mot, choisir la case d'un indice |
| `js/niveaux.js` | Les 200 niveaux, écrits par `tools/niveaux.mjs` |
| `js/mots.js` | Les mots acceptés en bonus, écrits par le même outil |
| `js/bol.js` | La surface de la soupe : ondes et reflets |
| `js/cuisine.js` | Les vingt soupes, leurs garnitures, les lettres en pâte |
| `js/convives.js` | Les légumes et la souris qui surgissent autour du bol, mot après mot |
| `js/vue.js` | Mise en page et dessin, sur canvas |
| `js/main.js` | Partie, toucher, réglages, carnet de soupes |
| `js/save.js`, `js/audio.js` | Progression locale, sons |

Après le niveau 200, les niveaux 61 à 200 reviennent, lettres mélangées.

## Refaire les niveaux

```
python3 -I tools/mots.py Lexique383.txt index.aff index.dic mots.json
node tools/niveaux.mjs mots.json js
```

`Lexique383.txt` vient du paquet PyPI `pylexique` 1.5.1, `index.aff` et `index.dic` du paquet npm `dictionary-fr` 3.0.0. `tools/non.txt` liste les mots écartés des grilles (crus, tristes, ambigus) ; ils restent acceptés en bonus.

## Licences des données

- `js/niveaux.js` : mots choisis d'après [Lexique 3.83](http://www.lexique.org) de Boris New et Christophe Pallier, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Modifications : mots triés, puis disposés en grilles.
- `js/mots.js` : mots tirés du dictionnaire orthographique français 7.5 d'Olivier R. et de ses contributeurs ([Grammalecte](https://grammalecte.net)), [MPL 2.0](https://www.mozilla.org/MPL/2.0/).
- Police Fredoka : SIL OFL, `fonts/OFL.txt`. Sons CC0 : `sounds/CREDITS.md`.
