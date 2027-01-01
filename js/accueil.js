import { cat } from '../chats-perches/js/chat.js';
import { bake, mortar, wallColor } from '../casse-carreaux/js/carreaux.js';
import { mouton } from '../drole-de-mouton/js/dessins.js';
import { affiche as lecteur } from '../taupe-secret/js/dessins.js';
import { maison, dessin as conte, portrait } from '../entre-chien-et-loup/js/dessins.js';
import { PAPIERS } from '../loup-y-es-tu/js/papiers.js';
import { rampante } from '../mauvais-quart-dheure/js/dessins.js';
import { dessin, village, quille, chien } from '../nom-dune-quille/js/dessins.js';
import { tableau, tache, lamaSeul, ART as MUSEE } from '../portrait-crache/js/dessins.js';
import { tube, toile, objet, EXPOS } from '../croute-que-croute/js/dessins.js';
import { patate, ART as LEGUMES } from '../patate-chaude/js/dessins.js';
import { CHAPTERS, scene, fairy } from '../compte-de-fees/js/decor.js';
import { LIEUX, croco, scene as kiosque } from '../croque-notes/js/scene.js';
import './installer.js';
import './rideau.js';
import './reseau.js';
import './sauvegarde.js';
import { DECOR } from './decor.js';
import { DESSINS } from '../bonne-ecole/js/dessins.js';
const $ = id => document.getElementById(id);
const level = key => { try { const d = JSON.parse(localStorage.getItem(key)); return Math.max(1, Math.floor(d?.last === 'free' ? 1 : d?.level) || 1); } catch { return 1; } };
function progress() { for (const [id, key, word = 'niveau'] of [['pont', 'dernier-pont.v1'], ['froid', 'froid-de-canard.v1', 'étape'], ['mesure', 'saute-mesure.v1', 'morceau'], ['nains', 'nain-porte-quoi.v1', 'étape'], ['chats', 'chats-perches.v1'], ['carreaux', 'casse-carreaux.v1', 'chantier'], ['gelees', 'gelees-pressees.v1'], ['sirops', 'bar-a-sirops.v1'], ['carpes', 'carpe-duo.v1'], ['anneaux', 'anneaux-siffleurs.v1'], ['epingles', 'quatre-epingles.v1'], ['comptes', 'compte-de-fees.v1'], ['bouillon', 'bouillon-de-mots.v1'], ['fronde', 'vent-de-fronde.v1'], ['croque', 'croque-notes.v1', 'morceau'], ['bazar', 'sacre-bazar.v1'], ['panier', 'panier-perce.v1'], ['broc', 'bric-et-broc.v1'], ['famille', 'reunion-de-famille.v1'], ['foot', 'pied-de-poule.v1', 'match']]) { const l = level(key); $(id).querySelector('[data-go]').textContent = l > 1 ? `Reprendre ${/^[éa]/.test(word) ? 'à l’' : 'au '}${word} ${l}` : 'Jouer'; } }
function troupeau() { let p; try { p = JSON.parse(localStorage.getItem('drole-de-mouton.v1'))?.partie; } catch { } $('mouton').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre la partie' : 'Jouer'; }
function mission() { let p; try { p = JSON.parse(localStorage.getItem('taupe-secret.v1'))?.partie; } catch { } $('taupe').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre la partie' : 'Jouer'; }
mission(); addEventListener('pageshow', mission);
function fete() { let p; try { p = JSON.parse(localStorage.getItem('nom-dune-quille.v1'))?.partie; } catch { } $('quilles').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre la partie' : 'Jouer'; }
function atelier() { let p; try { p = JSON.parse(localStorage.getItem('croute-que-croute.v1'))?.partie; } catch { } $('croute').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre la partie' : 'Jouer'; }
atelier(); addEventListener('pageshow', atelier);
function braise() { let p; try { p = JSON.parse(localStorage.getItem('patate-chaude.v1'))?.partie; } catch { } $('patates').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre la partie' : 'Jouer'; }
braise(); addEventListener('pageshow', braise);
function expo() { let p; try { p = JSON.parse(localStorage.getItem('portrait-crache.v1'))?.partie; } catch { } $('portraits').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre la partie' : 'Jouer'; }
expo(); addEventListener('pageshow', expo);
function course() { let b; try { b = Math.floor(JSON.parse(localStorage.getItem('cours-filou.v1'))?.best); } catch { } $('filou').querySelector('[data-go]').textContent = b > 0 ? `Battre ${b.toLocaleString('fr-FR')} points` : 'Jouer'; }
function nuage() { let n; try { n = JSON.parse(localStorage.getItem('petit-nuage.v1'))?.nom; } catch { } $('nuage').querySelector('[data-go]').textContent = typeof n === 'string' && n ? `Retrouver ${n.slice(0, 12)}` : 'Jouer'; }
nuage(); addEventListener('pageshow', nuage);
progress(); troupeau(); fete(); course(); addEventListener('pageshow', () => { progress(); troupeau(); fete(); course(); });
function bahut() { let n = 0; try { n = JSON.parse(localStorage.getItem('tohu-bahut.v1'))?.secrets?.length || 0; } catch { } $('bahut').querySelector('[data-go]').textContent = n > 0 && n < 9 ? `Reprendre, ${n} secret${n > 1 ? 's' : ''} sur 9` : 'Jouer'; }
bahut(); addEventListener('pageshow', bahut);

function artifice() { let g; try { g = JSON.parse(localStorage.getItem('bouquet-final.v1'))?.g; } catch { } $('fete').querySelector('[data-go]').textContent = g?.soir > 0 && g.phase !== 'perdu' ? `Reprendre au soir ${Math.floor(g.soir)}` : 'Jouer'; }
artifice(); addEventListener('pageshow', artifice);
function chantier() { let s; try { s = JSON.parse(localStorage.getItem('pignon-sur-rue.v1')); } catch { } $('pignon').querySelector('[data-go]').textContent = s?.tour ? 'Reprendre la tour' : s?.record > 0 ? `Battre ${Math.floor(s.record)} étage${s.record > 1 ? 's' : ''}` : 'Jouer'; }
chantier(); addEventListener('pageshow', chantier);
function rondins() { let s; try { s = JSON.parse(localStorage.getItem('tombe-a-pic.v1')); } catch { } $('pic').querySelector('[data-go]').textContent = s?.parties && Object.values(s.parties).some(Boolean) ? 'Reprendre la partie' : s?.record > 0 ? `Battre ${Math.floor(s.record).toLocaleString('fr-FR')} points` : 'Jouer'; }
rondins(); addEventListener('pageshow', rondins);
function traversee() { let r = 0; try { r = +JSON.parse(localStorage.getItem('poule-mouillee.v1'))?.record || 0; } catch { } $('poule').querySelector('[data-go]').textContent = r > 1 ? `Battre ×${r.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'Jouer'; }
traversee(); addEventListener('pageshow', traversee);
function tapis() { let d; try { d = JSON.parse(localStorage.getItem('tapis-volant.v1')); } catch { } $('tapis').querySelector('[data-go]').textContent = navigator.onLine && /^[A-Z]{4}$/.test(d?.code) ? `Revenir à la table ${d.code}` : d?.solo ? 'Reprendre la partie' : 'Jouer'; }
tapis(); for (const t of ['pageshow', 'online', 'offline']) addEventListener(t, tapis);
// La façade de l'affiche : mur, encadrement, ombre
const W = { r: ['#e2573d', '#f6c0b4', '#8c3f36'], j: ['#f0b429', '#fbe2a6', '#957b2c'], b: ['#55a9e0', '#bfdff4', '#3c7199'], v: ['#86b84f', '#cfe3b7', '#597a45'], c: ['#f4e4c3', '#fdf8ec', '#978f7f'] };
const MAP = ['rrjjj', 'rbbjv', 'cbbvv'], HOME = { '1,3': 0, '2,1': 3, '1,0': 4, '0,4': 2 }, SHUT = ['0,1', '0,2', '1,1', '2,2', '1,4', '2,3'];
$('facade').innerHTML = MAP.map((l, y) => [...l].map((k, x) => { const at = `${y},${x}`, [w, f, d] = W[k], h = HOME[at]; return `<span class="${h != null ? 'home' : SHUT.includes(at) ? 'shut' : ''}" style="--w:${w};--f:${f};--d:${d};--w8:${(.08 * (x + y)).toFixed(2)}s"><i></i>${h != null ? cat(h) : ''}</span>`; }).join('')).join('');

// L'affiche de Casse-Carreaux : un mur de faïence dont une ligne vole en éclats
function tiles() {
  const c = document.querySelector('#carreaux canvas'), r = c.getBoundingClientRect(); if (!r.width) return; const d = Math.min(3, devicePixelRatio || 1), g = c.getContext('2d'); c.width = r.width * d; c.height = r.height * d; g.scale(d, d);
  const s = r.width / Math.max(6, Math.round(r.width / 90)), art = bake(s * d), row = Math.floor(r.height / s * .3); g.fillStyle = '#dccbad'; g.fillRect(0, 0, r.width, r.height);
  for (let y = 0; y * s < r.height; y++) for (let x = 0; x * s < r.width - 1; x++) y === row ? mortar(g, x * s, y * s, s) : g.drawImage(art.tile[wallColor(x, y)], x * s, y * s, s, s);
  for (let x = 0; x * s < r.width - 1; x++) for (const [k, p] of art.shards[wallColor(x, row)][x % 2].entries()) { const a = x * 7.3 + k * 2.9; g.save(); g.translate((x + p.x) * s + Math.sin(a) * s * .3, (row + p.y + .12) * s + Math.cos(a * 1.7) * s * .4); g.rotate(Math.sin(a * 2.3) * 1.1); g.drawImage(p.img, -p.w * s / 2, -p.h * s / 2, p.w * s, p.h * s); g.restore(); }
}
tiles(); let sized; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(tiles, 100); });

// Le pré de Drôle de Mouton, où l'un des moutons a une drôle de queue
$('pre').innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M0 70C70 0 150 10 220 60S350 90 400 30V300H0Z" fill="#8fc93f"/><path d="M0 120C110 70 260 80 400 115V300H0Z" fill="#23713f"/></svg>` + [1, 0, 3, 9].map((k, i) => mouton(k, i === 3 ? 'loup' : '')).join('');

function veillee() { let p; try { p = JSON.parse(localStorage.getItem('entre-chien-et-loup.v1'))?.partie; } catch { } $('hameau').querySelector('[data-go]').textContent = p && p.phase !== 'fin' ? 'Reprendre l’histoire' : 'Jouer'; }
veillee(); addEventListener('pageshow', veillee);
// Le village d'Entre Chien et Loup à la tombée du jour, dessiné par le jeu
$('crepuscule').innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M0 96L46 70 90 88 150 40 206 80 262 50 330 92 400 56V300H0Z" fill="#c65a56"/><path d="M0 172C80 130 170 140 240 160S350 158 400 138V300H0Z" fill="#74325c"/></svg><i></i><span class="lever">${[[conte('sapin'), 5, 58], [maison(0), 21, 48], [conte('cloche'), 45, 96], [maison(1), 66, 46], [maison(9), 82, 50], [conte('sapin'), 96, 64]].map(([d, x, h], i) => `<span style="left:${x}%;bottom:0;height:${h}%;--i:${i}"><i>${d}</i></span>`).join('')}</span>`;

// La nuit de Loup y es-tu, et la partie en cours s'il y en a une
const papier = k => `<svg viewBox="${PAPIERS[k][0]}">${PAPIERS[k][1]}</svg>`;
$('minuit').innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M0 120L60 84 110 110 180 60 250 104 320 70 400 110V300H0Z" fill="#123f49"/><path d="M0 190C90 150 190 176 270 168S360 160 400 150V300H0Z" fill="#07222b"/></svg><i></i><span class="lever">${[[papier('citrouille'), 11, 34], [maison(8), 31, 44], [maison(3), 48, 50], [papier('phare'), 71, 98], [maison(6), 90, 46]].map(([d, x, h], i) => `<span style="left:${x}%;bottom:0;height:${h}%;--i:${i}"><i>${d}</i></span>`).join('')}</span>`;
function bercail() { let d; try { d = JSON.parse(localStorage.getItem('loup-y-es-tu.v1')); } catch { } $('meute').querySelector('[data-go]').textContent = /^[A-Z]{4}$/.test(d?.code) ? `Revenir au village ${d.code}` : 'Jouer'; }
bercail(); addEventListener('pageshow', bercail);

// Monsieur Malemort, et la Rampante à ses pieds
$('salon').innerHTML = `<img src="mauvais-quart-dheure/modele/calme.webp" alt="" loading="lazy"><i>${rampante}</i>`;
function diner() { let p; try { p = JSON.parse(localStorage.getItem('mauvais-quart-dheure.v1'))?.partie; } catch { } $('diner').querySelector('[data-go]').textContent = p?.phase === 'jeu' ? 'Reprendre la partie' : 'Jouer'; }
diner(); addEventListener('pageshow', diner);

// La taupe de Taupe Secret derrière son journal
$('journal').innerHTML = lecteur;

// La fête de Nom d'une Quille : ses baraques sont dessinées par le jeu, sans image à part
$('jeu-quilles').innerHTML = village + `<span class="lever">${[['roue', 80, 74, 0], ['chapiteau', 54, 44, 0], ['frites', 97, 44, 0], ['kiosque', 28, 44, 0], ['platane', 7, 56, 0], ['lampions', 36, 20, 56, 'ciel']].map(([k, x, h, y, how = ''], i) => `<span class="${how}" style="left:${x}%;bottom:${y}%;height:${h}%;--i:${i}"><i>${dessin(k)}</i></span>`).join('')}</span><span class="rang">${chien()}${[0, 4, 1, 3, 2].map(k => quille(k)).join('')}</span>`;

// Le musée de Portrait Craché : les tableaux tombent du plafond autour du lama
$('galerie').innerHTML = `<span class="lever">${[['palmier', 5, 58, 0], ['buste', 95, 66, 0], [0, 23, 46, 40, 'ciel'], [1, 77, 46, 42, 'ciel']].map(([k, x, h, y, how = ''], i) => `<span class="${how}" style="left:${x}%;bottom:${y}%;height:${h}%;--i:${i}"><i>${typeof k === 'number' ? tableau(k, k ? 'choc' : '') + (k ? tache('#ff4f96', 4) : '') : `<svg viewBox="${MUSEE[k][0]}">${MUSEE[k][1]}</svg>`}</i></span>`).join('')}</span>${lamaSeul()}`;
// L'atelier de Croûte que Croûte : tableaux, objets et tubes viennent du jeu, sans image à part
$('atelier').innerHTML = `<span class="lever">${[[0, 20, 24, 69], [1, 50, 27, 68], [2, 80, 24, 69]].map(([k, x, h, y], i) => `<span class="ciel expo" style="left:${x}%;bottom:${y}%;height:${h}%;--i:${i}"><i>${toile(EXPOS[k])}</i></span>`).join('')}${[['pinceaux', 9, 19], ['plante', 92, 20]].map(([k, x, h], i) => `<span style="left:${x}%;bottom:46%;height:${h}%;--i:${i + 5}"><i>${objet(k)}</i></span>`).join('')}${[0, 9, 2, 5].map((k, i) => `<span style="left:${26 + i * 16}%;bottom:46%;height:17%;--i:${i + 2}"><i>${tube(k)}</i></span>`).join('')}</span>`;
// Le potager de Patate Chaude, dessiné par le jeu lui aussi : les légumes se lèvent autour de la patate allumée
$('potager').innerHTML = `<span class="lever">${[['tomates', 9, 62], ['citrouille', 27, 34], ['mais', 78, 76], ['carotte', 93, 48]].map(([k, x, h], i) => `<span style="left:${x}%;bottom:0;height:${h}%;--i:${i}"><i>${LEGUMES[k]()}</i></span>`).join('')}</span>${patate(0)}`;

// Le livre animé de Compte de Fées
{ const l = document.querySelector('#comptes .livre'); l.innerHTML = scene(CHAPTERS[0]) + `<span class="fee">${fairy()}</span>`; l.querySelectorAll('.pop').forEach((p, i) => { p.style.transitionDelay = i * .07 + 's'; }); }

// Le crocodile de Croque-Notes et son orchestre, qui se lèvent au défilement
{ const l = document.querySelector('#croque .scene'); l.innerHTML = kiosque(LIEUX.kiosque); l.querySelectorAll('.pop').forEach((p, i) => { p.style.transitionDelay = i * .07 + 's'; }); }

// Les cahiers de Bonne École, et l'élève qui reprend où il en était
const cahierDe = (m, c) => `<svg viewBox="0 0 170 210"><path fill="${c}" d="M0 4a4 4 0 0 1 4-4H158a12 12 0 0 1 12 12V198a12 12 0 0 1-12 12H4a4 4 0 0 1-4-4Z"/><path fill="#0000004d" d="M0 4a4 4 0 0 1 4-4H14V210H4a4 4 0 0 1-4-4Z"/><path fill="#fff" d="M34 20H152V74H34Z"/><path fill="none" stroke="#1a2466" stroke-width="5" stroke-linecap="round" d="M50 40H136M64 57H122"/><svg x="62" y="102" width="104" height="104" viewBox="0 0 100 100">${DESSINS[m].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></svg>`;
$('pupitre').innerHTML = `<span class="lever">${[['francais', '#d3202f', 19, 62], ['physique-chimie', '#6d2fc0', 81, 62], ['maths', '#2447d8', 50, 76]].map(([m, c, x, h], i) => `<span style="left:${x}%;bottom:0;height:${h}%;--i:${i}"><i>${cahierDe(m, c)}</i></span>`).join('')}</span>`;
function classe() { let d; try { d = JSON.parse(localStorage.getItem('bonne-ecole.v1')); } catch { } const e = Array.isArray(d?.enfants) ? d.enfants.find(x => x.id === d.moi) : 0; $('ecole').querySelector('[data-go]').textContent = e && typeof e.nom === 'string' ? `Le bureau de ${e.nom.slice(0, 12)}` : 'Ouvrir'; }
classe(); addEventListener('pageshow', classe);

/* ---------- le décor se lève au défilement ---------- */
// Sur chaque affiche : [dessin dans images/decor, x %, hauteur %, distance du bas %, façon d'arriver]. « ciel » descend d'en haut, « fleur » s'ouvre à plat.
const LEVER = {
  froid: [[1, 92, 36, 44], [2, 68, 20, 43], [4, 9, 22, 42], [3, 88, 17, 41], [0, 28, 31, 40]],
  mesure: [[1, 90, 38, 45], [0, 9, 34, 45], [2, 30, 30, 45], [4, 87, 26, 74, 'ciel'], [3, 52, 21, 66, 'ciel']],
  pont: [[0, 10, 34, 40], [1, 88, 40, 38], [3, 27, 25, 44], [2, 71, 24, 44]],
  carreaux: [[2, 82, 38, 43], [0, 14, 34, 43], [4, 62, 20, 72, 'ciel'], [3, 44, 20, 43], [1, 97, 32, 42], [5, 30, 11, 78, 'ciel']],
  gelees: [[0, 7, 38, 42], [1, 88, 32, 41], [4, 66, 26, 66, 'ciel'], [2, 70, 34, 43], [3, 98, 40, 43]],
  mouton: [[0, 20, 30, 53], [1, 84, 36, 55], [2, 56, 29, 56], [3, 38, 21, 72, 'ciel']],
  taupe: [[0, 11, 23, 50], [1, 89, 23, 50], [2, 25, 14, 50], [3, 75, 16, 50]],
  sirops: [[0, 8, 44, 42], [1, 91, 42, 42], [2, 71, 27, 42], [4, 34, 12, 76, 'ciel']],
  carpes: [[1, 13, 40, 43], [3, 38, 17, 44], [0, 86, 30, 43], [4, 60, 28, 44], [2, 71, 14, 43]],
  nains: [[1, 88, 34, 45], [0, 10, 27, 45], [2, 58, 24, 74, 'ciel']],
  filou: [[0, 5, 46, 42], [1, 86, 44, 42], [2, 17, 28, 42], [3, 70, 20, 42]],
  anneaux: [[1, 8, 23, 47, 'fleur'], [0, 91, 22, 46, 'fleur'], [4, 88, 15, 74, 'fleur'], [2, 30, 17, 76, 'fleur'], [3, 60, 18, 44, 'fleur']],
  epingles: [[0, 12, 44, 45], [2, 86, 25, 46], [1, 30, 19, 47], [3, 33, 15, 72, 'ciel'], [4, 66, 16, 47]],
  bahut: [[1, 14, 25, 48], [0, 37, 32, 48], [2, 62, 25, 48], [3, 85, 30, 48]],
  bouillon: [[2, 87, 25, 41], [0, 10, 24, 41], [1, 97, 27, 52], [3, 3, 23, 55]],
  panier: [[1, 9, 38, 42], [0, 83, 27, 42], [2, 62, 15, 42], [3, 93, 30, 68, 'ciel']],
  bazar: [[1, 12, 26, 42], [0, 79, 42, 42], [2, 34, 25, 42], [3, 50, 30, 70, 'ciel']],
  fronde: [[1, 12, 40, 43], [0, 84, 46, 42], [3, 40, 17, 43], [4, 45, 26, 65, 'ciel'], [2, 93, 22, 73, 'ciel']],
  broc: [[0, 16, 29, 52], [1, 49, 27, 52], [2, 86, 31, 52], [3, 67, 16, 52], [5, 33, 15, 75, 'ciel'], [4, 64, 17, 77, 'ciel']],
  famille: [[1, 29, 37, 48], [0, 51, 43, 48], [2, 73, 40, 48], [3, 9, 41, 48], [4, 94, 35, 48], [5, 64, 12, 87, 'ciel']],
  nuage: [[0, 87, 28, 41], [2, 11, 32, 42], [1, 71, 38, 43], [3, 26, 28, 62, 'ciel']],
  foot: [[0, 9, 30, 42], [1, 90, 31, 42], [2, 28, 25, 42], [3, 47, 11, 42]],
  pic: [[0, 50, 47, 41], [1, 83, 30, 41], [2, 14, 32, 41], [3, 31, 15, 40], [4, 99, 26, 42], [5, 76, 21, 70, 'ciel']],
  pignon: [[0, 50, 56, 41], [1, 78, 33, 58, 'ciel'], [2, 12, 47, 41], [3, 95, 36, 41], [5, 73, 11, 41], [4, 30, 20, 73, 'ciel']],
  poule: [[4, 31, 45, 43], [0, 9, 38, 43], [1, 90, 35, 43], [3, 57, 17, 72, 'ciel'], [6, 21, 16, 41], [5, 62, 43, 39]],
  tapis: [[4, 95, 42, 58], [0, 25, 27, 53], [1, 50, 27, 55], [2, 75, 27, 53], [3, 9, 26, 70, 'ciel']],
  fete: [[1, 7, 30, 43], [0, 96, 40, 43], [2, 73, 24, 71, 'ciel']],
};
const morceau = (id, k) => { const [w, h, at] = DECOR[id], [px, pw, ph] = at[k]; return [pw / ph, `background-size:${w / pw * 100}% ${h / ph * 100}%;background-position:${w > pw ? px / (w - pw) * 100 : 0}% ${h > ph ? 100 : 0}%`]; };
for (const [id, set] of Object.entries(LEVER)) {
  const box = document.createElement('span'); box.className = 'lever'; box.ariaHidden = true;
  box.innerHTML = set.map(([k, x, tall, y, how = ''], i) => { const [ratio, fond] = morceau(id, k); return `<span class="${how}" style="left:${x}%;bottom:${y}%;height:${tall}%;aspect-ratio:${ratio};--i:${i}"><i style="${fond}"></i></span>`; }).join('');
  const a = $(id), under = a.querySelector('#pre'); under ? under.firstElementChild.after(box) : a.lastElementChild.before(box);
}
// Levé quand l'affiche est à moitié là, replié quand elle est repartie : l'animation rejoue à chaque passage.
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio > .45) e.target.classList.add('vu'); else if (e.intersectionRatio < .06) e.target.classList.remove('vu'); else return; e.target.querySelectorAll('.pop').forEach(p => p.classList.toggle('up', e.target.classList.contains('vu'))); }), { threshold: [0, .05, .46] });
const near = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; near.unobserve(e.target); e.target.style.setProperty('--decor', `url(${new URL(`images/decor/${e.target.id}.webp`, location.href)})`); }), { rootMargin: '900px 0px' });
document.querySelectorAll('main a').forEach(a => { seen.observe(a); if (LEVER[a.id]) near.observe(a); });

