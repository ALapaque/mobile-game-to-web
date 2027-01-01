# Entre Chien et Loup

Un jeu de loups-garous de 5 à 16 joueurs, sur un seul téléphone. Il distribue les cartes en secret, puis se pose au milieu de la table et joue le meneur : il raconte l'histoire à voix haute, appelle les rôles la nuit et annonce les disparus le matin. Cinq histoires, sept rôles, et des amoureux en option.

| Fichier | Rôle |
| --- | --- |
| `js/regles.js` | Rôles, ordre de la nuit, morts, victoire |
| `js/recits.js` | Les histoires, toutes les phrases du narrateur et les prénoms qu'il sait dire |
| `js/narrateur.js` | Lecture de la voix, bruitages, ambiance |
| `js/prenoms.js` | La fiche d'un prénom : l'écouter, l'enregistrer au micro. Gardé sous la clé `prenoms-dits.v1`, commune avec Loup y es-tu |
| `js/dessins.js` | Maisons, cartes, décor des histoires |
| `js/village.js` | Le village en 3D : ciel, lumière, météo, caméra, boucle d'affichage |
| `js/batir.js` | Les maisons, les cinq lieux, la forêt et le loup en 3D |
| `js/formes.js` | Outils 3D : formes fusionnées et matière commune |
| `js/main.js` | Écrans et déroulement |
| `js/save.js` | Joueurs, réglages et partie en cours |
| `voix/` | La voix enregistrée, fabriquée par `tools/voix.py` |
| `tools/verifier.mjs` | Vérifie les textes, la voix et les règles |

## La voix

Elle est enregistrée d'avance et jouée par Web Audio. La synthèse vocale de Safari n'est pas utilisée : ses voix changent d'un appareil à l'autre. Un prénom absent de la liste est montré à l'écran au lieu d'être dit. Si la voix ne se charge pas, un joueur peut raconter à sa place (réglage « L'un de nous raconte »).

**Après tout changement de texte dans `js/recits.js`** : relancer `tools/voix.py` (mode d'emploi en tête du fichier), puis `node entre-chien-et-loup/tools/verifier.mjs`, qui échoue si une phrase et sa voix ne correspondent plus.

## La mise en scène

Dans `js/recits.js`, `{son secondes}` après une phrase laisse un silence de cette durée et y joue `sounds/son.mp3`. Le texte entre accolades n'est ni affiché ni dit. Les fins de phrases sont relevées par `tools/voix.py` et rangées dans `voix/index.json`. Certains sons ont aussi un effet à l'écran (`EFFETS` dans `js/main.js`). Aucune phrase dite à l'appel d'un rôle ne doit en contenir.

## Le village en 3D

Il utilise three.js (MIT), déjà présent dans `dernier-pont/vendor/`. L'accueil et les réglages permettent de choisir entre ce village et le décor en papier découpé ; les deux sont toujours tenus à jour, et la classe `d3` du `body` choisit lequel se voit.

- `main.js` demande un plan de caméra, une heure, un lieu ou l'état d'une fenêtre par `monde(…)`. `village.js` ne connaît ni les règles ni les rôles.
- Les maisons à toucher restent de vrais boutons, posés sur les maisons 3D par `accroche()`.
- Toutes les maisons sont fusionnées en un objet. Leurs lumières passent par un petit tableau (`uM`), sans rien reconstruire. Une scène demande environ 17 appels de dessin et 50 000 triangles.
- Au repos, l'affichage se limite à 30 images par seconde ; il s'arrête quand la page est cachée, en pause ou sous les règles.
- Si le téléphone ne suit pas, `surveille()` baisse la finesse, puis retire les ombres et la brume, puis rend le décor en papier. Sans WebGL, le jeu garde le décor en papier.

## Garder les secrets

- Les cartes ont toutes le même fond et la même forme, et leur ouverture le même bruit.
- La nuit, le même écran sert à tous les rôles, et rien ne fait de bruit quand on le touche.
- Si les cartes des disparus restent cachées, un rôle disparu est encore appelé, avec une attente tirée au sort. Un rôle vivant a une durée minimale tirée au sort elle aussi, et une limite.
- L'herboriste est appelé même quand ses fioles sont vides.
- Au lever du jour, la dernière fenêtre hésite toujours, même quand personne n'a disparu. La caméra s'approche de sa porte dans les deux cas.
- La nuit, la caméra garde le même cadre pour tous les rôles, et la maison choisie s'éclaire de la même façon.
- Le matin, les disparus sont annoncés dans un ordre au hasard, sans dire de quoi.

Polices : Grenze Gotisch et Grenze (SIL OFL, `fonts/OFL.txt`). Sons et voix : `sounds/CREDITS.md`.
