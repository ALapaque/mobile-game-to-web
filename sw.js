// Jeux hors ligne : tout est mis en cache à l'installation.
// Au déploiement, tools/version.mjs remplace null par { version, files: { fichier: empreinte } }. Tout changement du site donne donc
// un nouveau sw.js. Il prépare son propre cache pendant qu'on joue, puis attend que le joueur accepte (js/maj.js) ou ferme l'app.
const BUILD = null;
const CACHE = 'jeux-' + (BUILD ? BUILD.version : 'dev'), HASHES = 'empreintes.json';
const under = (dir, files) => files.map(f => dir + f);
const FILES = [
  './', 'manifest.webmanifest', 'css/accueil.css', 'js/accueil.js', 'js/decor.js', 'css/installer.css', 'js/installer.js', 'js/rideau.js', 'js/maj.js', 'js/reseau.js', 'js/glisser.js', 'js/sauvegarde.js', 'js/scores.js', 'images/dernier-pont.jpg', 'images/gelees-pressees.jpg', 'images/bar-a-sirops.jpg',
  ...under('images/decor/', ['pont', 'mesure', 'carreaux', 'gelees', 'mouton', 'taupe', 'sirops', 'carpes', 'nains', 'filou', 'anneaux', 'epingles', 'bouillon', 'panier', 'bazar', 'broc', 'famille', 'nuage', 'foot', 'bahut', 'fete', 'tapis', 'fronde', 'pignon', 'poule', 'pic', 'froid'].map(f => f + '.webp')),
  ...under('icons/', ['icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-180.png']),
  ...under('dernier-pont/', ['', 'css/style.css', 'icons/icon-192.png',
    'js/main.js', 'js/sim.js', 'js/data.js', 'js/view.js', 'js/models.js', 'js/scenery.js', 'js/particles.js', 'js/feedback.js', 'js/text.js', 'js/sounds.js', 'js/save.js', 'js/audio.js',
    'sounds/effets.mp3', 'sounds/musique.mp3', 'sounds/boss.mp3', 'vendor/three.module.min.js', 'vendor/three.core.min.js',
    'fonts/bungee.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-800.woff2']),
  ...under('chats-perches/', ['', 'css/style.css', 'fonts/grandstander.woff2',
    'js/main.js', 'js/regles.js', 'js/niveaux.js', 'js/save.js', 'js/chat.js', 'js/toits.js', 'js/audio.js',
    'sounds/surgit.mp3', 'sounds/volet.mp3', 'sounds/loquet.mp3', 'sounds/miaou1.mp3', 'sounds/miaou2.mp3', 'sounds/miaou3.mp3', 'sounds/feulement.mp3', 'sounds/gagne.mp3', 'sounds/perdu.mp3']),
  ...under('casse-carreaux/', ['', 'css/style.css', 'fonts/bricolage.woff2',
    'js/main.js', 'js/partie.js', 'js/regles.js', 'js/chantiers.js', 'js/carreaux.js', 'js/vue.js', 'js/decor.js', 'js/save.js', 'js/audio.js',
    'sounds/pose1.mp3', 'sounds/pose2.mp3', 'sounds/pose3.mp3', 'sounds/prise.mp3', 'sounds/refus.mp3', 'sounds/casse1.mp3', 'sounds/casse2.mp3', 'sounds/note.mp3', 'sounds/surgit.mp3', 'sounds/or.mp3', 'sounds/gagne.mp3', 'sounds/perdu.mp3']),
  ...under('gelees-pressees/', ['', 'css/style.css', 'css/decor.css', 'fonts/shrikhand.woff2', 'fonts/bricolage.woff2',
    'js/main.js', 'js/regles.js', 'js/niveaux.js', 'js/dessin.js', 'js/decor.js', 'js/save.js', 'js/audio.js',
    'sounds/surgit.mp3', 'sounds/prend.mp3', 'sounds/choc.mp3', 'sounds/sort.mp3', 'sounds/note.mp3', 'sounds/craque.mp3', 'sounds/miam.mp3', 'sounds/tic.mp3', 'sounds/gagne.mp3', 'sounds/perdu.mp3']),
  ...under('drole-de-mouton/', ['', 'css/style.css', 'fonts/chango.woff2', 'fonts/gabarito.woff2', 'js/main.js', 'js/regles.js', 'js/mots.js', 'js/dessins.js', 'js/pre.js', 'js/save.js', 'js/audio.js', 'sounds/surgit.mp3', 'sounds/note.mp3', 'sounds/pepie.mp3', 'sounds/bele1.mp3', 'sounds/bele2.mp3', 'sounds/bele3.mp3', 'sounds/ciseaux.mp3', 'sounds/cloche.mp3', 'sounds/debut.mp3', 'sounds/gagne.mp3', 'sounds/grillons.mp3', 'sounds/laine.mp3', 'sounds/loup.mp3', 'sounds/oiseaux.mp3', 'sounds/pop.mp3', 'sounds/rate.mp3', 'sounds/renard.mp3', 'sounds/roulement.mp3', 'sounds/tambour.mp3', 'sounds/touche.mp3']),
  ...under('croute-que-croute/', ['', 'css/style.css', 'fonts/knewave.woff2', 'fonts/hanken.woff2',
    'js/main.js', 'js/regles.js', 'js/mots.js', 'js/dessins.js', 'js/save.js', 'js/audio.js',
    ...['cloche', 'gagne', 'pop', 'rate', 'surgit', 'touche', 'tambour', 'debut'].map(f => `sounds/${f}.mp3`)]),
  ...under('entre-chien-et-loup/', ['', 'css/style.css', 'fonts/grenze-gotisch.woff2', 'fonts/grenze.woff2', 'js/main.js', 'js/regles.js', 'js/recits.js', 'js/dessins.js', 'js/narrateur.js', 'js/prenoms.js', 'js/save.js', 'js/village.js', 'js/batir.js', 'js/formes.js', 'voix/index.json', 'voix/voix.bin',
    'sounds/brindille.mp3', 'sounds/casse.mp3', 'sounds/chouette.mp3', 'sounds/chouette2.mp3', 'sounds/cloche.mp3', 'sounds/clous.mp3', 'sounds/coeur.mp3', 'sounds/coq.mp3', 'sounds/corbeau.mp3', 'sounds/douze.mp3', 'sounds/feu.mp3', 'sounds/foule.mp3', 'sounds/gagne.mp3', 'sounds/glas.mp3', 'sounds/grillons.mp3', 'sounds/grince.mp3', 'sounds/grogne.mp3', 'sounds/horloge.mp3', 'sounds/hurle.mp3', 'sounds/lueur.mp3', 'sounds/m_aube.mp3', 'sounds/m_conte.mp3', 'sounds/m_nuit.mp3', 'sounds/m_verdict.mp3', 'sounds/neige.mp3', 'sounds/orage.mp3', 'sounds/page.mp3', 'sounds/pas.mp3', 'sounds/peur.mp3', 'sounds/pluie.mp3', 'sounds/porte.mp3', 'sounds/ronfle.mp3', 'sounds/roulement.mp3', 'sounds/souffle.mp3', 'sounds/tambour.mp3', 'sounds/tir.mp3', 'sounds/touche.mp3', 'sounds/vaisselle.mp3', 'sounds/vent.mp3', 'sounds/violon.mp3', 'sounds/volet.mp3']),
  ...under('loup-y-es-tu/', ['', 'css/style.css', 'js/liaison.js', 'js/lieux.js', 'js/main.js', 'js/papiers.js', 'js/recits.js', 'js/save.js', 'js/temps.js', 'js/voix.js', 'vendor/qrcode.js', 'voix/index.json', 'voix/voix.bin', 'sounds/corne.mp3', 'sounds/sifflet.mp3']),
  ...under('taupe-secret/', ['', 'css/style.css', 'fonts/saira-stencil.woff2', 'fonts/sofia-semi.woff2', 'js/main.js', 'js/regles.js', 'js/lieux.js', 'js/dessins.js', 'js/save.js', 'js/audio.js', 'sounds/alarme.mp3', 'sounds/creuse.mp3', 'sounds/debut.mp3', 'sounds/enveloppe.mp3', 'sounds/gagne.mp3', 'sounds/lampe.mp3', 'sounds/pop.mp3', 'sounds/rate.mp3', 'sounds/roulement.mp3', 'sounds/surgit.mp3', 'sounds/tampon.mp3', 'sounds/tic.mp3', 'sounds/touche.mp3']),
  ...under('nom-dune-quille/', ['', 'css/style.css', 'fonts/londrina-400.woff2', 'fonts/londrina-900.woff2', 'fonts/signika.woff2',
    'js/audio.js', 'js/dessins.js', 'js/fete.js', 'js/main.js', 'js/questions.js', 'js/regles.js', 'js/save.js',
    'sounds/aboie.mp3', 'sounds/bof.mp3', 'sounds/carton.mp3', 'sounds/cloche.mp3', 'sounds/depart.mp3', 'sounds/foule.mp3', 'sounds/gagne.mp3', 'sounds/joker.mp3', 'sounds/quille1.mp3', 'sounds/quille2.mp3', 'sounds/quille3.mp3', 'sounds/releve.mp3', 'sounds/roule.mp3', 'sounds/surgit.mp3', 'sounds/tic.mp3', 'sounds/touche.mp3']),
  ...under('bar-a-sirops/', ['', 'css/style.css', 'fonts/shrikhand.woff2', 'fonts/bricolage.woff2',
    'js/main.js', 'js/regles.js', 'js/niveaux.js', 'js/dessin.js', 'js/decor.js', 'js/save.js', 'js/audio.js',
    'sounds/surgit.mp3', 'sounds/mouette.mp3', 'sounds/feu.mp3', 'sounds/verse.mp3', 'sounds/verre.mp3', 'sounds/glacons.mp3', 'sounds/bulle.mp3', 'sounds/bouchon.mp3', 'sounds/servi.mp3', 'sounds/gagne.mp3', 'sounds/non.mp3']),
  'images/carpe-duo.jpg',
  ...under('carpe-duo/', ['', 'css/style.css', 'fonts/kaisei-decol-700.woff2', 'fonts/zen-maru-700.woff2',
    'js/main.js', 'js/regles.js', 'js/figures.js', 'js/dessins.js', 'js/carpes.js', 'js/etang.js', 'js/jardin.js', 'js/table.js', 'js/save.js', 'js/audio.js',
    'sounds/prend.mp3', 'sounds/clac.mp3', 'sounds/coince.mp3', 'sounds/melange.mp3', 'sounds/pose.mp3', 'sounds/retour.mp3', 'sounds/plouf.mp3', 'sounds/miam.mp3', 'sounds/surgit.mp3', 'sounds/coa.mp3', 'sounds/coin.mp3', 'sounds/grillon.mp3', 'sounds/harpe.mp3', 'sounds/gagne.mp3', 'sounds/arrive.mp3', 'sounds/musique.mp3']),
  'images/nain-porte-quoi.jpg',
  ...under('nain-porte-quoi/', ['', 'css/style.css', 'fonts/overpass-700.woff2', 'fonts/overpass-900.woff2',
    'js/main.js', 'js/sim.js', 'js/data.js', 'js/campeurs.js', 'js/nains.js', 'js/decor.js', 'js/monde.js', 'js/texte.js', 'js/vue.js', 'js/save.js', 'js/audio.js', 'js/sounds.js',
    'sounds/effets.mp3', 'sounds/route.mp3', 'sounds/theme.mp3', 'sounds/boss.mp3', 'sounds/camping.mp3']),
  'images/cours-filou.jpg',
  ...under('cours-filou/', ['', 'css/style.css', 'fonts/shrikhand.woff2', 'fonts/sansita-700.woff2', 'fonts/sansita-800.woff2',
    'js/main.js', 'js/sim.js', 'js/data.js', 'js/forme.js', 'js/filou.js', 'js/decor.js', 'js/monde.js', 'js/vue.js', 'js/save.js', 'js/audio.js', 'js/sounds.js',
    'sounds/effets.mp3', 'sounds/pompe.mp3', 'sounds/theme.mp3']),
  'images/anneaux-siffleurs.jpg',
  ...under('anneaux-siffleurs/', ['', 'css/style.css', 'fonts/bagel.woff2', 'fonts/outfit.woff2',
    'js/main.js', 'js/regles.js', 'js/niveaux.js', 'js/dessin.js', 'js/jardin.js', 'js/save.js', 'js/audio.js',
    'sounds/bute.mp3', 'sounds/coupe.mp3', 'sounds/cran.mp3', 'sounds/eclot.mp3', 'sounds/file.mp3', 'sounds/gagne.mp3', 'sounds/note.mp3', 'sounds/ouvre.mp3', 'sounds/perdu.mp3', 'sounds/pousse.mp3', 'sounds/reveil.mp3', 'sounds/siffle.mp3']),
  'images/quatre-epingles.jpg',
  ...under('quatre-epingles/', ['', 'css/jeu.css', 'fonts/sansita-swashed-700.woff2', 'fonts/sansita-700.woff2',
    'jeu/main.js', 'jeu/regles.js', 'jeu/patrons.js', 'jeu/niveaux.js', 'jeu/dessin.js', 'jeu/monde.js', 'jeu/decor.js', 'jeu/save.js', 'jeu/audio.js',
    'sounds/pince.mp3', 'sounds/tire.mp3', 'sounds/bute.mp3', 'sounds/plante.mp3', 'sounds/bouton.mp3', 'sounds/tissu.mp3', 'sounds/cintre.mp3', 'sounds/casse.mp3', 'sounds/gagne.mp3', 'sounds/perdu.mp3']),
  ...under('compte-de-fees/', ['', 'css/livre.css', 'css/style.css', 'fonts/grenze-gotisch.woff2', 'fonts/grenze-600.woff2',
    'js/main.js', 'js/regles.js', 'js/niveaux.js', 'js/decor.js', 'js/save.js', 'js/audio.js',
    'sounds/prend.mp3', 'sounds/pose.mp3', 'sounds/rend.mp3', 'sounds/faux.mp3', 'sounds/note.mp3', 'sounds/surgit.mp3', 'sounds/fee.mp3', 'sounds/gagne.mp3', 'sounds/page.mp3']),
  'images/bouillon-de-mots.jpg',
  ...under('bouillon-de-mots/', ['', 'css/style.css', 'fonts/fredoka.woff2',
    'js/audio.js', 'js/bol.js', 'js/convives.js', 'js/cuisine.js', 'js/main.js', 'js/mots.js', 'js/niveaux.js', 'js/regles.js', 'js/save.js', 'js/vue.js',
    'sounds/bonus.mp3', 'sounds/deja.mp3', 'sounds/gagne.mp3', 'sounds/goutte.mp3', 'sounds/indice.mp3', 'sounds/melange.mp3', 'sounds/mot.mp3', 'sounds/musique.mp3', 'sounds/note.mp3', 'sounds/pose.mp3', 'sounds/rate.mp3', 'sounds/surgit.mp3']),
  'images/panier-perce.jpg',
  ...under('panier-perce/', ['', 'css/style.css', 'fonts/anybody.woff2',
    'js/main.js', 'js/regles.js', 'js/niveaux.js', 'js/decor.js', 'js/ballons.js', 'js/vue.js', 'js/save.js', 'js/audio.js',
    'sounds/filet.mp3', 'sounds/rebond.mp3', 'sounds/arceau.mp3', 'sounds/planche.mp3', 'sounds/barre.mp3', 'sounds/tire.mp3', 'sounds/dechire.mp3', 'sounds/surgit.mp3', 'sounds/plume.mp3', 'sounds/note.mp3', 'sounds/pigeon.mp3', 'sounds/vol.mp3', 'sounds/gagne.mp3', 'sounds/perdu.mp3']),
  'images/sacre-bazar.jpg',
  ...under('sacre-bazar/', ['', 'css/style.css', 'fonts/boogaloo.woff2',
    'js/main.js', 'js/regles.js', 'js/objets.js', 'js/decor.js', 'js/save.js', 'js/audio.js',
    'sounds/prend.mp3', 'sounds/pose.mp3', 'sounds/crochet.mp3', 'sounds/tombe.mp3', 'sounds/non.mp3', 'sounds/note.mp3', 'sounds/surgit.mp3', 'sounds/cavale.mp3', 'sounds/chute.mp3', 'sounds/carton.mp3', 'sounds/porte.mp3', 'sounds/claque.mp3', 'sounds/gagne.mp3', 'sounds/ronfle.mp3']),
  'images/bric-et-broc.jpg',
  ...under('bric-et-broc/', ['', 'css/style.css', 'fonts/caprasimo.woff2', 'fonts/rethink-700.woff2',
    'js/audio.js', 'js/decor.js', 'js/main.js', 'js/objets.js', 'js/regles.js', 'js/save.js',
    'sounds/ailes.mp3', 'sounds/carton.mp3', 'sounds/colle.mp3', 'sounds/cui.mp3', 'sounds/fusion.mp3', 'sounds/gagne.mp3', 'sounds/merci.mp3', 'sounds/note.mp3', 'sounds/pose.mp3', 'sounds/prend.mp3', 'sounds/refus.mp3', 'sounds/rideau.mp3', 'sounds/sort.mp3', 'sounds/surgit.mp3', 'sounds/vend.mp3']),
  ...under('reunion-de-famille/', ['', 'css/style.css', 'fonts/asap-600.woff2', 'fonts/asap-700.woff2', 'fonts/ranchers.woff2',
    'js/audio.js', 'js/decor.js', 'js/main.js', 'js/niveaux.js', 'js/regles.js', 'js/save.js',
    'sounds/assis.mp3', 'sounds/faux.mp3', 'sounds/gagne.mp3', 'sounds/melange.mp3', 'sounds/nappe.mp3', 'sounds/note.mp3', 'sounds/perdu.mp3', 'sounds/photo.mp3', 'sounds/pose.mp3', 'sounds/prend.mp3', 'sounds/retourne.mp3', 'sounds/surgit.mp3', 'sounds/tire.mp3', 'sounds/verre.mp3']),
  'images/petit-nuage.jpg',
  ...under('petit-nuage/', ['', 'css/style.css', 'fonts/modak.woff2', 'fonts/baloo.woff2',
    'js/main.js', 'js/nuage.js', 'js/dessins.js', 'js/maison.js', 'js/jeux.js', 'js/save.js', 'js/audio.js',
    'sounds/aie.mp3', 'sounds/baille.mp3', 'sounds/boing.mp3', 'sounds/caisse.mp3', 'sounds/content.mp3', 'sounds/douche.mp3', 'sounds/eclair.mp3', 'sounds/gloup.mp3', 'sounds/goutte.mp3', 'sounds/lampe.mp3', 'sounds/miam.mp3', 'sounds/mousse.mp3', 'sounds/musique.mp3', 'sounds/niveau.mp3', 'sounds/non.mp3', 'sounds/note.mp3', 'sounds/perdu.mp3', 'sounds/pop.mp3', 'sounds/rideau.mp3', 'sounds/ronfle.mp3', 'sounds/surgit.mp3', 'sounds/tissu.mp3', 'sounds/triste.mp3', 'sounds/vent.mp3', 'sounds/voix1.mp3', 'sounds/voix2.mp3', 'sounds/voix3.mp3']),
  'images/pied-de-poule.jpg',
  ...under('pied-de-poule/', ['', 'css/style.css', 'fonts/asap-700.woff2', 'fonts/asap-800.woff2', 'fonts/bowlby.woff2',
    'js/audio.js', 'js/forme.js', 'js/lieux.js', 'js/main.js', 'js/matchs.js', 'js/poules.js', 'js/regles.js', 'js/save.js', 'js/sounds.js', 'js/vue.js',
    'sounds/effets.mp3', 'sounds/marche.mp3', 'sounds/theme.mp3']),
  'images/tohu-bahut.jpg',
  ...under('tohu-bahut/', ['', 'css/style.css', 'fonts/caprasimo.woff2', 'fonts/figtree.woff2',
    'js/main.js', 'js/moteur.js', 'js/musique.js', 'js/banque.js', 'js/objets.js', 'js/decor.js', 'js/secrets.js', 'js/save.js',
    ...['valise', 'seau', 'reveil', 'livre', 'bonbonne', 'machine', 'radio', 'lampe', 'theiere', 'arrosoir', 'gramophone', 'boule', 'poupee', 'portrait', 'nain', 'coucou'].map(f => `sounds/${f}.mp3`)]),
  'images/bouquet-final.jpg',
  ...under('bouquet-final/', ['', 'css/fete.css', 'css/style.css', 'fonts/ranchers.woff2', 'fonts/signika.woff2',
    'js/main.js', 'js/regles.js', 'js/partie.js', 'js/dessins.js', 'js/decor.js', 'js/feux.js', 'js/save.js', 'js/audio.js',
    'sounds/boum.mp3', 'sounds/caisse.mp3', 'sounds/compte.mp3', 'sounds/crepite.mp3', 'sounds/fois.mp3', 'sounds/foule.mp3', 'sounds/gagne.mp3', 'sounds/glisse.mp3', 'sounds/gros.mp3', 'sounds/melange.mp3', 'sounds/multi.mp3', 'sounds/perdu.mp3', 'sounds/pose.mp3', 'sounds/prend.mp3', 'sounds/refus.mp3', 'sounds/siffle.mp3', 'sounds/surgit.mp3']),
  'images/tapis-volant.jpg',
  ...under('tapis-volant/', ['', 'css/style.css', 'fonts/rakkas.woff2', 'fonts/readex.woff2',
    'js/main.js', 'js/liaison.js', 'js/table.js', 'js/poker.js', 'js/blackjack.js', 'js/bots.js', 'js/regles.js', 'js/dessins.js', 'js/save.js', 'js/audio.js',
    ...['carte', 'tourne', 'jeton', 'ramasse', 'toc', 'passe', 'melange', 'tour', 'surgit', 'vent', 'mot', 'gagne', 'perdu', 'tapis'].map(f => `sounds/${f}.mp3`)]),
  ...under('croque-notes/', ['', 'css/scene.css', 'css/style.css', 'fonts/caprasimo.woff2', 'fonts/albert-sans.woff2',
    'js/main.js', 'js/morceaux.js', 'js/actuels.js', 'js/partition.js', 'js/piste.js', 'js/scene.js', 'js/audio.js', 'js/sons.js', 'js/sons-electrique.js', 'js/save.js', 'sounds/orchestre.mp3', 'sounds/electrique.mp3']),
  'images/saute-mesure.jpg',
  ...under('saute-mesure/', ['', 'css/style.css', 'fonts/dela.woff2', 'fonts/familjen.woff2',
    'js/main.js', 'js/regles.js', 'js/morceaux.js', 'js/dessins.js', 'js/vue.js', 'js/save.js', 'js/audio.js', 'js/sons.js',
    ...['defile', 'balcons', 'clochettes', 'valse', 'orgues', 'final', 'effets'].map(f => `sounds/${f}.mp3`)]),
  'images/vent-de-fronde.jpg',
  ...under('poule-mouillee/', ['', 'css/style.css', 'fonts/rubik.woff2', 'fonts/titan.woff2',
    'js/audio.js', 'js/dessins.js', 'js/main.js', 'js/regles.js', 'js/save.js', 'js/scene.js',
    'sounds/arrose.mp3', 'sounds/barriere.mp3', 'sounds/caquete.mp3', 'sounds/caquete2.mp3', 'sounds/content.mp3', 'sounds/essuie.mp3', 'sounds/freine.mp3', 'sounds/gagne.mp3', 'sounds/grains.mp3', 'sounds/klaxon1.mp3', 'sounds/klaxon2.mp3', 'sounds/musique.mp3', 'sounds/note.mp3', 'sounds/parapluie.mp3', 'sounds/pluie.mp3', 'sounds/pose.mp3', 'sounds/saut.mp3', 'sounds/surgit.mp3', 'sounds/tonnerre.mp3', 'sounds/touche.mp3']),
  'images/poule-mouillee.jpg',
  ...under('vent-de-fronde/', ['', 'css/style.css', 'fonts/rozha.woff2', 'fonts/alegreya-700.woff2', 'vendor/planck.min.js',
    'js/main.js', 'js/regles.js', 'js/niveaux.js', 'js/solutions.js', 'js/dessins.js', 'js/decor.js', 'js/save.js', 'js/audio.js',
    'sounds/tend.mp3', 'sounds/lache.mp3', 'sounds/bois.mp3', 'sounds/bois2.mp3', 'sounds/pierre.mp3', 'sounds/verre.mp3', 'sounds/sol.mp3', 'sounds/boum.mp3', 'sounds/rat.mp3', 'sounds/ouste.mp3', 'sounds/coupe.mp3', 'sounds/fonce.mp3', 'sounds/surgit.mp3', 'sounds/note.mp3', 'sounds/saute.mp3', 'sounds/gagne.mp3', 'sounds/perdu.mp3', 'sounds/musique.mp3']),
  'images/froid-de-canard.jpg',
  ...under('froid-de-canard/', ['', 'css/style.css', 'fonts/galindo.woff2', 'fonts/cabin-600.woff2', 'fonts/cabin-700.woff2',
    'js/main.js', 'js/sim.js', 'js/data.js', 'js/carte.js', 'js/modeles.js', 'js/vue.js', 'js/save.js', 'js/audio.js', 'js/sounds.js',
    'sounds/effets.mp3', 'sounds/doux.mp3', 'sounds/theme.mp3', 'sounds/general.mp3']),
  'images/tombe-a-pic.jpg',
  ...under('tombe-a-pic/', ['', 'css/style.css', 'fonts/chelsea.woff2', 'fonts/livvic-600.woff2',
    'js/main.js', 'js/regles.js', 'js/dessins.js', 'js/vue.js', 'js/save.js', 'js/audio.js',
    'sounds/bouge.mp3', 'sounds/copeaux.mp3', 'sounds/gagne.mp3', 'sounds/gland.mp3', 'sounds/musique.mp3', 'sounds/nid.mp3', 'sounds/note.mp3', 'sounds/perdu.mp3', 'sounds/pose.mp3', 'sounds/saison.mp3', 'sounds/surgit.mp3', 'sounds/toc.mp3', 'sounds/tombe.mp3', 'sounds/tourne.mp3', 'sounds/vol.mp3']),
  'images/pignon-sur-rue.jpg',
  ...under('pignon-sur-rue/', ['', 'css/style.css', 'fonts/gorditas.woff2', 'fonts/overlock-700.woff2', 'fonts/overlock-900.woff2',
    'js/main.js', 'js/regles.js', 'js/quartiers.js', 'js/dessins.js', 'js/vue.js', 'js/save.js', 'js/audio.js',
    'sounds/gel.mp3', 'sounds/vent.mp3', 'sounds/caisse.mp3', 'sounds/cloche.mp3', 'sounds/gagne.mp3', 'sounds/grince.mp3', 'sounds/grue.mp3', 'sounds/jeton.mp3', 'sounds/lache.mp3', 'sounds/marteau.mp3', 'sounds/musique.mp3', 'sounds/note.mp3', 'sounds/parapluie.mp3', 'sounds/perdu.mp3', 'sounds/pose.mp3', 'sounds/surgit.mp3', 'sounds/toit.mp3', 'sounds/tombe.mp3']),
  ...under('portrait-crache/', ['', 'css/style.css', 'fonts/oi.woff2', 'fonts/onest.woff2', 'fonts/young-serif.woff2', 'js/audio.js', 'js/dessins.js', 'js/main.js', 'js/musee.js', 'js/questions.js', 'js/regles.js', 'js/save.js', 'sounds/avale.mp3', 'sounds/bravo.mp3', 'sounds/choix.mp3', 'sounds/crache.mp3', 'sounds/fin.mp3', 'sounds/note.mp3', 'sounds/oh.mp3', 'sounds/page.mp3', 'sounds/plaf1.mp3', 'sounds/plaf2.mp3', 'sounds/plaf3.mp3', 'sounds/rire.mp3', 'sounds/roulement.mp3', 'sounds/surgit.mp3', 'sounds/touche.mp3']),
  ...under('mauvais-quart-dheure/', ['', 'css/style.css', 'fonts/fell.woff2', 'modele/malemort.bin', 'modele/calme.webp', 'modele/crie.webp',
    'js/main.js', 'js/regles.js', 'js/textes.js', 'js/dessins.js', 'js/son.js', 'js/save.js', 'js/hote.js', 'js/malemort.js', 'voix/index.json', 'voix/voix.bin',
    ...['clochette', 'coeur', 'coin', 'coup', 'coups', 'cri', 'de', 'eteint', 'gagne', 'grince', 'grogne', 'haleine', 'lourds', 'm_couloir', 'm_menuet', 'm_panique', 'murmures', 'ongles', 'part', 'pas', 'porte', 'rampe', 'surgit', 'tic', 'touche', 'trouve', 'vaisselle'].map(f => `sounds/${f}.mp3`)]),
  ...under('patate-chaude/', ['', 'css/style.css', 'fonts/rammetto.woff2', 'fonts/lexend.woff2',
    'js/main.js', 'js/themes.js', 'js/regles.js', 'js/dessins.js', 'js/save.js', 'js/audio.js',
    'sounds/allume.mp3', 'sounds/boum.mp3', 'sounds/couic.mp3', 'sounds/debut.mp3', 'sounds/flac.mp3', 'sounds/gagne.mp3', 'sounds/meche.mp3', 'sounds/pop.mp3', 'sounds/siffle.mp3', 'sounds/surgit.mp3', 'sounds/tic.mp3', 'sounds/toc.mp3', 'sounds/touche.mp3']),
  ...under('bonne-ecole/', ['', 'css/style.css', 'fonts/atkinson.woff2', 'fonts/atkinson-italic.woff2', 'fonts/gabarito.woff2', 'fonts/playwrite-fr.woff2',
    ...['chapitres', 'construire', 'dessins', 'exos', 'fete', 'geo', 'hasard', 'main', 'pince', 'progres', 'rappel', 'save', 'schemas', 'suivi', 'texte', 'voix'].map(f => `js/${f}.js`),
    ...['index', 'format', 'maths', 'geometrie', 'francais', 'anglais', 'espagnol', 'histoire-geo', 'physique-chimie'].map(f => `programme/${f}.js`)]),   // les leçons s'ajoutent toutes seules (tools/version.mjs), leurs voix restent à part
];
const STABLE = /\/(vendor|fonts|icons)\//, OURS = /^(jeux|dernier-pont)-/;   // dernier-pont- : caches d'avant la page d'accueil

