import * as R from './regles.js';
import { CONFIDENCES, MANIERES, PHRASES, prenom, repliques } from './textes.js';
import { save, persist } from './save.js';
import { boite, cierges, COULEURS, invite, manoir, objet, rampante, silhouette, TAILLE } from './dessins.js';
import { hote } from './hote.js';
import * as V from './son.js';
import { scores } from '../../js/scores.js';

const $ = id => document.getElementById(id), ecran = $('ecran'), corps = document.body, TEXTES = repliques(), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const colle = s => String(s).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), html = s => colle(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => save.joueurs[i].nom.trim() || `Invité ${i + 1}`, N = i => html(nom(i)), P = () => save.partie, tete = (i, dos) => invite(save.joueurs[i].k, dos), hasard = (a, b) => a + Math.random() * (b - a);
const raz = scores({ joueurs: () => save.joueurs, cle: 'v', nom: 'victoires', zero: '0', persist, son: () => { V.reveille(); V.joue('touche'); } });
const SIEN = { chapeau: 'son chapeau', manteau: 'son manteau', parapluie: 'son parapluie', valise: 'sa valise', chaussures: 'ses chaussures', gants: 'ses gants' };

/* ---------- lui : toujours là, derrière l'écran ou devant ---------- */
const scene = $('scene'); let H = null, ou = '', hurle = 0;   // ou : 'fond' à l'accueil, 'devant' pendant ses visites, '' quand on ne le voit pas
hote(scene, calme).then(h => { H = h; h.taille(); const o = ou; ou = null; loge(o); if (o === 'fond') h.approche(.84); });
function loge(o) { if (ou === o) return; ou = o; corps.classList.toggle('fond', o === 'fond'); corps.classList.toggle('devant', o === 'devant'); if (!H) return; H.cadre(o === 'fond' ? .2 : .62); if (o) { H.taille(); H.marche(); } else H.arrete(); }
const peur = () => save.sursauts && !calme;
/** Il se jette sur nous. */
function jaillit(son = 'cri') { hurle = performance.now() + 750; H?.surgit(2); V.joue(son); navigator.vibrate?.([60, 30, 220]); }

/* ---------- le temps : il s'arrête avec le jeu ---------- */
let vue = 0, enPause = false, attentes = [], avant = performance.now(), chez = false, muet = 0;   // vue change à chaque écran : ce que l'ancien attendait est abandonné. chez : la partie est à l'écran.
const attends = ms => new Promise(ok => { attentes.push({ reste: ms, ok, v: vue }); });
const jamais = new Promise(() => { });
setInterval(() => {
  const t = performance.now(), dt = Math.min(400, t - avant); avant = t; if (enPause || $('reglages').open) return;
  for (const a of attentes) a.reste -= dt; const prets = attentes.filter(a => a.reste <= 0); attentes = attentes.filter(a => a.reste > 0); for (const a of prets) if (a.v === vue) a.ok();
  if (chez && ac && !V.enMarche()) { if (++muet > 14) suspend(); } else muet = 0;
  if (chez && P()?.phase === 'jeu') coule(dt / 1000);
}, 100);
let ac = false; const reveille = () => { ac = true; return V.reveille(); };
function suspend() { if (enPause || !chez) return; enPause = true; persist(); V.endors(); $('pause').hidden = false; }
$('reprendre').onclick = async () => { await reveille(); muet = 0; enPause = false; $('pause').hidden = true; veille(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
let verrou; async function veille() { try { if (!verrou || verrou.released) verrou = await navigator.wakeLock?.request('screen'); } catch { /* refusé : l'écran s'éteindra */ } }

let occupe = false, seconde = 0, inactif = 0, frisson = 14, allumees = 7;   // occupe : un pion bouge ou Monsieur Malemort parle, il attend son tour pour surgir
const JALONS = [[600, 'dix'], [300, 'cinq'], [60, 'une']];
function coule(s) {
  const p = P(); p.reste -= s; if (p.noir > 0 && (p.noir -= s) <= 0) peindre(); if (p.ferme != null && (p.fermeture -= s) <= 0) { p.ferme = null; peindre(); }
  const e = Math.ceil(p.reste); if (e !== seconde) { seconde = e; horloge(); if (e % 5 === 0) persist(); if (e <= 10 && e >= 0) V.joue('tic', { force: 1 + (10 - e) * .12, ton: (e % 2) * 3 }); }
  if (occupe) return;
  if (p.reste <= 0) return perdu();
  p.prochain -= s; inactif += s; if (p.prochain > 4 && (frisson -= s) <= 0) { frisson = hasard(10, 24) * (1.1 - .6 * (1 - p.reste / (p.minutes * 60))); frissonne(); }
  for (const [quand, cle] of JALONS) if (p.reste <= quand && !p.jalons.includes(cle) && p.minutes * 60 > quand + 60) { p.jalons.push(cle); return annonce(cle); }
  if (p.prochain <= 0 && p.reste > 12) visite();
  else if (inactif > 28) { inactif = 0; souffle('attend'); }
}
const heure = p => { const a = 1 - p.reste / (p.minutes * 60); return a < .34 ? 0 : a < .67 ? 1 : a < .9 ? 2 : 3; };
function horloge() {
  const p = P(), r = Math.max(0, Math.ceil(p.reste)), h = $('heure'); if (!h) return; h.textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; h.classList.toggle('vite', r <= 60);
  const n = Math.ceil(r / (p.minutes * 60) * 7); if (n !== allumees) { if (n < allumees) V.joue('eteint'); allumees = n; } document.querySelectorAll('.cierge').forEach(e => e.classList.toggle('mort', [1, 6, 0, 5, 4, 2, 3].indexOf(+e.dataset.c) < 7 - n)); H?.heure(1 - r / (p.minutes * 60)); const k = String(heure(p)); if (corps.dataset.heure !== k) corps.dataset.heure = k; V.musique(k === '0' ? 'menuet' : k === '3' || r <= 60 ? 'panique' : 'couloir');
}

/* ---------- écrans ---------- */
function montre(contenu, classe = '') { vue++; attentes = []; V.tais(); V.silence(false); $('visite').hidden = true; corps.classList.remove('visitee', 'sombre'); hurle = 0; loge(classe.split(' ')[0] === 'accueil' ? 'fond' : ''); H?.lumiere(1); H?.approche(ou ? .84 : 1); H?.regarde(0, 0); occupe = false; chez = false; ecran.className = classe; ecran.innerHTML = contenu; ajuste(ecran.querySelector('h1')); }
function ajuste(e) { if (!e) return; e.style.fontSize = ''; let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 14) e.style.fontSize = (t -= 1) + 'px'; }
function accueil() {
  corps.dataset.heure = '0'; H?.heure(0); V.musique(); const suite = P()?.phase === 'jeu';
  montre(`<h1 id="titre">Mauvais <span>Quart d’Heure</span></h1><div class="bas"><p id="pitch">Il a pris vos affaires. Retrouvez-les et sortez avant qu’il éteigne la dernière bougie.</p>${suite ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="invites">Nouvelle partie</button>' : '<button class="gros" data-a="invites">Jouer</button>'}<small>De 2 à 8, autour d’un seul téléphone. Pas pour les petits.</small></div>`, 'accueil');
}
function invites(garde) {
  if (!garde) { corps.dataset.heure = '0'; V.musique(); V.charge(); } const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.joueurs.length;
  montre(`<h1>Les invités</h1><div class="defile"><ul class="liste">${save.joueurs.map((j, i) => `<li><button class="tenue" data-a="tenue" data-v="${i}" aria-label="Changer la tenue de ${N(i)}">${tete(i)}</button><input data-nom="${i}" maxlength="12" value="${html(j.nom)}" placeholder="Invité ${i + 1}" aria-label="Prénom de l’invité ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next">${j.v ? `<b data-total>${j.v}</b>` : ''}${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('')}</ul>
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter quelqu’un</button>' : '<p class="note">À plus de huit, jouez par équipes de deux.</p>'}${raz.bouton(true)}
<p class="note">Mettez vos vrais prénoms. Il les prononcera.</p>
<div class="duo">${[[15, 'Un quart d’heure', '15 minutes'], [25, 'Toute une nuit', '25 minutes']].map(([v, t, s]) => `<button data-a="minutes" data-v="${v}" aria-pressed="${save.minutes === v}"><b>${t}</b><small>${s}</small></button>`).join('')}</div></div>
<div class="bas"><p id="alerte" role="alert" hidden></p><button class="gros" data-a="table">Éteindre la lumière</button></div>`, 'invites');
  if (garde) ecran.querySelector('.defile').scrollTop = y;
}
function table() {
  montre(`<h1>Éteignez tout</h1><div class="bas"><div class="consignes"><p>Posez le téléphone au milieu de la table, dans le noir. Montez le son.</p><p>Retrouvez chacun vos ${R.combien(save.joueurs.length, save.minutes)} affaires. Et quand il parle, <b>obéissez</b>.</p></div><p id="alerte" role="alert" hidden></p><button class="gros" data-a="sonner">Sonner à la porte</button></div>`, 'accueil');
}
async function sonner(b) {
  await reveille(); V.joue('clochette'); b.disabled = true; const v = vue, ok = await V.charge(); if (v !== vue) return;
  if (!ok) { b.disabled = false; const a = $('alerte'); a.hidden = false; a.textContent = 'Sa voix n’a pas pu se charger. Vérifie le réseau, puis sonne encore.'; return; }
  save.partie = R.creer(save.joueurs.length, save.minutes); persist(); veille(); jeu(); occupe = true;
  frisson = 14; allumees = 7; await parait(false); await dis(P().minutes === 15 ? variante('bienvenue') : 'bienvenueLong.0'); await attends(500);
  const c = R.intervient(P(), 'confidence'); await dis(c.cle); await attends(900); await repart(); P().reste = P().minutes * 60; P().prochain = R.delai(P()); tour();
}

/* ---------- le plateau ---------- */
const [LARGE, HAUT] = TAILLE, pct = (v, t) => `${(v / t * 100).toFixed(2)}%`;
function jeu() {
  const p = P();
  montre(`<div class="haut">${cierges}<b id="heure" role="timer"></b></div>
<div class="maison">${manoir()}<div id="calque">${R.PIECES.map(([t], i) => { const b = boite(i); return `<button class="zone" data-p="${i}" aria-label="${t}" style="left:${pct(b.x, LARGE)};top:${pct(b.y, HAUT)};width:${pct(b.w, LARGE)};height:${pct(b.h, HAUT)}" disabled></button>`; }).join('')}<div id="trouvailles"></div><span id="chien">${rampante}</span><span id="ombre" hidden>${silhouette}</span>${[...Array(p.n).keys()].map(i => `<span class="pion" data-i="${i}"><i></i></span>`).join('')}</div><div id="de" hidden></div></div><div class="pied"></div>`, 'jeu');
  chez = true; seconde = -1; inactif = 0; pions(true); peindre(); horloge();
}
/** Pose les pions : chacun a sa place dans sa pièce, serrés s'ils sont nombreux. */
function pions(vite) {
  const p = P(), par = {}; p.pions.forEach((r, i) => (par[r] ||= []).push(i)); const c = $('calque'); if (!c) return; c.classList.toggle('vite', !!vite);
  for (const [r, l] of Object.entries(par)) { const b = boite(+r), large = +r === p.barnabe ? 72 : 104, pas = Math.min(26, large / l.length); l.forEach((i, k) => place(c.querySelector(`.pion[data-i="${i}"]`), b.x + (+r === p.barnabe ? 8 : 60 - pas * l.length / 2) + pas * (k + .5) + (+r === p.barnabe ? 40 : 0), b.y + 97, 27)); }
  const b = boite(p.barnabe); place($('chien'), b.x + 28, b.y + 99, 52);
  c.querySelectorAll('.pion').forEach(e => { const i = +e.dataset.i, d = p.coin[i], cle = `${save.joueurs[i].k}${d}`; if (e.dataset.cle !== cle) { e.dataset.cle = cle; e.firstChild.innerHTML = tete(i, d); } e.classList.toggle('coin', d); e.classList.toggle('actif', i === p.tour && !d); });
  if (vite) { void c.offsetWidth; c.classList.remove('vite'); }
}
const place = (e, x, y, w) => { e.style.left = pct(x, LARGE); e.style.top = pct(y, HAUT); e.style.width = pct(w, LARGE); };
let ouvertes = {};
/** Lumière des pièces : celles où l'on peut aller, la pièce fermée, et le noir. */
function peindre() {
  const p = P(), m = $('manoir'); if (!m || !p) return; const noir = p.noir > 0; m.classList.toggle('noir', noir); m.classList.toggle('choix', Object.keys(ouvertes).length > 0); $('calque').classList.toggle('noir', noir);
  m.querySelectorAll('.piece').forEach(e => { const i = +e.dataset.p; e.classList.toggle('ouverte', i in ouvertes); e.classList.toggle('fermee', i === p.ferme); e.classList.toggle('habitee', p.pions.includes(i)); });
  document.querySelectorAll('.zone').forEach(z => { const o = z.dataset.p in ouvertes; z.disabled = !o; z.classList.toggle('la', o); });
}
const affaires = i => R.siens(P(), i).map(o => `<span class="${o.p === -1 ? 'eu' : ''}">${objet(R.AFFAIRES[o.a], save.joueurs[i].k)}</span>`).join('');
function pied(texte, bas) {
  texte = colle(texte);
  const i = P().tour, k = save.joueurs[i].k; ecran.querySelector('.pied').innerHTML = `<div class="qui" style="--c:${COULEURS[k][0]};--o:${COULEURS[k][1]}">${tete(i)}<div><b>${N(i)}</b><p>${texte}</p></div><div class="poche">${affaires(i)}</div></div><div class="actions">${bas}${P().manieres.length ? '<button class="gros clair cafte" data-a="denoncer">Dénoncer</button>' : ''}</div>`;
}
function tour() {
  const p = P(); if (p.phase !== 'jeu') return; occupe = false; inactif = 0; ouvertes = {}; persist(); pions(); peindre(); $('trouvailles').innerHTML = '';
  if (p.pas) return choisir();
  const m = R.manque(p, p.tour).length; pied(m ? `Encore ${m} à retrouver` : 'Tu as tout. File à l’entrée !', '<button class="gros" data-a="lancer">Lancer le dé</button>');
}
const POINTS = { 1: [[20, 20]], 2: [[12, 12], [28, 28]], 3: [[10, 10], [20, 20], [30, 30]] };
const face = d => `<svg viewBox="0 0 40 40">${d ? POINTS[d].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500"/>`).join('') : '<path d="M20 6a3 3 0 0 1 3 3c5 2 7 7 7 13l3 5H7l3-5c0-6 2-11 7-13a3 3 0 0 1 3-3ZM16 29h8a4 4 0 0 1-8 0Z"/>'}</svg>`;
async function lancer() {
  if (occupe) return; const p = P(), v = vue; occupe = true; const d = R.pris(R.DE), z = $('de'); ecran.querySelectorAll('.actions button').forEach(b => { b.disabled = true; }); V.joue('de'); z.hidden = false; z.className = 'roule';
  for (let i = 0; i < 6; i++) { z.innerHTML = face(R.pris(R.DE)); await attends(90); } z.innerHTML = face(d); z.className = d ? 'pose' : 'pose cloche'; await attends(d ? 520 : 200);
  if (v !== vue) return; if (!d) { V.joue('clochette'); await attends(900); z.hidden = true; R.suivant(p); return visite(true); }
  z.hidden = true; p.pas = d; persist(); choisir();
}
function choisir() {
  const p = P(); occupe = false; ouvertes = R.portee(p, p.tour, p.pas); peindre(); pions();
  pied(`${p.pas} pas au plus. À toi !`, `<span class="rappel">${face(p.pas)}</span>`);
}
async function aller(r) {
  const p = P(), i = p.tour, chemin = ouvertes[r]; if (occupe || !chemin) return; occupe = true; ouvertes = {}; peindre(); const e = document.querySelector(`.pion[data-i="${i}"]`);
  for (const [k, c] of chemin.entries()) { V.joue('pas', { ton: k * 2 }); const b = boite(c); place(e, b.x + 60, b.y + 97, 27); e.classList.remove('saut'); void e.offsetWidth; e.classList.add('saut'); await attends(300); }
  delete p.pas; const f = R.fouille(p, i, r); persist(); pions(); peindre(); V.joue('porte'); await attends(250); await arrive(i, r, f);
}
/** La fouille : tout le monde voit ce qu'il y a. Ce qui est au joueur part dans sa poche. */
async function arrive(i, r, f) {
  const p = P(), ici = R.PIECES[r][1]; if (r === R.ENTREE && R.pret(p, i)) return porte(i);
  const b = boite(r), l = [...f.pris.map(o => [o, true]), ...f.reste.map(o => [o, false])], larg = Math.min(34, 112 / Math.max(1, l.length)), t = $('trouvailles');
  t.innerHTML = l.map(([o, moi], k) => `<span class="${moi ? 'moi' : ''}" style="left:${pct(b.x + 60 + (k - (l.length - 1) / 2) * larg, LARGE)};top:${pct(b.y + 34, HAUT)};--i:${k}">${objet(R.AFFAIRES[o.a], save.joueurs[o.q].k)}</span>`).join('');
  const vol = r === p.barnabe ? R.mord(p, i) : null; persist();
  if (f.pris.length) { V.joue('trouve'); if (Math.random() < .5) souffle('trouve'); } else if (l.length) V.joue('touche');
  const gens = [...new Set(f.reste.map(o => o.q))].map(N), a = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l.at(-1) : l[0], reste = R.manque(p, i).length;
  const dit = vol ? `La Rampante te reprend ${SIEN[R.AFFAIRES[vol.a]].replace(/^s/, 't')} !` : f.pris.length ? reste ? `Trouvé ! Encore ${reste}.` : 'Tu as tout ! File à l’entrée.' : gens.length ? `Rien à toi ici. Retenez : ${a(gens)}.` : r === R.ENTREE ? `La porte attend. Il te manque ${reste} affaire${reste > 1 ? 's' : ''}.` : 'Rien du tout.';
  if (vol) { V.joue('grogne'); $('chien').classList.add('mord'); }
  pied(dit, `<button class="gros minute" data-a="suivant"><i></i>Au suivant</button>${f.reste.length && p.coup[i] ? '<button class="gros clair" data-a="coup">Cacher ailleurs</button>' : ''}`);
  ecran.querySelector('.cafte')?.remove(); occupe = false; inactif = 0;   // il peut surgir pendant qu'on regarde
  const v = vue; fouille = { r, i }; const duree = l.length ? 5500 : 2600; ecran.querySelector('.minute i').style.animationDuration = duree + 'ms'; const moi = fouille; await attends(duree); if (v === vue && fouille === moi) { while (occupe) await attends(200); if (fouille === moi) passe(); }
}
let fouille = null;
function passe() { if (!fouille || occupe) return; fouille = null; $('chien')?.classList.remove('mord'); R.suivant(P()); tour(); }
async function coup() { if (!fouille || occupe) return; const { r, i } = fouille; fouille = null; occupe = true; R.coupBas(P(), i, r); persist(); V.joue('part'); $('trouvailles').classList.add('envole'); pied('Voilà. Personne ne saura où.', ''); await attends(1100); $('trouvailles').classList.remove('envole'); R.suivant(P()); tour(); }

/* ---------- Monsieur Malemort ---------- */
const dernier = {}; function variante(k) { const n = PHRASES[k].length; let i = Math.floor(Math.random() * n); if (n > 1 && i === dernier[k]) i = (i + 1) % n; dernier[k] = i; return `${k}.${i}`; }
const texte = $('texte'), nomme = $('nomme'), suite = $('suite');
// Sa bouche suit sa voix, ou s'ouvre en grand quand il crie
(function parle() { if (ou) H?.bouche(enPause ? 0 : performance.now() < hurle ? 1 : V.niveau() * .8); requestAnimationFrame(parle); })();
/** Une phrase glissée de quelque part, sans interrompre ni se montrer. */
function souffle(k) { const c = variante(k); if (V.sait(c)) V.dit(c).catch(() => { }); }
const regarde = (x, y) => H?.regarde(x, y);
async function parait(fort = true) {
  occupe = true; V.tais(); nomme.textContent = ''; texte.textContent = ''; suite.innerHTML = ''; const s = $('visite'), v = vue, h = heure(P()), net = fort && peur(), genre = net ? R.pris(h ? ['saut', 'loin', 'noir', 'saut'] : ['loin', 'noir', 'saut']) : 'doux';
  // D'abord, plus rien. C'est le silence qui prévient.
  if (fort) { V.silence(true); corps.classList.add('sombre'); V.joue('coeur'); if (Math.random() < .6) V.joue(R.pris(['lourds', 'ongles', 'grince', 'haleine']), { cote: R.pris([-.8, .8]) }); await attends(hasard(900, 1500 + h * 500)); }
  H?.lumiere(0, true); H?.approche(1); regarde(0, 0); loge('devant'); s.hidden = false; corps.classList.add('visitee');
  if (genre === 'saut') { jaillit(Math.random() < .5 ? 'cri' : 'surgit'); await attends(1150); }
  else if (genre === 'loin') { if (H?.etat) H.etat.zoom = .26; H?.approche(.3); H?.lumiere(.8); V.joue('haleine'); await attends(hasard(1300, 2300)); jaillit('surgit'); await attends(1100); }
  else if (genre === 'noir') { V.joue('haleine', { cote: R.pris([-.9, .9]) }); await attends(hasard(1200, 2400)); H?.lumiere(1); V.joue('surgit', { force: .45, ton: -7 }); await attends(900); }
  else { V.joue('haleine', { force: .7 }); await attends(700); H?.lumiere(1); await attends(900); }
  if (v !== vue) return jamais; V.silence(false);
}
async function repart(ruse = false) {
  const s = $('visite'); nomme.textContent = ''; texte.textContent = ''; H?.lumiere(0); V.joue('eteint'); await attends(420);
  // On le croit parti
  if (ruse && peur() && heure(P()) > 0 && Math.random() < .25) { V.silence(true); await attends(hasard(900, 1900)); jaillit(); await attends(800); H?.lumiere(0, true); await attends(250); V.silence(false); }
  s.hidden = true; loge(''); corps.classList.remove('visitee', 'sombre'); inactif = 0;
}
/** Entre deux visites, la maison vit : un bruit, un prénom soufflé, une lumière qui tremble, quelqu'un dans une pièce vide, ou lui, le temps d'un clignement. */
function frissonne() {
  const p = P(), h = heure(p), v = vue, cote = R.pris([-.9, -.5, .5, .9]), vides = R.PIECES.map((_, i) => i).filter(i => !p.pions.includes(i) && i !== p.barnabe && i !== p.ferme);
  const g = R.pris(['bruit', 'bruit', 'nom', 'lumiere', 'ombre', ...(h && peur() ? ['visage', 'ombre'] : [])]), noms = p.pions.map((_, i) => prenom(nom(i))).filter(c => c && V.sait(c));
  if (g === 'nom' && noms.length) V.murmure(R.pris(noms));
  else if (g === 'lumiere') { V.joue('grince', { force: .5, cote }); ecran.classList.add('tremble'); setTimeout(() => ecran.classList.remove('tremble'), 1400); }
  else if (g === 'ombre' && vides.length) { const r = R.pris(vides), b = boite(r), o = $('ombre'), e = document.querySelector(`.piece[data-p="${r}"]`); if (!o) return; place(o, b.x + hasard(36, 84), b.y + 98, 34); o.hidden = false; e.classList.add('indice'); V.joue('lourds', { force: .35, cote: (r % 3 - 1) * .8 }); setTimeout(() => { o.hidden = true; e.classList.remove('indice'); }, 1700); }
  else if (g === 'visage' && H && !H.plat) { H.etat.zoom = 1.9; H.approche(1.9); H.lumiere(.9, true); loge('devant'); V.joue('haleine', { force: .5, cote }); setTimeout(() => { if (v === vue && !occupe) { loge(''); H.approche(1); } }, 170); }
  else V.joue(R.pris(['ongles', 'murmures', 'lourds', 'grince', 'coups', 'rampe', 'haleine']), { force: .45 + h * .15, cote });
}
/** Dit et affiche une réplique. Le texte s'éclaire phrase par phrase. Sans voix, il reste le temps d'être lu. */
async function dis(cle) {
  if (!TEXTES[cle]) cle = variante(cle); const v = vue, t = TEXTES[cle], ph = t.match(/[^.!?…]+[.!?…]+/g) || [t]; texte.innerHTML = ph.map(x => `<span>${html(x)}</span>`).join(''); const vu = i => { for (let k = 0; k <= i && k < ph.length; k++) texte.children[k]?.classList.add('dit'); };
  try { await V.dit(cle, vu); } catch { vu(99); await attends(1200 + t.length * 55); } if (v !== vue) return jamais; vu(99);
}
/** Appelle quelqu'un par son prénom, ou « Toi. » s'il n'a pas de voix : le nom est alors seulement affiché. */
async function appelle(l) {
  const v = vue; for (const [k, i] of l.entries()) { nomme.innerHTML = l.slice(0, k + 1).map(j => `<span style="--c:${COULEURS[save.joueurs[j].k][0]}">${N(j)}</span>`).join(' '); texte.textContent = ''; regarde(k % 2 ? .6 : -.6, .25); const c = prenom(nom(i)); try { await V.dit(c && V.sait(c) ? c : l.length > 1 ? '' : variante('toi')); } catch { await attends(900); } if (v !== vue) return jamais; await attends(250); }
}
const boutons = (l, classe = '') => new Promise(ok => { suite.className = classe; suite.innerHTML = l.map(([t, , c = ''], i) => `<button class="gros ${c}" data-k="${i}">${t}</button>`).join(''); suite.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; suite.onclick = null; V.joue('touche'); const r = l[b.dataset.k][1]; suite.innerHTML = ''; suite.className = ''; ok(r); }; });
/** Grille des invités : rend celui qu'on a touché, ou null pour « personne ». */
const choisis = (l, personne) => boutons([...l.map(i => [`${tete(i)}<span>${N(i)}</span>`, i, 'tete']), ...(personne ? [[personne, null, 'clair']] : [])], 'grille');
/** L'attente, pendant qu'il s'approche. Souvent, il n'attend pas la fin. */
const rebours = async s => {
  const saut = peur() && Math.random() < .7 ? R.pris([...Array(s - 4).keys()]) + 3 : -1; suite.innerHTML = `<div class="rebours"><i style="animation-duration:${s}s"></i></div>`; V.silence(true); H?.approche(1.7);
  for (let k = 0; k < s; k++) { if (k === saut) { jaillit(); H?.approche(1.7); } else if (k % 3 === 0) V.joue('coeur', { force: .5 + k / s * .5 }); regarde(hasard(-.7, .7), hasard(-.1, .4)); await attends(1000); }
  suite.innerHTML = ''; regarde(0, 0); H?.approche(1); V.silence(false);
};
async function punit(i) {
  const p = P(); suite.innerHTML = ''; nomme.innerHTML = `<span style="--c:${COULEURS[save.joueurs[i].k][0]}">${N(i)}</span>`; V.joue('coin'); suite.innerHTML = `<div class="puni">${tete(i, true)}</div>`; await dis('coin'); await attends(500); suite.innerHTML = '';
  R.auCoin(p, i); persist();
}
async function annonce(cle) { const v = vue; await parait(); await dis(cle + '.0'); await attends(500); await repart(true); if (v === vue) retour(); }
/** Après une visite, la partie reprend là où elle s'était arrêtée. Une fouille commencée est finie, et le joueur puni pendant son tour le perd, mais pas le suivant. */
function retour() { const p = P(); if (p.reste <= 0) { occupe = false; return perdu(); } if (fouille || p.coin[p.tour]) { if (!fouille) p.coin[p.tour] = 'bref'; fouille = null; delete p.pas; R.suivant(p); } tour(); }
const tous = () => [...Array(P().n).keys()];
async function visite(sonnee = false) {
  const p = P(), v = vue; occupe = true; ecran.querySelectorAll('.actions button').forEach(b => { b.disabled = true; }); await parait(); if (sonnee) { await dis('sonne'); await attends(350); }
  const avantVol = p.barnabe, a = R.intervient(p); let montrer = a.montre, chien = a.sorte === 'chien' ? a : null; persist();
  if (a.qui) await appelle(a.qui); await dis(TEXTES[a.cle] ? a.cle : variante(a.cle));
  if (a.sorte === 'noir') { H?.lumiere(0); V.joue('eteint'); await attends(1500); if (peur() && Math.random() < .6) { jaillit(); await attends(900); } } if (a.sorte === 'menage') V.joue('vaisselle'); if (a.sorte === 'porte') V.joue('coup');
  if (a.sorte === 'epreuve') {
    if (a.cle === 'e.statue') await rebours(10); const ok = await boutons([['C’est fait', true], ['Il n’est pas satisfait', false, 'clair']]);
    if (!ok) await punit(a.qui[0]); else { const cache = R.manque(p, a.qui[0]); if (cache.length && Math.random() < .5) { nomme.textContent = ''; await dis('ravie'); montrer = R.pris(cache).p; } else await dis('passe'); }
  } else if (a.sorte === 'ordre') {
    const attente = ['o.silence', 'o.regard'].includes(a.cle); if (attente) await rebours(12); texte.innerHTML = `<span class="dit">${{ 'o.silence': 'Qui a fait du bruit ?', 'o.regard': 'Qui a détourné le regard ?', 'o.bonsoir': 'Qui ne l’a pas appelé ?' }[a.cle] || 'Qui était le dernier ?'}</span>`.replace(' ?', '\u00a0?');
    const i = await choisis(tous(), attente || a.cle === 'o.bonsoir' ? 'Personne' : 'Personne n’a traîné'); if (i == null) await dis('passe'); else await punit(i);
  } else if (a.sorte === 'vite') { const i = await vitesse(); if (i != null) await punit(i); }
  else if (a.sorte === 'delation') { const i = await choisis(tous().filter(i => i !== a.qui[0])); await punit(i); }
  else if (a.vol) { suite.innerHTML = `<div class="puni">${objet(R.AFFAIRES[a.vol.a], save.joueurs[a.vol.i].k)}</div>`; V.joue('grogne'); await attends(1300); }
  else await attends(650);
  corps.classList.remove('eteint'); await repart(true); if (v !== vue) return; pions(); peindre();
  if (montrer != null) await eclaire(montrer, a.qui[0]);
  if (!chien && p.barnabe === avantVol && Math.random() < .4) chien = R.roule(p, 1); if (chien) await trotte(chien);
  p.prochain = R.delai(p); if (v === vue) retour();
}
/** Le dernier à toucher sa couleur a perdu. */
function vitesse() {
  const l = tous().filter(i => !P().coin[i]); if (l.length < 2) return Promise.resolve(null);
  return new Promise(ok => {
    let reste = R.melange(l), fini = false; suite.className = 'grille'; suite.innerHTML = reste.map(i => `<button class="gros tete main" data-i="${i}" style="--c:${COULEURS[save.joueurs[i].k][0]};--o:${COULEURS[save.joueurs[i].k][1]}">${tete(i)}<span>${N(i)}</span></button>`).join('');
    const fin = i => { if (fini) return; fini = true; suite.onpointerdown = null; suite.innerHTML = ''; suite.className = ''; ok(i); };
    suite.onpointerdown = e => { const b = e.target.closest('[data-i]'); if (!b || b.classList.contains('fait')) return; b.classList.add('fait'); V.joue('touche', { ton: (l.length - reste.length) * 2 }); reste = reste.filter(i => i !== +b.dataset.i); if (reste.length < 2) setTimeout(() => fin(reste[0]), 250); };
    attends(10000).then(() => fin(R.pris(reste)));
  });
}
/** Tout le monde voit où se cache une affaire. */
async function eclaire(r, i) { const b = boite(r), l = R.dans(P(), r).filter(o => o.q === i).slice(0, 1), t = $('trouvailles'); if (!l.length) return; const e = document.querySelector(`.piece[data-p="${r}"]`); e.classList.add('indice'); t.innerHTML = `<span class="moi reste" style="left:${pct(b.x + 60, LARGE)};top:${pct(b.y + 34, HAUT)}">${objet(R.AFFAIRES[l[0].a], save.joueurs[i].k)}</span>`; V.joue('trouve'); await attends(2600); e.classList.remove('indice'); if (!fouille) t.innerHTML = ''; }
async function trotte({ chemin, vol }) {
  if (!chemin.length) return; for (const r of chemin) { V.joue('rampe'); const b = boite(r); place($('chien'), b.x + 28, b.y + 99, 52); await attends(650); }
  pions(); if (!vol) return; const e = $('chien'); e.classList.add('mord'); V.joue('grogne'); const b = boite(P().barnabe), t = $('trouvailles'); t.innerHTML = `<span class="moi reste" style="left:${pct(b.x + 60, LARGE)};top:${pct(b.y + 34, HAUT)}">${objet(R.AFFAIRES[vol.a], save.joueurs[vol.i].k)}</span>`; pied(`La Rampante reprend ${SIEN[R.AFFAIRES[vol.a]]} à ${N(vol.i)} !`, ''); await attends(2300); e.classList.remove('mord'); t.innerHTML = '';
}
async function denoncer() {
  if (occupe || fouille) return; const v = vue; await parait(false); texte.innerHTML = '<span class="dit">Qui a désobéi\u00a0?</span>'; const i = await choisis(tous().filter(i => !P().coin[i]), 'Personne');
  if (i != null) { await dis('triche'); await punit(i); } await repart(); if (v === vue) retour();
}

/* ---------- la porte, et la fin ---------- */
async function porte(i) {
  const p = P(), v = vue; pied('Les autres, plus un mot.', ''); await parait(); await appelle([i]); await dis('seuil'); await attends(200); const q = R.question(p); await dis('q.' + q.c);
  const jauge = document.createElement('div'); jauge.className = 'rebours'; jauge.innerHTML = '<i style="animation-duration:15s"></i>';
  const r = await Promise.race([(() => { const b = boutons(q.choix.map(k => [html(CONFIDENCES[q.c].r[k][0]), k === q.juste, 'clair']), 'reponses'); suite.prepend(jauge); return b; })(), attends(15000).then(() => false)]); suite.innerHTML = ''; suite.onclick = null; suite.className = ''; if (v !== vue) return;
  if (R.entree(p, i, r)) { save.joueurs[i].v++; raz.peindre(); persist(); V.musique(); V.joue('gagne'); await dis('gagne'); await attends(600); return fin(); }
  V.joue('coin'); suite.innerHTML = `<div class="puni">${tete(i, true)}</div>`; await dis('faux'); await attends(400); await repart(); if (v === vue) retour();
}
async function perdu() {
  if (occupe) return; const p = P(), v = vue; occupe = true; p.phase = 'fin'; p.reste = 0; save.elle++; persist(); ouvertes = {}; corps.dataset.heure = '3'; V.tais(); V.silence(true); corps.classList.add('sombre'); nomme.textContent = texte.textContent = ''; suite.innerHTML = '';
  // Toutes ses bougies se rallument, et il les souffle une à une
  await attends(1200); H?.lumiere(0, true); H?.heure(0); H?.approche(1); loge('devant'); $('visite').hidden = false; H?.lumiere(1); await attends(1500);
  for (let k = 1; k <= 7; k++) { H?.heure(k / 7); V.joue('eteint', { ton: -k }); if (k > 3) V.joue('coeur'); await attends(620 - k * 30); }
  H?.lumiere(0); await attends(1900); V.joue('haleine', { cote: -.9 }); await attends(1700); V.joue('haleine', { cote: .9 }); await attends(hasard(1200, 2600)); if (v !== vue) return;
  if (peur()) { jaillit(); await attends(900); H?.lumiere(0, true); await attends(1400); } H?.heure(.86); H?.approche(1.25); H?.lumiere(1); await attends(900); await dis('perdu'); await attends(700); H?.lumiere(0); V.joue('eteint'); await attends(1300); if (v === vue) fin();
}
function fin() {
  const p = P(), g = p.gagnant; corps.classList.remove('eteint'); corps.dataset.heure = g == null ? '3' : '1'; V.musique(g == null ? 'couloir' : 'menuet');
  const restent = tous().filter(i => i !== g);
  montre(`<h1>${g == null ? 'Il vous garde' : `${N(g)} s’échappe`}</h1><div class="defile"><div class="souvenir">${g == null ? '' : `<div class="libre">${tete(g)}</div>`}<div class="etagere">${restent.map((i, k) => `<span style="--i:${k}"><i></i>${tete(i)}</span>`).join('')}</div><p>${g == null ? 'Ses nouvelles bougies' : 'Ses nouvelles bougies. Une place reste vide.'}</p></div>
<ul class="liste">${tous().sort((a, b) => (b === g) - (a === g) || R.sur(p, b).length - R.sur(p, a).length).map(i => `<li class="${i === g ? 'premier' : ''}">${tete(i)}<div><b>${N(i)}</b><div class="poche">${affaires(i)}</div></div><span><b data-total>${save.joueurs[i].v}</b> victoire${save.joueurs[i].v > 1 ? 's' : ''}</span></li>`).join('')}</ul>
${save.elle ? `<p class="note">Monsieur Malemort a gagné ${save.elle} fois.</p>` : ''}${p.manieres.length ? `<h2>Il fallait s’en souvenir</h2><ul class="regles">${p.manieres.map(m => `<li>${html(MANIERES[m])}</li>`).join('')}</ul>` : ''}${raz.bouton()}</div>
<div class="bas"><button class="gros" data-a="table">Y retourner</button><button class="lien" data-a="invites">Changer les invités</button></div>`, 'fin');
}

/* ---------- touches ---------- */
const libre = () => { for (let k = 0; k < R.MAX; k++) if (!save.joueurs.some(j => j.k === k)) return k; };
const ACTIONS = {
  invites: () => { if (P()) { save.partie = null; persist(); } invites(); }, table: () => { save.partie = null; persist(); table(); }, sonner, lancer, suivant: passe, coup, denoncer,
  reprendre: async () => { await reveille(); const ok = await V.charge(); if (!ok) return; veille(); jeu(); if (P().coin[P().tour]) R.suivant(P()); fouille = null; tour(); },
  ajoute: () => { save.joueurs.push({ nom: '', k: libre(), v: 0 }); persist(); invites(true); const l = ecran.querySelectorAll('input'); l[l.length - 1].focus(); },
  ote: b => { save.joueurs.splice(+b.dataset.v, 1); persist(); invites(true); }, minutes: b => { save.minutes = +b.dataset.v; persist(); invites(true); },
  tenue: b => { const j = save.joueurs[b.dataset.v], k = (j.k + 1) % R.MAX, autre = save.joueurs.find(x => x.k === k); if (autre) autre.k = j.k; j.k = k; persist(); invites(true); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'), z = e.target.closest('.zone'); if (z) { V.joue('touche'); aller(+z.dataset.p); } if (!b || b.disabled) return; reveille(); if (!['lancer', 'sonner'].includes(b.dataset.a)) V.joue('touche'); ACTIONS[b.dataset.a](b); });
ecran.addEventListener('input', e => { if (e.target.dataset.nom) { save.joueurs[e.target.dataset.nom].nom = e.target.value; persist(); } });
ecran.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.dataset?.nom) return; const l = [...ecran.querySelectorAll('input')], s = l[l.indexOf(e.target) + 1]; s ? s.focus() : e.target.blur(); });
const reglages = $('reglages');
$('ouvrir').onclick = () => { reveille(); $('son').checked = save.son; $('sursauts').checked = save.sursauts; $('arreter').hidden = !chez; raz.peindre(); reglages.showModal(); };
$('fermer').onclick = () => reglages.close(); $('arreter').onclick = () => { reglages.close(); save.partie = null; persist(); fouille = null; ouvertes = {}; corps.classList.remove('eteint'); accueil(); };
$('son').onchange = e => { save.son = e.target.checked; persist(); V.bruits(save.son); };
$('sursauts').onchange = e => { save.sursauts = e.target.checked; persist(); };
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
V.bruits(save.son); if (P()?.phase === 'fin') { save.partie = null; persist(); } accueil();