/* ---------- l'affiche s'ouvre et le jeu se charge derrière ---------- */
// Le dessin qui sautille pendant le chargement : le premier du décor ou celui choisi dans HEROS, ou un dessin du jeu quand l'affiche n'a pas d'image
const SVG = { chats: () => cat(0), hameau: () => portrait('loup'), meute: () => papier('phare'), diner: () => rampante, quilles: () => quille(0), portraits: () => lamaSeul(), croute: () => tube(0), patates: () => patate(0), comptes: () => fairy(), croque: () => croco(), ecole: () => cahierDe('maths', '#2447d8') }, HEROS = { filou: 2, panier: 2, pic: 5 };
async function sauteur(id) {
  if (SVG[id]) return SVG[id]();
  const [w, h, at] = DECOR[id], k = HEROS[id] ?? LEVER[id][0][0], [px, pw, ph] = at[k], img = new Image(); img.src = `images/decor/${id}.webp`; await img.decode();
  const c = document.createElement('canvas'); c.width = pw; c.height = ph; c.getContext('2d').drawImage(img, px, h - ph, pw, ph, 0, 0, pw, ph);
  return `<img alt="" decoding="sync" src="${c.toDataURL('image/webp', .9)}">`;
}
document.querySelector('main').addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); Rideau.ouvre(a, sauteur(a.id));
});

