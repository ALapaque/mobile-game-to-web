# Panier Percé

Basket au doigt : on tire le ballon en arrière, on vise, on lâche, et il saute de panier en panier en grimpant une façade jusqu'au panier doré. Quand il tombe, un pigeon le rapporte, trois fois au plus. Un panier sans toucher l'arceau (« ficelle ») rapporte plus, et trois de suite font revenir un pigeon. Les plumes ramassées en vol achètent d'autres ballons. Un mode sans fin garde le record.

Nouveautés au fil des niveaux : paniers qui se promènent (4), planches (7), barres (11), paniers qui montent et descendent (15), filets percés qui lâchent le ballon au bout de 4 secondes (19), barres qui tournent (25).

À chaque panier, un morceau de décor se déplie du mur. Six étages, un tous les dix niveaux.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Physique du ballon, partagée par le jeu et le robot |
| `js/niveaux.js` | Fabrique les niveaux à partir de leur numéro, les mêmes pour tous |
| `js/decor.js` | Les six étages, leurs dessins et le pigeon |
| `js/ballons.js` | Les huit ballons et leur prix |
| `js/vue.js` | Dessin du terrain, particules |
| `js/main.js` | Partie, toucher, clavier, écrans |
| `js/save.js`, `js/audio.js` | Progression locale, sons |
| `tools/verifier.mjs` | Essaie des centaines de tirs par panier et signale ceux qui sont infaisables (environ une minute) |
| `tools/sons.py` | Refait les sons |

Changer `regles.js` ou `niveaux.js` change les niveaux de tout le monde : relancer `node panier-perce/tools/verifier.mjs`.

Police : Anybody (SIL OFL, `fonts/OFL.txt`). Sons : `sounds/CREDITS.md`.
