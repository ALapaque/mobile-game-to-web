import * as R from './regles.js';
import { CONTES, PHRASES, prenom, propre, repliques, scene } from './recits.js';
import { save, persist } from './save.js';
import { maison, portrait, vignette, dessin, COEUR } from './dessins.js';
import * as V from './narrateur.js';
import { scores } from '../../js/scores.js';
import { glisser, deplace, POIGNEE } from '../../js/glisser.js';
import { fiche, son, texte as prise, HAUT } from './prenoms.js';

const $ = id => document.getElementById(id), ecran = $('ecran'), ECRITS = repliques(), SCENES = Object.fromEntries(Object.entries(ECRITS).map(([k, t]) => [k, scene(t)])), TEXTES = Object.fromEntries(Object.entries(ECRITS).map(([k, t]) => [k, propre(t)]));

const colle = s => String(s).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), html = s => colle(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DIT = Object.fromEntries(Object.entries(TEXTES).map(([k, t]) => [k, colle(t)]));
const nom = i => save.joueurs[i].nom.trim() || `Joueur ${i + 1}`, N = i => html(nom(i)), P = () => save.partie, conte = () => CONTES.find(c => c.id === P().conte);
const hasard = (a, b) => a + Math.random() * (b - a), pris = l => l[Math.floor(Math.random() * l.length)];
const raz = scores({ joueurs: () => save.joueurs, cle: 'v', nom: 'victoires', zero: '0<small>victoire</small>', persist, son: () => { V.reveille(); V.joue('touche'); } });
const CIELS = { soir: '#f0894f', nuit: '#0c2c37', aube: '#f6cfa8', jour: '#a5d8d4' };
const heure = h => { document.body.dataset.heure = h; monde('heure', h); document.querySelector('meta[name=theme-color]').content = CIELS[h]; };

/* ---------- le village en 3D (village.js), ou le décor en papier : les deux sont toujours prêts, la classe d3 choisit ---------- */
const joue3 = {}, calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let V3 = null, charge3 = null, refus3 = false;
/** Tout ce qu'on demande au village est retenu, pour le lui redire s'il arrive plus tard. */
function monde(k, ...a) { joue3[k === 'fenetre' ? k + a[0] : k] = [k, a]; if (k !== 'effet') V3?.[k](...a); else if (en3d()) V3.effet(...a); }
const en3d = () => !!V3 && !refus3 && save.trois, camera = (nom, o) => monde('plan', nom, o);
const lent3 = () => { refus3 = true; bascule(); };
function prepare3() {
  if (refus3 || charge3) return charge3; return charge3 = import('./village.js').then(m => m.ouvre($('scene'), { calme, lent: lent3 })).then(v => {
    V3 = v; document.documentElement.style.setProperty('--photos', `url(${v.photos})`); v.suit(accroche); delete joue3.effet; const l = Object.values(joue3), rang = { peuple: 0, lieu: 1 }; l.sort((a, b) => (rang[a[0]] ?? 2) - (rang[b[0]] ?? 2)); for (const [k, a] of l) v[k](...a);
  }).catch(() => { refus3 = true; }).then(bascule);
}
function bascule() { const o = en3d(); document.body.classList.toggle('d3', o); V3?.marche(o); if (o) cadrer(); else ecran.querySelectorAll('.rue .foyer').forEach((f, i) => { f.style.cssText = '--r:' + i; }); dormir();
  if (refus3) { $('trois').disabled = true; $('trois').checked = false; ecran.querySelectorAll('[data-a=decor]').forEach(b => { b.disabled = !!b.dataset.v; b.setAttribute('aria-pressed', !b.dataset.v); }); } }
const dormir = () => V3?.dors(document.hidden || enPause || !$('pause').hidden || $('reglages').open);
const logis = k => `${maison(k)}<i class="photo" style="--c:${k % 8};--l:${k >> 3}"></i>`;
/** Les maisons à toucher : en 3D, chaque bouton se pose sur sa maison, dans la partie libre de l'écran. */
function cadrer() {
  const l = ecran.querySelector('.rue')?.parentElement; if (!l) return; if (!en3d()) { joue3.plan = ['plan', ['hameau', undefined]]; return; }
  V3.cadre({ left: ecran.offsetLeft + l.offsetLeft - 8, top: l.offsetTop + 6, width: l.offsetWidth + 16, height: Math.max(120, l.offsetHeight - 38) }); camera('hameau'); V3.bouge();
}
function accroche() {
  const l = ecran.querySelector('.rue'); if (!l || !en3d()) return; const la = V3.nom === 'hameau' && !V3.voyage(); l.classList.toggle('la', la); if (!la) return;
  const p = l.parentElement, x0 = ecran.offsetLeft + p.offsetLeft, y0 = p.offsetTop;
  for (const f of l.children) { const o = V3.ou(+f.dataset.v); if (o) { f.style.cssText = `--r:${f.style.getPropertyValue('--r')};left:${(o[0] - x0 - o[3] / 2).toFixed(1)}px;top:${(o[1] - y0).toFixed(1)}px;width:${o[3].toFixed(1)}px;height:${(o[2] - o[1] + 28).toFixed(1)}px`; } }
}
const etats = etat => save.joueurs.forEach((_, i) => monde('fenetre', i, !P() || R.vivant(P(), i) ? etat : 'noire'));
const gens = joie => monde('foule', P() ? R.vivants(P()) : null, !!joie);

/* ---------- le temps : il s'arrête avec le jeu ---------- */
let vue = 0, enPause = false, attentes = [];   // vue change à chaque écran : tout ce que l'écran précédent attendait est abandonné
const attends = ms => new Promise(ok => { attentes.push({ reste: ms, ok, v: vue }); });
let avant = performance.now();
setInterval(() => {
  const t = performance.now(), dt = Math.min(400, t - avant); avant = t; if (enPause) return;
  for (const a of attentes) a.reste -= dt; const prets = attentes.filter(a => a.reste <= 0); attentes = attentes.filter(a => a.reste > 0); for (const a of prets) if (a.v === vue) a.ok();
  if (parle && !V.enMarche() && ++muet > 14) suspend(); else if (V.enMarche()) muet = 0;
}, 100);
let parle = false, muet = 0;
const raconte = () => P() && !save.humain && ['conte', 'nuit', 'aube', 'verdict', 'vote', 'fin'].includes(P().phase) && !accueilli;
function suspend() { if (enPause || !raconte()) return; enPause = true; setTimeout(dormir); V.endors(); $('pause').hidden = false; }
$('reprendre').onclick = async () => { await V.reveille(); muet = 0; enPause = false; $('pause').hidden = true; dormir(); veille(); };
let verrou; async function veille() { try { if (!verrou || verrou.released) verrou = await navigator.wakeLock?.request('screen'); } catch { /* refusé : l'écran s'éteindra */ } }

/* ---------- écrans ---------- */
let accueilli = true;
function montre(contenu, h, classe = '') { vue++; attentes = []; V.tais(); parle = false; if (h) heure(h); ecran.className = classe + (save.humain && P() && !accueilli ? ' meneur' : ''); ecran.innerHTML = contenu; monde('choisis', null); ajuste(ecran.querySelector('h1')); }
function ajuste(e) { if (!e) return; e.style.fontSize = ''; let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 14) e.style.fontSize = (t -= 1) + 'px'; }
document.fonts?.ready.then(() => ajuste(ecran.querySelector('h1')));
/** Le décor en papier qui se lève derrière : [dessin, x %, hauteur en vh, plan]. Il ne dépend que du conte. */
let pose = '';
function decor(l) {
  const c = JSON.stringify(l); if (c === pose) return; pose = c;
  for (const [id, plan] of [['loin', 0], ['pres', 1]]) { const d = $(id); d.innerHTML = l.filter(e => e[3] === plan).map(([k, x, t], i) => `<span class="pop" style="left:${x}%;height:${t}vh;--i:${i}">${typeof k === 'number' ? maison(k) : dessin(k)}</span>`).join(''); void d.offsetWidth; d.querySelectorAll('.pop').forEach(e => e.classList.add('la')); }
}
const lieu = (nom = 'place') => { monde('lieu', conte().id); camera(nom); };
const PLACE = c => [[c, 50, 34, 0], ['sapin', 9, 21, 0], ['sapin', 92, 24, 0], ['arbre', 84, 21, 1], ['lanterne', 16, 19, 1]], VIDE = [['sapin', 4, 17, 0], ['sapin', 96, 20, 0]];