/* ---------- les catégories ---------- */
// L'accueil est une page de catégories, avec le dernier jeu ouvert au-dessus. Toucher une catégorie montre ses affiches ; les autres attendent dans #reserve.
// « Mes parties » garde les derniers jeux ouverts et ceux déjà commencés. Le dessin de chaque catégorie : un dessin de jeu, ou [jeu, morceau de images/decor].
const RAYONS = { tete: () => cat(0), mots: ['bouillon', 1], action: ['foot', 2], musique: ['mesure', 3], casino: ['poule', 5], amis: () => mouton(0), detente: ['bazar', 1], ecole: () => cahierDe('maths', '#2447d8') };
const main = document.querySelector('main'), nav = $('rayons'), retour = $('retour'), RECENTS = 'salle-de-jeux.recents', ICI = 'salle-de-jeux.ici';
if (nav && retour) {
  const posters = [...main.children], tab = k => nav.querySelector(`[data-va="${k}"]`), titre = document.querySelector('h1'), nom = titre.textContent;
  const read = (store, key) => { try { return JSON.parse(store.getItem(key)); } catch { } }, write = (store, key, v) => { try { store.setItem(key, JSON.stringify(v)); } catch { } };
  const recents = () => { const l = read(localStorage, RECENTS); return Array.isArray(l) ? l : []; };
  const started = () => { const last = recents().map(id => posters.find(a => a.id === id)).filter(Boolean); return [...new Set([...last, ...posters.filter(a => !/^(Jouer|Ouvrir)$/.test(a.querySelector('[data-go]').textContent))])].slice(0, 6); };
  const list = k => k === 'reprendre' ? started() : k === 'tous' ? posters : k === 'menu' ? started().slice(0, 1) : posters.filter(a => a.dataset.rayon?.split(' ').includes(k));
  [...nav.children].forEach((b, i) => {
    const d = b.querySelector('.dessin'), r = RAYONS[b.dataset.va]; b.style.setProperty('--i', i); b.dataset.nom = b.childNodes[1].textContent;
    if (typeof r === 'function') d.innerHTML = r(); else if (r) { const [ratio, fond] = morceau(...r); d.innerHTML = `<i style="aspect-ratio:${ratio};background-image:url(images/decor/${r[0]}.webp);${fond}"></i>`; }
  });
  let here;
  const show = k => {
    if (k === 'reprendre' && started().length < 2 || !tab(k)) k = 'menu';
    here = k; const l = list(k), menu = k === 'menu';
    $('reserve').append(...posters.filter(a => !l.includes(a))); main.append(...l); main.dataset.montre = k; main.hidden = !l.length;
    nav.hidden = !menu; retour.hidden = menu; document.body.classList.toggle('rayon', !menu); titre.textContent = menu ? nom : tab(k).dataset.nom;
    if (menu) for (const b of nav.children) { const n = list(b.dataset.va).length; b.querySelector('small').textContent = b.dataset.va === 'ecole' ? '6 matières' : `${n} jeu${n > 1 ? 'x' : ''}`; b.hidden = b.dataset.va === 'reprendre' && n < 2; }
    tiles();
  };
  const va = k => { show(k); write(sessionStorage, ICI, { va: here }); scrollTo(0, 0); };
  // Le geste « retour » du téléphone ramène aussi aux catégories
  nav.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    // L'école n'a qu'une affiche : on y entre tout de suite
    if (b.dataset.va === 'ecole') { write(localStorage, RECENTS, ['ecole', ...recents().filter(id => id !== 'ecole')].slice(0, 6)); write(sessionStorage, ICI, { va: 'menu' }); location.href = $('ecole').href; return; }
    history.pushState({ va: b.dataset.va }, ''); va(b.dataset.va); retour.focus({ preventScroll: true }); });
  retour.addEventListener('click', () => { if (history.state?.va) history.back(); else va('menu'); });
  addEventListener('popstate', e => va(e.state?.va || 'menu'));
  main.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; write(localStorage, RECENTS, [a.id, ...recents().filter(id => id !== a.id)].slice(0, 6)); write(sessionStorage, ICI, { va: here, jeu: a.id }); });
  // De retour d'un jeu : la même catégorie, à la hauteur de ce jeu
  const back = read(sessionStorage, ICI); show(back?.va || 'menu');
  if (back?.jeu && here !== 'menu' && here !== 'reprendre' && main.contains($(back.jeu))) $(back.jeu).scrollIntoView({ block: 'center' });
  addEventListener('pageshow', e => { if (e.persisted && (here === 'menu' || here === 'reprendre')) { show(here); scrollTo(0, 0); } });
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
