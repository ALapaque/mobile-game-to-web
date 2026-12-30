# Bric-à-Broc

Une boîte à musique. Seize objets de brocante, chacun avec sa partie : on les pose sur l'étal (sept places) et le morceau se construit. Trois ambiances (Matin, Bal, Minuit), neuf trios secrets, enregistrement et partage par lien.

| Fichier | Rôle |
| --- | --- |
| `js/musique.js` | les partitions des trois ambiances, en texte |
| `js/moteur.js` | le métronome et le mélange des sons (Web Audio) |
| `js/banque.js` | place de chaque échantillon dans `sounds/`, écrit par `tools/sons.py` |
| `js/objets.js` | dessins des objets et leur geste sur une note |
| `js/decor.js` | la place du village, qui se lève objet par objet |
| `js/secrets.js` | les trios et leurs devinettes |
| `js/save.js` | sauvegarde (`bric-a-broc.v1`, clé à ne jamais changer) et lien de partage |
| `js/main.js` | la page, le doigt, l'enregistrement, l'animation |

Un état de la scène s'écrit `194e-f-.0.-` : les sept places, les objets muets, le solo. Un morceau est une suite d'états datés en pas. Changer l'ordre de `OBJETS` casserait les morceaux déjà enregistrés ou envoyés.

Outils : `node tools/verifier.mjs` contrôle les partitions (longueurs, accords, frottements), `node tools/mesurer.mjs` mesure les niveaux, `python3 tools/sons.py` refait les sons, `node tools/affiche.mjs` refait l'affiche.
