// Fabrique images/decor/*.webp et js/decor.js : le décor qui se lève sur les affiches de l'accueil, tiré des dessins de chaque jeu.
//   Des noms d'affiches en plus, comme « node tools/decor.mjs broc », ne refont que celles-là.
//   npx http-server . -p 8080 -c-1   puis   node tools/decor.mjs   (demande Playwright)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = process.env.SITE || 'http://localhost:8080/', DIR = new URL('../', import.meta.url);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ serviceWorkers: 'block' });
p.on('pageerror', e => { console.error(e); process.exitCode = 1; });
await p.goto(ROOT + 'compte-de-fees/fonts/OFL.txt');
const out = await p.evaluate(async root => {
  const H = 340, GAP = 6, cv = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
  // Certains modules gardent leurs dessins pour eux : on lit le texte jusqu'au premier accès à la page.
  const inner = async (path, until, names) => { let s = await (await fetch(root + path)).text(); if (until) s = s.slice(0, s.indexOf(until)); s = s.replace(/^import .*audio.*$/gm, '').replace(/from '\.\//g, `from '${root}${path.replace(/[^/]*$/, '')}`); return import(URL.createObjectURL(new Blob([s + `\nexport const LU = { ${names} };`], { type: 'text/javascript' }))).then(m => m.LU); };
  /** Rogne le vide autour du dessin, puis le met à la hauteur voulue. */
  const trim = (c, h = H) => { const g = c.getContext('2d'), { width: w, height } = c, d = g.getImageData(0, 0, w, height).data; let x0 = w, x1 = 0, y0 = height, y1 = 0; for (let y = 0; y < height; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 12) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const W = x1 - x0 + 1, K = y1 - y0 + 1, o = cv(W * h / K, h), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, x0, y0, W, K, 0, 0, o.width, h); return o; };
  const svg = async (s, css = '') => { const t = document.createElement('div'); t.innerHTML = s; const e = t.firstElementChild, box = e.getAttribute('viewBox').split(/[ ,]+/).map(Number), k = 640 / box[3], pad = 40, w = box[2] * k; e.setAttribute('width', w); e.setAttribute('height', 640); e.style.aspectRatio = ''; e.insertAdjacentHTML('afterbegin', `<style>${css}</style>`); s = new XMLSerializer().serializeToString(e); const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(s); await im.decode(); const c = cv(w + 2 * pad, 640 + 2 * pad); c.getContext('2d').drawImage(im, pad, pad, w, 640); return trim(c); };
  const T = await import(root + 'dernier-pont/vendor/three.module.min.js'), R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(700, 700);
  const solid = (geos, ry = 0, up = .22) => { const s = new T.Scene(), m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), o = new T.Group(); for (const [g, pos = [0, 0, 0], rot = 0] of geos) { const e = g.isObject3D ? g : new T.Mesh(g, m); e.position.set(...pos); e.rotation.y = rot; o.add(e); } o.rotation.y = ry; s.add(o, new T.HemisphereLight(0xffffff, 0xb08a78, 2.4)); const l = new T.DirectionalLight(0xfff0d8, 2.6); l.position.set(3, 5, 6); s.add(l); const bb = new T.Box3().setFromObject(o), c = bb.getCenter(new T.Vector3()), r = bb.getSize(new T.Vector3()).length() / 2, cam = new T.PerspectiveCamera(20, 1, .1, 500); cam.position.set(c.x, c.y + r * 5.900 * up, c.z + r * 5.900); cam.lookAt(c); R.setClearColor(0, 0); R.render(s, cam); const k = cv(700, 700); k.getContext('2d').drawImage(R.domElement, 0, 0); return trim(k); };

  const M = await import(root + 'dernier-pont/js/models.js'), F = await import(root + 'cours-filou/js/decor.js');
  const carreaux = await inner('casse-carreaux/js/decor.js', 'const host =', 'ART'), sirops = await inner('bar-a-sirops/js/decor.js', '', 'ART'), pre = await inner('drole-de-mouton/js/pre.js', 'const decor =', 'ART');
  const gelees = await import(root + 'gelees-pressees/js/decor.js'), carpe = await import(root + 'carpe-duo/js/jardin.js'), epi = await import(root + 'quatre-epingles/jeu/decor.js'), bouillon = await import(root + 'bouillon-de-mots/js/convives.js'), panier = await import(root + 'panier-perce/js/decor.js'), rangement = await import(root + 'sacre-bazar/js/decor.js'), rangeables = await import(root + 'sacre-bazar/js/objets.js'), sable = await import(root + 'anneaux-siffleurs/js/jardin.js');
  const stand = await import(root + 'bric-et-broc/js/decor.js'), brocante = await import(root + 'bric-et-broc/js/objets.js');
  const reunion = await import(root + 'reunion-de-famille/js/decor.js');
  const nuage = await import(root + 'petit-nuage/js/dessins.js');
  const foot = await import(root + 'pied-de-poule/js/poules.js'), { TEAMS } = await import(root + 'pied-de-poule/js/matchs.js');
  const bete = id => new T.Mesh(foot.beast(TEAMS.find(t => t.id === id)), new T.MeshLambertMaterial({ vertexColors: true }));
  const balle = () => new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.MeshLambertMaterial({ map: foot.ballSkin('cuir') }));
  const bahut = await import(root + 'tohu-bahut/js/objets.js');
  const fete = (await import(root + 'bouquet-final/js/decor.js')).ART;
  const fronde = await import(root + 'vent-de-fronde/js/decor.js'), rebelles = await import(root + 'vent-de-fronde/js/dessins.js');
  const rebelle = () => { const c = cv(620, 620), g = c.getContext('2d'); g.translate(310, 310); g.rotate(-.16); g.scale(4, 4); g.translate(-50, -50); rebelles.perso(g, 'camembert', 'vole'); return trim(c); };
  // Une tour de rats, bâtie avec les pièces du jeu
  const tour = () => { const c = cv(520, 900), g = c.getContext('2d'), at = (x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); }, B = (m, x, y, w, h, f) => at(x, y, () => rebelles.brique(g, m, w, h, f)), R = (k, x, y) => at(x, y, () => { g.scale(1.25, 1.25); rebelles.perso(g, k, 'peur'); }); g.translate(60, 60); R('garde', 38, 598); R('rat', 208, 598); for (const x of [0, 170, 350]) B('pierre', x, 570, 34, 160); B('bois', -14, 540, 412, 32); R('rat', 125, 408); for (const x of [40, 310]) B('bois', x, 380, 34, 160); B('bois', 24, 350, 336, 32); B('bois', 14, 230, 356, 120, 'toit'); return trim(c); };
  const rue = await import(root + 'pignon-sur-rue/js/dessins.js'), place = (await import(root + 'pignon-sur-rue/js/quartiers.js')).QUARTIERS[0], nu = s => s.replace(/<\/?svg[^>]*>/g, ''), va = (t, s) => `<g transform="${t}">${nu(s)}</g>`;
  // La tour de Pignon sur Rue, un peu de travers, et la grue qui livre l'étage suivant
  const penche = () => svg(`<svg viewBox="0 0 150 390">${va('translate(9 304)', rue.boutique(place.f[1]))}${[[24, 242, 3, 0], [17, 180, 0, 3], [29, 118, 4, 5]].map(([x, y, v, c]) => va(`translate(${x} ${y})`, rue.etage(v, place.f[c]))).join('')}${va('translate(23 25)', rue.pignon(0, place.f[0]))}</svg>`);
  const livre = () => svg(`<svg viewBox="0 0 210 240"><path d="M112 134L62 174M112 134L156 170" stroke="#2b2740" stroke-width="3" fill="none"/>${va('translate(59 172) rotate(-3)', rue.etage(2, place.f[3]))}${va('translate(106 82)', rue.GRUE.corps)}${va('translate(104 74) scale(1 -1.1)', rue.GRUE.aile)}</svg>`);
  const pluvieuse = await import(root + 'poule-mouillee/js/dessins.js'), temps = pluvieuse.DECOR;
  // La poule sous son parapluie : les deux dessins du jeu, l'un dans l'autre
  const abritee = () => `<svg viewBox="0 -70 230 240"><g transform="translate(20 -62) rotate(9 100 95)">${pluvieuse.parapluie()}</g><g transform="translate(45 -35)">${pluvieuse.poule('fete').replace('<svg ', '<svg x="0" y="0" ')}</g></svg>`;
  const VARS = '--mur:#fff6e4;--mur2:#ecd9b8;--toit:#e8443f;--toit2:#bf2f3b;--feuille:#6fbf3a;--feuille2:#3f8f3c;--bois:#7a4a2f;--paille:#ffcf3a;--paille2:#d99a1e;--lampe:#5b4a78';
  const flat = a => Array.isArray(a) ? a[0] : a, sirop = (k, c, l, d) => svg(sirops.ART[k](), `.c{fill:${c}}.l{fill:${l}}.d{fill:${d}}.tc{stroke:${c}}.tl{stroke:${l}}.td{stroke:${d}}`);
  const mouton = k => svg(`<svg viewBox="${pre.ART[k][0]}" style="${VARS}">${pre.ART[k][1]}</svg>`), flore = k => svg(`<svg viewBox="0 0 100 100">${carpe.FLORE[k][0]}</svg>`);
  const plante = (d, k) => { const s = 420, c = cv(s, s), g = c.getContext('2d'); g.translate(s / 2, s / 2); sable.plant(g, { d, k, t: 9, a: 0, w: 0, jump: 0 }, s * .94); return trim(c, 240); };
  const convive = n => { const c = bouillon.croquis(n, 380), g = c.getContext('2d'); g.setTransform(3.8, 0, 0, 3.8, 0, 0); g.translate(85, 125); bouillon.visage(g, n, 0, .2, false, true); return trim(c, 260); };
  const G = gelees.ART, piece = async a => { const im = new Image(); im.src = epi.piece(a).url; await im.decode(); const c = cv(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); return trim(c); };
  const fanfare = await import(root + 'saute-mesure/js/dessins.js'), jazz = k => { const [w, h, f] = fanfare.DECOR[k]; return svg(`<svg viewBox="0 0 ${w} ${h}">${f(fanfare.TONS.defile)}</svg>`); };
  const sets = {
    mesure: await Promise.all([jazz('trompette'), jazz('metronome'), jazz('kiosque'), svg(fanfare.coureur('tambour', 'saut')), jazz('ballon')]),
    pont: [solid([[M.walkers[0]()]], .35), solid([[M.brute()]], -.35), solid([[M.walkers[2]()]], -.3), solid([[M.runner()]], .3)],
    carreaux: await Promise.all(['maison', 'oranger', 'eglise', 'tram', 'soleil', 'hirondelles'].map(k => svg(flat(carreaux.ART[k])))),
    gelees: await Promise.all([svg(G.sucette()), svg(G.cupcake()), svg(G.sucette('#8b38cf', '#ffd0f5')), svg(G.canne()), svg(G.ballon())]),
    mouton: await Promise.all(['ferme', 'moulin', 'pommier', 'ballon', 'epouvantail'].map(mouton)),
    sirops: await Promise.all([sirop('palmier', '#3aa655', '#7fd08a', '#1f7a3c'), sirop('phare', '#e8344a', '#ff9aa5', '#a81f34'), sirop('parasol', '#ff8a1f', '#ffd9a0', '#c95f0a'), sirop('ballon', '#2c7be0', '#a9d0ff', '#1b52a0'), sirop('mouette', '#6b7f93', '#c7d3de', '#45566a')]),
    carpes: await Promise.all(['torii', 'cerisier', 'lanterne', 'grenouille', 'grue'].map(flore)),
    filou: [solid([[F.cypress()]]), solid([[F.mill()], [F.sails(), [0, 6, 2.4]]], -.35, .1), solid([[F.sunflower()]], .15), solid([[F.poppy()]]), solid([[F.dolphin()]], -1.1)],
    anneaux: [plante(0, 1), plante(0, 0), plante(0, 5), plante(0, 2), plante(1, 0)],
    epingles: await Promise.all([['mannequin'], ['bobine'], ['machine'], ['^papillon'], ['bobine', 0, 0, '#2c8577']].map(piece)),
    foot: [solid([[bete('mouton')]], -.3), solid([[bete('cochon')]], .2), solid([[bete('grenouille')]], -.25), solid([[balle()]], .5)],
    bahut: await Promise.all(['gramophone', 'valise', 'theiere', 'poupee', 'reveil'].map(k => svg(bahut.objet(k), '.bouche{transform:scaleY(.8)}'))),
    bouillon: ['betterave', 'mais', 'citrouille', 'champignon'].map(convive),
    panier: await Promise.all([svg(panier.ART.velo(panier.FLOORS[0].c)), svg(panier.ART.etage({ ...panier.FLOORS[1].c, b: '#143785', a: '#ff86ae', l: '#fff4d9' })), svg(panier.pigeon()), svg(panier.ART.montgolfiere({ ...panier.FLOORS[0].c, a: '#ffd23c' }))]),
    bazar: await Promise.all([svg(rangement.assis()), svg(rangeables.objet('ours', 0)), svg(rangement.ART.lampe()), svg(rangement.ART.avion())]),
    fronde: [tour(), ...[['moulin'], ['ballon'], ['ferme']].map(a => trim(fronde.peindre(a, 420, null, rebelles.INK))), rebelle()],
    pignon: await Promise.all([penche(), livre(), ...['beffroi', 'maison', 'montgolfiere', 'fontaine'].map(k => svg(rue.element(k, {}, { f: place.f[5], v: 1 }).svg))]),
    broc: await Promise.all([svg(stand.broc()), svg(brocante.svg(stand.GENS.souris(), 100, 104)), ...['jukebox', 'theiere', 'lustre'].map(k => svg(brocante.svg(brocante.ART[k]()))), svg(stand.bric(), '.pliee{display:none}')]),
    famille: await Promise.all([...[0, 1, 3, 7, 5].map(i => svg(reunion.convive(reunion.CHAPTERS[0].set[i][0]).replace('0 0 120 162', '0 -8 120 170'), '.bras{display:none}')), svg(reunion.LIEU.lampions())]),
    nuage: await Promise.all(['fauteuil', 'lampadaire', 'gramophone', 'cerfvolant'].map(k => svg(nuage.ART[k]()))),
    poule: await Promise.all([svg(temps.immeuble()), svg(temps.cinema()), svg(temps.grenouille()), svg(temps.nuage('#c9a0c0', '#93699c', '#8fd0ee')), svg(temps.tour()), svg(abritee()), svg(pluvieuse.VEHICULES.auto('#36b8b0', '#1d8088', 'cochon'))]),
    fete: await Promise.all([svg(fete.roue()), svg(fete.kiosque()), svg(fete.montgolfiere())]),
  };
  const { taupiniere } = await import(root + 'taupe-secret/js/dessins.js'); sets.taupe = await Promise.all([1, 0, 2, 3].map(i => svg(taupiniere(i).replace('0 0 60 60', '0 -4 60 64'))));
  const tv = await import(root + 'tapis-volant/js/dessins.js'), voyageur = k => svg(tv.tete(k), '.clos{display:none}');
  sets.tapis = await Promise.all([voyageur('lievre'), voyageur('chouette'), voyageur('crapaud'), svg(tv.ART.montgolfiere()), svg(tv.ART.phare())]);
  // Tombe à Pic : un bout de tronc plein de rondins, les bêtes d'automne et le pic en vol
  const bois = await import(root + 'tombe-a-pic/js/dessins.js'), { FORMES } = await import(root + 'tombe-a-pic/js/regles.js');
  const tronc = () => {
    const c = cv(560, 640), g = c.getContext('2d'), s = 64, X = 88, Y = 40; g.fillStyle = '#4b2029'; g.beginPath(); g.moveTo(34, 34); g.lineTo(60, 8); g.lineTo(86, 30); g.lineTo(474, 30); g.lineTo(498, 4); g.lineTo(528, 32); g.quadraticCurveTo(512, 400, 534, 560); g.lineTo(560, 640); g.lineTo(0, 640); g.lineTo(28, 560); g.quadraticCurveTo(48, 400, 34, 34); g.fill();
    g.fillStyle = '#7c3f33'; g.beginPath(); g.moveTo(42, 36); g.lineTo(60, 18); g.lineTo(82, 38); g.lineTo(478, 38); g.lineTo(499, 15); g.lineTo(520, 36); g.quadraticCurveTo(502, 400, 526, 562); g.lineTo(546, 632); g.lineTo(14, 632); g.lineTo(36, 562); g.quadraticCurveTo(58, 400, 42, 36); g.fill();
    g.strokeStyle = '#ab6547'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 15; i++) { g.strokeStyle = i % 3 ? '#4b2029' : '#ab6547'; for (const x of [58, 498]) { g.beginPath(); g.moveTo(x + (i * 7) % 14, 60 + i * 36); g.lineTo(x + 3 + (i * 7) % 14, 78 + i * 36); g.stroke(); } }
    g.fillStyle = '#2b1a2c'; g.beginPath(); g.roundRect(X - 6, 30, s * 6 + 12, s * 8 + 16, [0, 0, 16, 16]); g.fill(); g.fillStyle = '#35213a'; for (let i = 0; i < 6; i += 2) g.fillRect(X + i * s, 30, s, s * 8 + 10);
    for (const [k, r, x, y] of [[3, 0, 0, 6], [2, 0, 4, 6], [7, 0, 1, 5], [6, 3, 4, 3], [1, 0, 0, 3], [5, 0, 1, 0]]) for (const [a, b, m] of FORMES[k][r]) { g.save(); g.translate(X + (x + a) * s, Y + (y + b) * s); bois.rondin(g, k, m, s); g.restore(); }
    return trim(c);
  };
  const volant = async () => { const im = async f => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(f().replace(/viewBox="0 0 (\d+) (\d+)"/, (m, w, h) => `width="${w * 4}" height="${h * 4}" ${m}`)); await i.decode(); return i; }, [corps, tete, aile] = await Promise.all([bois.PIC.corps, bois.PIC.tete, bois.PIC.aile].map(im)), c = cv(760, 760), g = c.getContext('2d'), pose = (i, x, y, w, h) => g.drawImage(i, x, y, w, h); g.translate(360, 440); g.scale(2.6, 2.6); g.rotate(-.35); pose(corps, -65, -58, 130, 150); g.save(); g.translate(-12, -14); g.rotate(.25); pose(tete, -62, -62, 100, 80); g.restore(); g.translate(8, 4); pose(aile, 0, -88, 120, 90); return trim(c); };
  sets.pic = [tronc(), ...await Promise.all([svg(bois.ART.renard()), svg(bois.ART.cerf()), svg(bois.ART.champignon()), svg(bois.ART.hibou()), volant()])];
  // Froid de Canard : le colvert et sa hache, un sapin sous la neige, le stand de marrons, un flocon grognon et l'oiseau pris dans la glace
  const gel = await import(root + 'froid-de-canard/js/modeles.js'), mg = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), colvert = () => { const o = gel.oiseau(mg, 'colin', 1), h = new T.Mesh(gel.outil3d(3), mg); o.pose(0, 0); o.main.add(h); return o.root; };
  const blanchi = () => { const g = gel.objets.grandsapin(), n = g.attributes.normal, k = g.attributes.color, y = g.attributes.position; for (let i = 0; i < n.count; i++) if (n.getY(i) > .3 && Math.sin(y.getX(i) * 9 + y.getZ(i) * 7 + y.getY(i) * 5) > -.1) k.setXYZ(i, .93, .96, 1); return g; };
  sets.froid = [solid([[colvert()]], Math.PI - .45), solid([[blanchi()]], .3), solid([[gel.chantiers.marrons()]], -.3), solid([[gel.betes.flocon()]], Math.PI + .35), solid([[gel.objets.grandcristal()]], .2)];
  // Nain Porte Quoi : un nain, son chef et une montgolfière ; les pièces à teinter le sont ici
  const jardin = await import(root + 'nain-porte-quoi/js/nains.js'), bord = await import(root + 'nain-porte-quoi/js/decor.js');
  const teinte = (g, hex) => { const c = new T.Color(hex), a = g.attributes.color, m = g.attributes.fx; g = g.clone(); for (let i = 0; i < a.count; i++) if (m.getZ(i) > .5) g.attributes.color.setXYZ(i, a.getX(i) * c.r, a.getY(i) * c.g, a.getZ(i) * c.b); return g; }, peint = () => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  sets.nains = [solid([[teinte(jardin.nain(), 0x2f7fe0)]], .3), solid([[jardin.chef(peint(), 'barbu').root]], -.35, .1), solid([[teinte(bord.ballon(), 0xffb700)]], .2, 0)];
  const res = {};
  for (const [id, list] of Object.entries(sets)) { const h = Math.max(...list.map(c => c.height)), w = list.reduce((s, c) => s + c.width + GAP, -GAP), c = cv(w, h), g = c.getContext('2d'); let x = 0; const at = list.map(q => { g.drawImage(q, x, h - q.height); const r = [x, q.width, q.height]; x += q.width + GAP; return r; }); res[id] = { url: c.toDataURL('image/webp', .86), w, h, at }; }
  return res;
}, ROOT);
const only = process.argv.slice(2), old = only.length ? (await import('../js/decor.js')).DECOR : {}; for (const id in out) if (only.length && !only.includes(id) && old[id]) out[id] = { keep: old[id] };
let js = "// Écrit par tools/decor.mjs : place de chaque dessin dans images/decor/*.webp. [largeur, hauteur, [x, largeur, hauteur] de chacun]\nexport const DECOR = {\n", sum = 0;
for (const [id, { url, w, h, at, keep }] of Object.entries(out)) { if (keep) { js += `  ${id}: ${JSON.stringify(keep)},\n`; continue; } const d = Buffer.from(url.split(',')[1], 'base64'); sum += d.length; writeFileSync(new URL(`images/decor/${id}.webp`, DIR), d); js += `  ${id}: ${JSON.stringify([w, h, at])},\n`; console.log(id, w + '×' + h, Math.round(d.length / 1024) + ' Ko'); }
writeFileSync(new URL('js/decor.js', DIR), js + '};\n'); console.log(Math.round(sum / 1024) + ' Ko'); await b.close();