/* ---------- la parole ---------- */
const dernier = {}; function variante(k) { const n = PHRASES[k].length; let i = Math.floor(Math.random() * n); if (n > 1 && i === dernier[k]) i = (i + 1) % n; dernier[k] = i; return `${k}.${i}`; }
/** Affiche et dit une réplique, suivie d'un nom s'il y en a un. Avec un meneur, c'est lui qui lit, puis il touche « Suite ». */
async function dis(k, qui = null, cible = $('texte')) {
  if (!TEXTES[k]) k = variante(k); const v = vue, t = TEXTES[k];
  if (cible) { cible.innerHTML = `<span>${html(t)}</span>`; cible.classList.remove('vient'); void cible.offsetWidth; cible.classList.add('vient'); }
  const nomme = () => { if (qui != null && cible) cible.insertAdjacentHTML('beforeend', ` <strong>${N(qui)}</strong>`); };
  if (save.humain) { nomme(); if (qui == null) await suite('Suite'); if (v !== vue) return new Promise(() => { }); return; }
  parle = true; muet = 0;
  try { await V.dit(k, lecture(k, cible)); if (v !== vue) return new Promise(() => { }); if (qui != null) { V.joue('roulement', 0, .7); await attends(1500); nomme(); const s = son(prise(nom(qui))), n = prenom(nom(qui)); if (s) await V.cite(s); else await V.dit(V.duree(n) ? n : 'inconnu.0'); } }
  catch { if (v === vue) await attends(1200 + t.length * 60); nomme(); }   // voix perdue en route : le texte reste le temps d'être lu
  if (v !== vue) return new Promise(() => { }); parle = false;
}
/** Le texte suit la voix phrase par phrase, et les sons tombent dans les silences prévus dans recits.js. */
function lecture(k, cible) {
  const { phrases, sons } = SCENES[k], silences = {}, debuts = {}; let bout = [], n = 0; for (const i in sons) silences[i] = sons[i][1];
  phrases.forEach((f, i) => { if (!i || n + f.length > 135 || sons[i - 1]) { debuts[i] = bout = []; n = 0; } bout.push(f); n += f.length; });
  const ecrit = i => { if (!debuts[i] || !cible?.isConnected || Object.keys(debuts).length < 2) return; cible.innerHTML = `<span class="${debuts[i].join('').length < 9 ? 'cri' : ''}">${html(debuts[i].join(' '))}</span>`; cible.classList.remove('vient'); void cible.offsetWidth; cible.classList.add('vient'); };
  return { silences, phrase: ecrit, fait: i => { V.joue(sons[i][0], .08); effet(sons[i][0]); } };
}
/** Ce qu'on voit quand un son tombe : l'éclair, l'ombre du loup, la cloche qui part à la volée. */
const EFFETS = { orage: 1500, hurle: 4200, glas: 2600, douze: 3400, clous: 1000, casse: 700, peur: 1400 };
function effet(k) { if (!EFFETS[k]) return; const c = document.body.classList; c.remove('e-' + k); void document.body.offsetWidth; c.add('e-' + k); clearTimeout(effet[k]); effet[k] = setTimeout(() => c.remove('e-' + k), EFFETS[k]); monde('effet', k); if (k === 'hurle' && en3d() && V3.nom !== 'lune') { const la = joue3.plan[1], v = vue; camera('lune', { duree: 1.5 }); setTimeout(() => { if (v === vue && V3.nom === 'lune') camera(la[0], { ...la[1], duree: 2 }); }, 4300); } }
function suite(texte, zone = ecran.querySelector('.bas')) { return new Promise(ok => { const b = document.createElement('button'); b.className = 'gros'; b.textContent = texte; b.onclick = () => { b.remove(); V.reveille(); V.joue('touche'); ok(); }; zone.prepend(b); }); }
function aller(phase) { P().phase = phase; persist(); ECRANS[phase](); }