const sum = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
async function fill() {
  const c = await caches.open(CACHE), olds = [];
  for (const k of await caches.keys()) if (OURS.test(k) && k !== CACHE) { const o = await caches.open(k), h = await o.match(HASHES); if (h) olds.push([o, await h.json()]); }
  const todo = [...new Set([...FILES, ...Object.keys(BUILD?.files || {})])];
  const one = async f => {
    const want = BUILD?.files[f];
    if (want && await c.match(f)) return;                                   // déjà là : une installation interrompue reprend où elle en était
    for (const [o, h] of olds) if (want && h[f] === want) { const r = await o.match(f); if (r) return c.put(f, r); }
    const r = await fetch(new Request(f, { cache: BUILD ? 'no-cache' : 'reload' }));
    // Un fichier d'un autre déploiement est refusé : on ne mélange jamais deux versions d'un jeu
    if (!r.ok || (want && await sum(r.clone()) !== want)) throw new Error('fichier inattendu : ' + f);
    await c.put(f, r);
  };
  // Les leçons de Bonne École voyagent en paquets (tools/version.mjs) : un par matière et par classe, seulement s'il y manque plus de deux leçons
  const sacs = {};
  for (const f of BUILD ? todo : []) { const m = f.match(/^bonne-ecole\/lecons\/([^/]+)\/([^/]+)\//); if (m && !olds.some(([, h]) => h[f] === BUILD.files[f]) && !await c.match(f)) (sacs[`bonne-ecole/paquets/${m[1]}-${m[2]}.json`] ??= []).push(f); }
  for (const p in sacs) if (sacs[p].length > 2) try {
    const r = await fetch(new Request(p, { cache: 'no-cache' })), t = r.ok ? await r.json() : {};
    for (const f of sacs[p]) if (typeof t[f] === 'string' && await sum(new Response(t[f])) === BUILD.files[f]) await c.put(f, new Response(t[f], { headers: { 'content-type': 'text/javascript; charset=utf-8' } }));
  } catch { /* paquet perdu : les leçons viendront une par une */ }
  // Quatre à la fois, pour laisser du réseau et du processeur au jeu en cours
  await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) await one(todo.shift()); }));
  if (BUILD) await c.put(HASHES, new Response(JSON.stringify(BUILD.files)));
}
self.addEventListener('install', e => { e.waitUntil(fill()); });
// Le rappel d'un parent (bonne-ecole/js/rappel.js). Le téléphone exige qu'une notification s'affiche à chaque message reçu
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() || {}; } catch { }
  const mot = (v, n, sinon) => typeof v === 'string' && v ? v.slice(0, n) : sinon, id = v => typeof v === 'string' && /^[a-z0-9-]{1,20}$/.test(v) ? v : '';
  e.waitUntil(self.registration.showNotification(mot(d.t, 60, 'Bonne École'), { body: mot(d.b, 160, 'Une petite étape ? Trois minutes suffisent.'), icon: 'icons/icon-192.png', lang: 'fr', tag: 'rappel', renotify: true, data: `bonne-ecole/#/rappel/${id(d.e)}/${id(d.m)}` }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const u = new URL(e.notification.data || 'bonne-ecole/', self.registration.scope).href;
  e.waitUntil((async () => {
    const l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }), c = l.find(c => c.url.includes('/bonne-ecole/')) || l[0];
    if (!c) return self.clients.openWindow(u);
    if (!c.url.includes('#/lecon/')) try { await c.navigate(u); } catch { return self.clients.openWindow(u); }   // une leçon en cours ne s'interrompt pas
    return c.focus();
  })());
});
self.addEventListener('message', e => { if (e.data === 'maj') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => OURS.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

async function fresh(req, key, page) {
  const c = await caches.open(CACHE), old = await c.match(key);
  // En ligne, le cache contient une version complète et vérifiée : il répond tout de suite, sans attendre le réseau. Le popup de maj.js apporte la suivante.
  if (old && (BUILD || STABLE.test(key))) return old;
  const net = fetch(req).then(r => { if (r.ok && !BUILD) c.put(key, r.clone()); return r; });
  // Page inconnue et pas de réseau : retour au choix du jeu
  if (!old) return page ? net.catch(async e => { if (await c.match('./')) return Response.redirect('./'); throw e; }) : net;
  net.catch(() => { });
  // Réseau lent ou absent : on n'attend pas plus de 2,5 s
  return Promise.race([net.then(r => r.ok ? r : old), new Promise(ok => setTimeout(() => ok(old), 2500))]).catch(() => old);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fresh(e.request, u.origin + u.pathname, e.request.mode === 'navigate'));
});