/* ---------- accueil et village ---------- */
function accueil() {
  accueilli = true; V.ambiance(); V.musique(); const j = save.joueurs, k = i => j[i]?.k ?? i;
  montre(`<h1 id="titre">Entre Chien <span>et Loup</span></h1><p id="pitch">Le téléphone raconte l’histoire. À vous de trouver qui hurle à la lune. De 5 à 16 joueurs.</p>
<div class="bas">${P() && P().phase !== 'fin' ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="village">Nouvelle partie</button>' : '<button class="gros" data-a="village">Jouer</button>'}<div class="trio" role="group" aria-label="Décor">${[[1, 'Village en 3D'], ['', 'Papier découpé']].map(([v, t]) => `<button data-a="decor" data-v="${v}" aria-pressed="${(save.trois && !refus3) === !!v}" ${v && refus3 ? 'disabled' : ''}>${t}</button>`).join('')}</div></div>`, 'soir', 'devant');
  monde('peuple', j.map(x => x.k)); monde('lieu', reveillon() ? 'reveillon' : 'cloche'); monde('foule', null); monde('meute', false); j.forEach((_, i) => monde('fenetre', i, 'eveil')); camera('accueil');
  decor([['cloche', 73, 31, 0], ['sapin', 95, 20, 0], ['sapin', 6, 18, 0], [k(0), 22, 17, 0], [k(1), 45, 15, 0], [k(2), 12, 17, 1], [k(3), 38, 19, 1], [k(4), 66, 17, 1], ['lanterne', 88, 19, 1]]);
}
const interrupteur = (cle, titre, texte, dessus = '') => `<label class="choix">${dessus}<span><b>${titre}</b><small>${texte}</small></span><input type="checkbox" data-r="${cle}"></label>`;
function village(garde) {
  accueilli = false; if (!garde) { V.ambiance(); V.musique(); } const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.joueurs.length, simples = n - save.loups - save.speciaux.length;
  montre(`<h2 class="titre2">Le village</h2><div class="defile"><ul class="liste">${save.joueurs.map((j, i) => `<li>${POIGNEE}<button class="toit" data-a="look" data-v="${i}" aria-label="Changer la maison de ${N(i)}">${logis(j.k)}</button><input data-nom="${i}" maxlength="12" value="${html(j.nom)}" placeholder="Joueur ${i + 1}" aria-label="Nom du joueur ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next"><button class="ecoute${prise(j.nom) ? ' moi' : ''}" data-a="ecoute" data-v="${i}" aria-label="Écouter le prénom de ${N(i)}" ${j.nom.trim() ? '' : 'hidden'}>${HAUT}</button>${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('')}</ul>
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter un joueur</button>' : ''}${raz.bouton(true)}<p class="note">Le narrateur appelle chacun par son prénom. Touche le haut-parleur pour l’écouter ou l’enregistrer au micro.</p>
<h3>Les rôles</h3><div class="carte"><div class="choix">${vignette('loup')}<span><b>Loups-garous</b><small>Ils dévorent quelqu’un chaque nuit</small></span><div class="pas"><button data-a="moins" aria-label="Un loup de moins" ${save.loups > 1 ? '' : 'disabled'}>−</button><span>${save.loups}</span><button data-a="plus" aria-label="Un loup de plus" ${save.loups < R.maxLoups(n) && save.loups + save.speciaux.length < n ? '' : 'disabled'}>+</button></div></div>
${[['voyante', 'Regarde une carte par nuit'], ['berger', 'Son chien protège une maison'], ['herboriste', 'Un remède et un poison'], ['braconnier', 'Tire en partant'], ['fou', 'Gagne s’il se fait chasser']].map(([r, t]) => interrupteur('s.' + r, R.ROLES[r][0], t, vignette(r))).join('')}
<div class="choix">${vignette('villageois')}<span><b>Villageois</b><small>Tous les autres joueurs</small></span><strong>${simples}</strong></div></div>
<h3>La partie</h3><div class="carte">${interrupteur('humain', 'L’un de nous raconte', 'Un meneur qui ne joue pas lit les textes à la place du téléphone')}${interrupteur('revele', 'Montrer les cartes', 'Quand quelqu’un quitte la partie, on voit son rôle')}${interrupteur('amoureux', 'Les amoureux', 'Deux joueurs au hasard : si l’un part, l’autre aussi')}
<div class="choix"><span><b>Durée du débat</b></span><div class="trio">${[[0, 'Libre'], [3, '3 min'], [5, '5 min']].map(([v, t]) => `<button data-a="duree" data-v="${v}" aria-pressed="${save.duree === v}">${t}</button>`).join('')}</div></div></div></div>
<div class="bas"><p id="alerte" role="alert" hidden></p><button class="gros" data-a="distribuer">Distribuer les cartes</button></div>`, 'soir', garde ? 'fixe' : '');
  monde('peuple', save.joueurs.map(j => j.k)); monde('foule', null); monde('meute', false); save.joueurs.forEach((_, i) => monde('fenetre', i, 'eveil')); camera('toits'); decor(VIDE); ecran.querySelectorAll('[data-r]').forEach(e => { const k = e.dataset.r; e.checked = k.startsWith('s.') ? save.speciaux.includes(k.slice(2)) : save[k]; if (k.startsWith('s.') && !e.checked && simples < 1) e.disabled = true; });
  if (garde) ecran.querySelector('.defile').scrollTop = y;
}
const regler = () => { const n = save.joueurs.length; Object.assign(save, save.auto ? R.conseil(n) : R.borne(n, save.loups, save.speciaux)); persist(); };
const libres = () => [...Array(R.MAX).keys()].filter(k => !save.joueurs.some(j => j.k === k));
const reveillon = () => { const j = new Date(Date.now() - 432e5); return j.getMonth() === 11 && j.getDate() === 31; };   // le soir du 31, jusqu'au lendemain midi
function nouvelle() {
  const l = CONTES.map(c => c.id), neufs = l.filter(c => !save.contes.includes(c)), fete = reveillon() && neufs.includes('reveillon'),
    c = fete ? 'reveillon' : pris(neufs.length ? neufs : l.filter(c => c !== save.contes.at(-1)));
  save.contes = [...(neufs.length ? save.contes : []), c]; save.partie = R.creer(save.joueurs.length, save, c); monde('peuple', save.joueurs.map(j => j.k)); monde('meute', false); monde('foule', null); if (!save.humain) V.charge(); veille(); aller('cartes');
}

/* ---------- les cartes, derrière les volets ---------- */
function voir(i, texte, bouton, apres) {
  const p = P(), r = p.roles[i], c = p.coeurs, aime = c?.includes(i) ? c[0] === i ? c[1] : c[0] : null;
  montre(`<div class="haut"><h1>${N(i)}</h1><p>${texte}</p></div><div class="fenetre"><div class="cadre"><div class="dedans"></div><i class="volet g"></i><i class="volet d"></i></div></div>
<div class="bas"><button class="gros clair" id="tenir">Maintiens pour ouvrir</button><button class="gros" id="suite" disabled>${bouton}</button></div>`, 'soir'); monde('lieu', conte().id); etats('eveil'); camera('porte', { maison: i }); decor(VIDE);
  const cadre = ecran.querySelector('.cadre'), dedans = ecran.querySelector('.dedans'), b = $('tenir'); let t0 = 0, actif = null;
  const ouvre = id => { if (actif != null) return; actif = id; t0 = performance.now(); V.reveille(); V.joue('volet'); dedans.innerHTML = `${portrait(r)}<div class="nomrole"><b>${R.ROLES[r][0]}</b><small>${R.ROLES[r][1]}</small>${c ? `<em>${COEUR}<span>${aime != null ? `Ton cœur bat pour ${N(aime)}` : 'Ton cœur est à prendre'}</span></em>` : ''}</div>`; cadre.classList.add('ouvert'); };
  const ferme = () => { if (actif == null) return; actif = null; cadre.classList.remove('ouvert'); const v = vue; setTimeout(() => { if (v === vue && actif == null) dedans.textContent = ''; }, 200); if (performance.now() - t0 > 350) { $('suite').disabled = false; b.textContent = 'Revoir ma carte'; } };
  for (const e of [b, cadre]) { e.addEventListener('pointerdown', ev => { if (ev.button) return; ev.preventDefault(); ouvre(ev.pointerId); }); e.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false }); }
  b.addEventListener('keydown', ev => { if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) { ev.preventDefault(); ouvre('clavier'); } }); b.addEventListener('keyup', ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); ferme(); } });
  relache = id => { if (id == null || id === actif) ferme(); }; $('suite').onclick = () => { if (actif == null) { V.joue('touche'); relache = null; apres(); } };
}
let relache = null; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => relache?.(e.pointerId)); addEventListener('blur', () => relache?.());
function cartes() {
  const p = P(), n = save.joueurs.length; if (p.i >= n) return aller('place');
  voir(p.i, 'Prends le téléphone. Que personne d’autre ne regarde.', p.i + 1 < n ? `Passer à ${nom(p.i + 1)}` : 'Tout le monde a vu', () => { p.i++; p.i >= n ? aller('place') : aller('cartes'); });
}
function place() {
  const h = save.humain;
  montre(`<div class="haut"><h1>${h ? 'Au meneur de jouer' : 'Au milieu de la table'}</h1><p>${h ? 'Celui qui raconte garde le téléphone. Il lit chaque texte à voix haute et touche ce que les joueurs lui montrent.' : 'Posez le téléphone où tout le monde peut le toucher. Montez le son.'}</p></div>
<div class="bas"><p id="alerte" role="status" hidden></p>${h ? '' : '<button class="gros clair" data-a="essai">Écouter le narrateur</button>'}<button class="gros" data-a="commencer">Commencer l’histoire</button></div>`, 'soir'); lieu(); decor(PLACE(conte().id)); veille();
}
async function commencer() {
  await V.reveille(); if (!save.humain && !await V.charge()) { const a = $('alerte'); if (!a) return; a.hidden = false; a.textContent = 'La voix n’a pas pu se charger. Vérifie le réseau et réessaie, ou lisez l’histoire vous-mêmes.'; if (!$('nous')) a.insertAdjacentHTML('afterend', '<button class="gros clair" id="nous" data-a="nous">L’un de nous raconte</button>'); return; }
  aller('conte');
}

/* ---------- l'histoire ---------- */
// Les bruits de chaque conte, le jour et la nuit
const FONDS = { cloche: [['vent'], ['vent', 'grillons']], reveillon: [['feu'], ['vent']], moulin: [['vent'], ['vent', 'grillons']], bal: [['foule', 'feu'], ['grillons']], auberge: [['pluie', 'feu'], ['pluie']] };
const page = (titre, h, bas = '') => montre(`<div class="haut"><h1>${titre}</h1></div><p id="texte" aria-live="polite"></p><div class="bas">${bas}</div>`, h, 'page');
async function lisConte() {
  const c = conte(); page(html(c.titre), 'soir', '<button class="lien" data-a="passer">Passer l’histoire</button>'); lieu('accueil'); etats('eveil'); monde('foule', null); decor(PLACE(c.id)); V.ambiance(...FONDS[c.id][0]); V.musique('conte'); V.joue('page'); await attends(save.humain ? 700 : 3000);
  for (const i of c.intro.keys()) { camera(i ? ['ruelle', 'place', 'foret', 'toits'][i % 4] : 'accueil', { duree: 3.5 }); await dis(`${c.id}.intro.${i}`); await attends(900); }
  tombe();
}
const tombe = () => { const p = P(); delete p.annonce; delete p.reveille; R.debutNuit(p); aller('nuit'); };

/* ---------- la nuit ---------- */
// Le même écran pour tous les rôles, sans aucun bruit au toucher. Un rôle disparu garde un temps qui ressemble à celui d'un joueur.
const QUOI = { berger: ['Berger', 'Touche la maison que ton chien va garder.'], voyante: ['Voyante', 'Touche la maison dont tu veux voir la carte.'], loup: ['Loups-garous', 'Mettez-vous d’accord en silence, puis touchez votre proie.'], herboriste: ['Herboriste', ''] };
const TEMPS = { berger: 35, voyante: 35, loup: 75, herboriste: 50 };
async function nuit() {
  const p = P(), c = conte(); page('', 'nuit'); monde('lieu', c.id); monde('foule', null); etats(p.e ? 'dort' : 'eveil'); decor([]); V.ambiance(...FONDS[c.id][1]); V.musique('nuit');
  if (!p.e) { hameau('eveil'); await attends(save.humain ? 300 : 1200); V.joue('hurle'); effet('hurle'); await attends(save.humain ? 300 : 3000); couche(); await dis(`${c.id}.nuits.${(p.nuit - 1) % 4}`); await attends(save.humain ? 0 : 900); }
  await dis('yeux'); await attends(save.humain ? 0 : 3500);
  const noms = R.etapes(p); while (p.e < noms.length) await etape(noms[p.e]);
  page('', 'nuit'); await attends(save.humain ? 0 : 1200); R.aube(p); aller('aube');
}
const rue = (l, f = () => '', etat = () => '') => { const n = l.length, c = n < 5 ? 2 : n < 10 ? 3 : 4; return `<div class="rue${c > 3 ? ' serre' : ''}" style="--col:${c};--lig:${Math.ceil(n / c)}">${l.map((i, r) => `<button class="foyer" style="--r:${r}" data-v="${i}" ${f(i)}>${maison(save.joueurs[i].k, etat(i))}<span>${N(i)}</span></button>`).join('')}</div>`; };
/** Le hameau des joueurs, sous le texte du narrateur. */
function hameau(etat) { ecran.classList.add('hameau'); $('texte').insertAdjacentHTML('afterend', `<div class="lit">${rue(tous(), () => 'data-non', i => R.vivant(P(), i) ? etat : 'noire')}</div>`); etats(etat); cadrer(); }
const fenetre = (i, etat) => { monde('fenetre', i, etat); const m = ecran.querySelector(`.hameau .foyer[data-v="${i}"] .maison`); if (!m) return; if (etat === 'noire') m.outerHTML = maison(save.joueurs[i].k, 'noire'); else m.setAttribute('class', 'maison ' + etat); };
const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
/** Les fenêtres s'éteignent une à une. */
async function couche() { const l = melange(R.vivants(P())); for (const i of l) { await attends(save.humain ? 60 : 5200 / l.length); fenetre(i, 'dort'); } }
/** Au matin, elles se rallument une à une. La dernière hésite toujours, qu'il y ait un disparu ou non. */
async function leve() {
  const p = P(), pris = p.file.filter(a => a.t !== 'tir' && ['nuit', 'aussi'].includes(a.via)).map(a => a.i), l = melange(R.vivants(p).filter(i => !pris.includes(i))), h = save.humain, doute = pris.length ? pris : [l.pop()];
  for (const [n, i] of l.entries()) { await attends(h ? 60 : Math.min(420, 4200 / l.length) + n * 12); fenetre(i, 'eveil'); V.note(n); }
  await attends(h ? 100 : 900); if (doute.length === 1) camera('porte', { maison: doute[0], duree: 2.4 }); doute.forEach(i => fenetre(i, 'tremble')); if (!h) V.joue('coeur'); await attends(h ? 300 : 2600);
  if (pris.length) { pris.forEach(i => fenetre(i, 'noire')); V.joue('peur'); effet('peur'); await attends(h ? 300 : 2600); } else { fenetre(doute[0], 'eveil'); V.note(l.length); await attends(h ? 100 : 1100); }
}
async function etape(role) {
  const p = P(), voix = role === 'loup' ? p.roles.filter(r => r === 'loup').length > 1 ? 'loups' : 'loup' : role, la = R.tient(p, role), present = la.length > 0, [titre, quoi] = QUOI[role], h = save.humain;
  montre(`<div class="haut"><h1>${titre}</h1>${h ? '<p id="texte"></p>' : ''}<p id="quoi"></p></div>${h ? '' : '<p id="texte"></p>'}<div class="lit"></div><div class="bas"></div>`, 'nuit', 'nuit');
  if (h) { const k = variante(voix); $('texte').textContent = DIT[k]; } else { await dis(voix, null, $('quoi')); await attends(300); }
  const lit = ecran.querySelector('.lit'), bas = ecran.querySelector('.bas'), possibles = R.cibles(p, role), duree = attends(h ? 0 : hasard(8000, 13000));
  $('quoi').textContent = quoi;
  if (h && !present) { $('quoi').textContent = 'Personne ne se lèvera : ce rôle a quitté la partie. Compte jusqu’à dix, puis continue.'; await suite('Continuer'); }
  else {
    let choix = null, soin = false, fini; const action = new Promise(ok => { fini = ok; });
    const eux = role === 'herboriste' ? R.vivants(p).filter(i => !la.includes(i)) : R.vivants(p), victime = role === 'herboriste' && present && p.remede ? p.choix.loup : null;
    lit.innerHTML = rue(present ? eux : R.vivants(p), i => present && possibles.includes(i) ? 'aria-pressed="false"' : 'data-non', i => role === 'loup' && la.includes(i) ? 'meute' : ''); etats('dort'); cadrer();
    bas.innerHTML = `<div class="meche"><i></i></div>${role === 'herboriste' ? '<button class="gros clair" id="soin" hidden></button>' : ''}<button class="gros" id="fait"></button>`; const b = $('fait'), s = $('soin');
    const dire = () => {
      if (role === 'herboriste') {
        $('quoi').textContent = !present || (!p.remede && !p.poison) ? 'Tes deux fioles sont vides. Rendors-toi.' : p.poison ? 'Poison : touche une maison, ou aucune.' : 'Ton poison est déjà utilisé.';
        b.textContent = choix != null ? `Empoisonner ${nom(choix)}` : soin ? 'Refermer l’armoire' : 'Ne rien faire'; b.disabled = false;
        if (victime != null) { s.hidden = false; s.setAttribute('aria-pressed', soin); s.textContent = soin ? `${nom(victime)} est sauf` : `Les loups visent ${nom(victime)}. Soigner\u00a0?`; }
      } else { b.textContent = choix == null ? 'Choisis une maison' : { berger: 'Garder', voyante: 'Voir', loup: 'Dévorer' }[role] + ' ' + nom(choix); b.disabled = choix == null; }
    };
    if (role === 'voyante' && p.choix.voyante != null) choix = p.choix.voyante;
    dire(); if (present) lit.onclick = e => { const f = e.target.closest('.foyer[aria-pressed]'); if (!f) return; const i = +f.dataset.v; choix = choix === i && role === 'herboriste' ? null : i; monde('choisis', choix); lit.querySelectorAll('[aria-pressed]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.v === choix)); dire(); };
    if (s) s.onclick = () => { soin = !soin; dire(); };
    const valide = () => {
      if (role === 'herboriste') { p.choix.soin = soin; p.choix.poison = choix; } else p.choix[role] = choix;
      if (role === 'voyante' && choix != null) { persist(); const r = p.roles[choix]; lit.onclick = null; lit.innerHTML = `<div class="vue">${portrait(r)}<div class="nomrole"><b>${N(choix)}</b><small>${R.ROLES[r][0]}</small></div></div>`; $('quoi').textContent = 'Retiens bien, puis referme.'; b.disabled = false; b.textContent = 'Refermer'; b.onclick = fini; return; }
      fini();
    };
    b.onclick = () => { if (present) valide(); };
    if (role === 'voyante' && choix != null && present) valide();
    if (!h) {
      const max = TEMPS[role] * 1000, m = bas.querySelector('.meche i'); m.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: max, fill: 'forwards' });
      if (!present) await attends(hasard(9000, 20000)); else await Promise.race([action, attends(max).then(() => { if (role === 'herboriste') { p.choix.soin = soin; p.choix.poison = choix; } else if (role !== 'voyante') p.choix[role] = choix; })]);
      if (role === 'voyante' && p.choix.voyante != null && lit.querySelector('.vue')) await Promise.race([action, attends(8000)]);
    } else await action;
  }
  p.e++; persist(); monde('choisis', null);
  lit.innerHTML = ''; bas.innerHTML = ''; $('quoi').textContent = ''; ecran.querySelector('h1').textContent = ''; await duree;
  if (h) { $('texte').textContent = DIT[variante(voix + 'Fin')]; await suite('Suite'); } else { await dis(voix + 'Fin', null, $('quoi')); if (Math.random() < .5) V.joue(pris(['chouette', 'chouette2', 'brindille', 'souffle']), hasard(.2, 1), .8); await attends(hasard(2600, 4000)); }
}

/* ---------- le matin, et tout ce qui s'annonce ---------- */
const EST = r => 'est' + r[0].toUpperCase() + r.slice(1);
async function aube() {
  const p = P(), c = conte(); page('', 'aube'); lieu(); etats(p.reveille ? 'eveil' : 'dort'); decor(PLACE(c.id)); V.ambiance(); V.musique('aube'); V.joue('coq'); await attends(save.humain ? 300 : 2600);
  if (!p.reveille) { await dis(`${c.id}.aubes.${(p.nuit - 1) % 4}`); await dis('reveil'); decor(VIDE); $('texte').textContent = ''; hameau('dort'); await attends(save.humain ? 0 : 900); await leve(); p.reveille = true; persist(); }
  if (!p.file.length && !p.annonce) { gens(); camera('place'); await dis('indemne'); await suite('Commencer la journée'); }
  await annonces(); debattre();
}
async function verdict() { heure('soir'); await annonces(); page('', 'soir'); lieu(); decor(PLACE(conte().id)); tombe(); }
async function annonces() {
  const p = P();
  while (p.file.length) {
    const a = p.file[0]; p.annonce = true; if (a.t === 'tir') { await tirer(a.i); continue; }
    montre(`<p id="texte" aria-live="polite"></p><div class="scene"><div class="face">${maison(save.joueurs[a.i].k)}</div><div class="revers"></div></div><div class="bas"></div>`, null, 'annonce'); decor(VIDE); monde('lieu', conte().id); gens(); etats('eveil'); const connu = a.via === 'vote' || (a.via === 'nuit' && p.file.filter(x => ['nuit', 'aussi'].includes(x.via)).length < 2); if (connu && a.via === 'nuit') monde('fenetre', a.i, 'noire'); camera(connu ? 'porte' : 'toits', connu ? { maison: a.i } : undefined);
    ecran.querySelector('.scene').hidden = true; if (a.via === 'tir') { V.joue('tir'); effet('orage'); } V.musique(a.via === 'nuit' || a.via === 'aussi' ? 'aube' : 'verdict');
    await attends(a.via === 'tir' && !save.humain ? 900 : 200); const s = ecran.querySelector('.scene');
    await dis({ nuit: 'mort', aussi: 'mortAussi', chagrin: 'chagrin', tir: 'tir', vote: 'chasse' }[a.via] || 'mort', a.i); R.meurt(p); persist(); s.hidden = false; if (!connu) camera('porte', { maison: a.i }); await attends(700); s.classList.add('eteint'); monde('fenetre', a.i, 'noire'); V.joue('porte'); await attends(500); V.joue('glas'); effet('glas'); await attends(save.humain ? 500 : 2200);
    const r = p.roles[a.i], fou = r === 'fou' && a.via === 'vote';
    if (p.revele || fou) { s.querySelector('.revers').innerHTML = `${portrait(r)}<div class="nomrole"><b>${N(a.i)}</b><small>${R.ROLES[r][0]}</small></div>`; s.classList.add('tourne'); V.joue('page'); await attends(700); if (r === 'loup') { V.joue('hurle', 0, .8); effet('hurle'); if (!save.humain) await attends(1800); } if (save.humain) $('texte').textContent = DIT[variante(EST(r))]; else await dis(EST(r)); }
    else if (r !== 'braconnier' && Math.random() < .5) { if (save.humain) $('texte').textContent = DIT[variante('secret')]; else await dis('secret'); }
    if (fou) { p.file = []; await suite('Continuer'); return finir('fou'); }
    await suite('Continuer'); p.file.shift(); persist();
  }
  const g = R.issue(p); if (g) return finir(g);
}
async function tirer(qui) {
  const p = P(), l = R.visables(p); montre(`<div class="haut"><h1>${N(qui)}</h1><p id="texte"></p></div><div class="lit"></div><div class="bas"></div>`, null, 'choisir'); decor(VIDE); V.musique('verdict');
  const lit = ecran.querySelector('.lit'), bas = ecran.querySelector('.bas'); if (save.humain) $('texte').textContent = DIT[variante('braconnier')]; else await dis('braconnier');
  $('texte').textContent = 'Braconnier, touche la maison que tu vises.'; lit.innerHTML = rue(l, () => 'aria-pressed="false"'); etats('eveil'); cadrer();
  bas.innerHTML = '<button class="gros" id="fait" disabled>Choisis une maison</button><button class="lien" id="air">Tirer en l’air</button>'; let choix = null;
  lit.onclick = e => { const f = e.target.closest('.foyer'); if (!f) return; choix = +f.dataset.v; monde('choisis', choix); lit.querySelectorAll('.foyer').forEach(x => x.setAttribute('aria-pressed', x === f)); $('fait').disabled = false; $('fait').textContent = `Tirer sur ${nom(choix)}`; V.joue('touche'); };
  await new Promise(ok => { $('fait').onclick = ok; $('air').onclick = () => { choix = null; V.joue('tir'); ok(); }; }); R.tire(p, choix); persist();
}

/* ---------- le jour ---------- */
function debattre() { const p = P(); p.fin = save.duree ? save.duree * 60 : 0; aller('debat'); }
function enJeu() {
  const p = P(), n = {}; p.roles.forEach((r, i) => { if (!p.revele || R.vivant(p, i)) n[r] = (n[r] || 0) + 1; });
  return `<div class="enjeu" aria-label="${p.revele ? 'Encore en jeu' : 'Au départ'}"><small>${p.revele ? 'Encore en jeu' : 'Rôles au départ'}</small>${Object.keys(R.ROLES).filter(r => n[r]).map(r => `<span title="${R.ROLES[r][0]}">${vignette(r)}${n[r] > 1 || r === 'loup' ? `<b>${n[r]}</b>` : ''}</span>`).join('')}</div>`;
}
const tous = () => save.joueurs.map((_, i) => i), noire = i => R.vivant(P(), i) ? '' : 'noire';
async function debat() {
  const p = P(); montre(`<div class="haut"><h1>Jour ${p.nuit}</h1><p id="texte"></p></div>${enJeu()}<div class="lit">${rue(tous(), () => 'data-non', noire)}</div><div class="bas"><button class="gros" data-a="voter">Passer au vote</button><button class="lien" data-a="oubli">J’ai oublié ma carte</button></div>`, 'jour', 'choisir'); monde('lieu', conte().id); gens(); etats('eveil'); cadrer(); decor(VIDE); V.ambiance(); V.musique();
  if (!p.dit) { p.dit = true; persist(); if (save.humain) $('texte').textContent = DIT[variante('debat')]; else await dis('debat'); }
  if (!save.duree) { $('texte').textContent ||= 'Discutez, puis passez au vote.'; return; }
  while (p.fin > 0) { const t = $('texte'); t.innerHTML = `<b class="chrono">${Math.floor(p.fin / 60)}:${String(p.fin % 60).padStart(2, '0')}</b>`; await attends(1000); p.fin--; if (p.fin < 13 && p.fin % 3 === 0 && p.fin) V.joue('horloge'); if (p.fin % 10 === 0) persist(); }
  V.joue('cloche'); if (save.humain) $('texte').textContent = DIT['temps.0']; else await dis('temps');
}
function oubli() { montre(`<div class="haut"><h1>Qui a oublié ?</h1><p>Prends le téléphone, puis touche ta maison.</p></div><div class="lit">${rue(R.vivants(P()), () => 'data-a="revoir"')}</div><div class="bas"><button class="gros clair" data-a="retour">Retour</button></div>`, 'jour', 'choisir'); cadrer(); }
async function vote() {
  const p = P(); page('', 'soir'); lieu(); gens(); etats('eveil'); decor(PLACE(conte().id)); V.musique('verdict'); if (!p.pointe) { V.joue('tambour'); await attends(600); await dis('vote'); p.pointe = true; persist(); await attends(1200); }
  montre(`<div class="haut"><h1>Qui est chassé ?</h1><p>Touche la maison que le plus de doigts désignent.</p></div><div class="lit">${rue(R.vivants(p), () => 'data-a="vise" aria-pressed="false"')}</div><div class="bas"><button class="gros" data-a="chasser" disabled>Choisis une maison</button><button class="lien" data-a="egalite">Égalité, on ne chasse personne</button></div>`, 'soir', 'choisir'); cadrer(); decor(VIDE);
}
let vise = null; const soir = () => { const p = P(); delete p.dit; delete p.pointe; delete p.fin; };

/* ---------- la fin ---------- */
function finir(camp) { const p = P(); p.camp = camp; p.phase = 'fin'; p.file = []; save.parties++; for (const i of R.gagnants(p)) save.joueurs[i].v++; persist(); fin(true); return new Promise(() => { }); }
async function fin(neuf) {
  const p = P(), c = conte(), g = R.gagnants(p), h = p.camp === 'loups' ? 'nuit' : p.camp === 'village' ? 'jour' : 'aube', titre = { village: 'Le village gagne', loups: 'Les loups gagnent', amoureux: 'L’amour gagne', fou: 'Le fou gagne', personne: 'Personne ne gagne' }[p.camp];
  if (neuf === true) {
    page(titre, h, '<button class="lien" data-a="bilan">Voir les cartes</button>'); monde('lieu', c.id); etats('eveil'); gens(p.camp !== 'loups'); monde('meute', p.camp === 'loups'); camera(p.camp === 'loups' ? 'lune' : 'place'); decor(PLACE(c.id)); V.ambiance(...(p.camp === 'loups' ? ['vent'] : [])); V.musique(p.camp === 'loups' ? 'nuit' : p.camp === 'personne' ? 'aube' : 'conte'); V.joue(p.camp === 'loups' ? 'hurle' : 'gagne'); if (p.camp === 'loups') effet('hurle'); await attends(save.humain ? 300 : 2600);
    await dis({ village: 'finVillage', loups: 'finLoups', amoureux: 'finAmoureux', fou: 'finFou', personne: 'finPersonne' }[p.camp]); if (c[p.camp]) { await attends(400); await dis(`${c.id}.${p.camp}.0`); } await attends(1500);
  }
  montre(`<div class="haut"><h1>${titre}</h1></div><div class="defile"><ul class="liste bilan">${[...g, ...tous().filter(i => !g.includes(i))].map(i => `<li class="${g.includes(i) ? 'gagne' : ''}">${vignette(p.roles[i])}<div><b>${N(i)}</b><small>${R.ROLES[p.roles[i]][0]}${p.coeurs?.includes(i) ? ', cœur pris' : ''}</small></div><strong data-total>${save.joueurs[i].v}<small>victoire${save.joueurs[i].v > 1 ? 's' : ''}</small></strong></li>`).join('')}</ul></div>
<div class="bas"><button class="gros" data-a="rejouer">Une autre histoire</button><div class="liens"><button class="lien" data-a="village">Changer le village</button>${raz.bouton()}</div></div>`, h); monde('lieu', c.id); etats('eveil'); camera('toits'); decor(VIDE); if (neuf !== true) { V.ambiance(); V.musique(); }
}
const ECRANS = { cartes, place, conte: lisConte, nuit, aube, debat, vote, verdict, fin };

/* ---------- boutons ---------- */
const ACTES = {
  reprendre: async () => { accueilli = false; veille(); if (!save.humain) { await V.reveille(); if (!await V.charge()) return aller(P().phase === 'cartes' ? 'cartes' : 'place'); } const p = P(); if (p.phase === 'nuit' || p.phase === 'conte') return pret(); ECRANS[p.phase](); },
  village: () => { save.partie = null; persist(); village(); },
  look: v => { const j = save.joueurs[v], l = libres(); if (l.length) { j.k = l.find(k => k > j.k) ?? l[0]; persist(); village(true); } },
  ecoute: v => { V.musique(); fiche(nom(v), { change: () => village(true) }); },
  ote: v => { save.joueurs.splice(v, 1); regler(); village(true); },
  ajoute: () => { save.joueurs.push({ nom: '', k: libres()[0] ?? 0, v: 0 }); regler(); village(true); const e = ecran.querySelector('.liste li:last-child input'); e.focus(); e.scrollIntoView({ block: 'center' }); },
  moins: () => { save.auto = false; save.loups--; regler(); village(true); }, plus: () => { save.auto = false; save.loups++; regler(); village(true); },
  duree: v => { save.duree = +v; persist(); village(true); },
  distribuer: () => { const vus = new Set(); for (let i = 0; i < save.joueurs.length; i++) { const k = nom(i).toLowerCase(); if (vus.has(k)) { const a = $('alerte'); a.textContent = `Deux joueurs s’appellent ${nom(i)}. Change un des deux noms.`; a.hidden = false; ecran.querySelector(`[data-nom="${i}"]`).focus(); return; } vus.add(k); } nouvelle(); },
  essai: async (v, b) => { b.disabled = true; await V.reveille(); const ok = await V.charge(); if (ok) await V.dit('essai.0').catch(() => { }); b.disabled = false; if (!ok) commencer(); },
  commencer, nous: () => { save.humain = true; persist(); place(); }, passer: tombe, bilan: () => fin(),
  voter: () => { delete P().pointe; aller('vote'); }, oubli, retour: debat, revoir: v => voir(+v, 'Que personne d’autre ne regarde.', 'C’est bon', debat),
  vise: (v, b) => { ecran.querySelectorAll('.foyer').forEach(x => x.setAttribute('aria-pressed', x === b)); vise = +v; monde('choisis', vise); const t = ecran.querySelector('[data-a=chasser]'); t.disabled = false; t.textContent = `Chasser ${nom(vise)}`; },
  chasser: () => { if (vise == null) return; const i = vise; vise = null; soir(); P().file = [{ t: 'mort', i, via: 'vote' }]; aller('verdict'); },
  egalite: async () => { soir(); P().file = []; P().phase = 'verdict'; persist(); page('', 'soir'); lieu(); decor(PLACE(conte().id)); await dis('egalite'); await attends(500); tombe(); },
  decor: async (v, b) => { save.trois = !!v; persist(); ecran.querySelectorAll('[data-a=decor]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('trois').checked = save.trois; if (v) await prepare3(); bascule(); },
  rejouer: nouvelle, yeux: () => ECRANS[P().phase](),
};
/** Après un rechargement en pleine nuit : on laisse le temps de fermer les yeux. */
function pret() { montre('<div class="haut"><h1>L’histoire attend</h1><p>Reposez le téléphone au milieu. Le narrateur reprend où il s’était arrêté.</p></div><div class="bas"><button class="gros" data-a="yeux">Reprendre</button></div>', 'soir'); lieu('toits'); etats('eveil'); decor(VIDE); }
ecran.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; V.reveille(); V.joue('touche'); ACTES[b.dataset.a](b.dataset.v, b); });
ecran.addEventListener('input', e => { const i = e.target.dataset.nom; if (i != null) { save.joueurs[i].nom = e.target.value; persist(); $('alerte').hidden = true; const b = e.target.nextElementSibling; b.hidden = !e.target.value.trim(); b.classList.toggle('moi', !!prise(e.target.value)); } });
ecran.addEventListener('change', e => { const k = e.target.dataset.r; if (!k) return; if (k.startsWith('s.')) { const r = k.slice(2); save.auto = false; save.speciaux = R.SPECIAUX.filter(x => x === r ? e.target.checked : save.speciaux.includes(x)); regler(); village(true); } else { save[k] = e.target.checked; persist(); } });
ecran.addEventListener('keydown', e => { const i = e.target.dataset?.nom; if (i != null && e.key === 'Enter') { e.preventDefault(); const s = ecran.querySelector(`[data-nom="${+i + 1}"]`); s ? s.focus() : e.target.blur(); } });
glisser(ecran, (de, vers) => { if (de === vers) return; save.joueurs = deplace(save.joueurs, de, vers); persist(); V.joue('touche'); village(true); });
const dlg = $('reglages'); $('roles').innerHTML = Object.entries(R.ROLES).map(([r, [t, d]]) => `<li>${vignette(r)}<div><b>${t}</b><small>${d}</small></div></li>`).join('') + `<li>${COEUR}<div><b>Les amoureux</b><small>Si l’un part, l’autre aussi. Un loup et une autre âme amoureux gagnent à deux, s’ils restent les derniers.</small></div></li>`;
$('ouvrir').onclick = () => { $('arreter').hidden = !P() || P().phase === 'fin' || accueilli; $('son').checked = save.son; raz.peindre(); dlg.showModal(); dormir(); dlg.scrollTop = 0; if (raconte()) { enPause = true; V.endors(); } };
dlg.addEventListener('close', () => { dormir(); if (enPause && $('pause').hidden && !document.hidden) $('reprendre').onclick(); });
$('fermer').onclick = () => dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
$('son').onchange = e => { save.son = e.target.checked; V.bruits(save.son); persist(); };
$('trois').checked = save.trois; $('trois').onchange = async e => { save.trois = e.target.checked; persist(); if (save.trois) await prepare3(); $('trois').disabled = refus3; $('trois').checked = save.trois && !refus3; bascule(); if (accueilli) accueil(); };
$('arreter').onclick = () => { save.partie = null; persist(); dlg.close(); accueil(); };
document.addEventListener('visibilitychange', () => { setTimeout(dormir); if (document.hidden) { if (raconte()) suspend(); else V.endors(); } else { veille(); if (!enPause) V.reveille(); } });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
V.bruits(save.son); accueil();
// Le rideau attend le village, mais pas plus de six secondes : il arrivera sinon tout seul
addEventListener('resize', () => cadrer());
if (save.trois) await Promise.race([prepare3(), new Promise(ok => setTimeout(ok, 6000))]); $('load')?.remove();
