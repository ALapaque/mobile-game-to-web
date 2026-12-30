// La partie : mise, traversée, encaissement, chapeaux, réglages.
import { METEOS, CHAPEAUX, MIN, MAX, SECOURS, coef, gain, passe, palier } from './regles.js';
import { save, persist, wipe, rendu } from './save.js';
import { poule as dessinPoule } from './dessins.js';
import * as scene from './scene.js';
import * as son from './audio.js';

const $ = id => document.getElementById(id), P = scene.poule, X = scene.fmtX, attends = s => new Promise(ok => actions.push({ t: s, ok }));
const fmt = n => n < 1e6 ? n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0') : (Math.floor(n / (n < 1e9 ? 1e4 : 1e7)) / 100).toLocaleString('fr-FR') + (n < 1e9 ? '\u00a0M' : '\u00a0Md');
const grains = n => `${fmt(n)} grain${n > 1 ? 's' : ''}`;
// etat : mise (au repos), occupe (animation), route (à toi de choisir)
let etat = 'mise', sale = false, n = 0, engage = 0, veutEncaisser = false, affiche = save.grains, actions = [], anim = [], force = null;

/* ---------- affichage ---------- */
const mise = () => Math.max(MIN, Math.min(save.mise, save.grains));
function dis(titre = '', sous = '') { const s = $('say'); s.firstElementChild.textContent = titre; s.lastElementChild.textContent = sous; s.classList.remove('vient'); s.classList.toggle('haut', P.h > METEOS[save.meteo].voies); s.offsetWidth; if (titre || sous) s.classList.add('vient'); }
function tableau() {
  const court = etat !== 'mise'; $('miser').hidden = court; $('courir').hidden = !court; const [a, b] = METEOS[save.meteo].risque;
  document.querySelectorAll('#meteos button').forEach((e, i) => e.setAttribute('aria-pressed', i === save.meteo));
  $('risque').textContent = `Risque par voie : ${a} chance${a > 1 ? 's' : ''} sur ${b}`;
  $('montant').textContent = fmt(mise()); $('moins').disabled = mise() <= MIN; $('plus').disabled = $('tout').disabled = mise() >= save.grains;
  if (!court) return; const { voies } = METEOS[save.meteo];
  $('info').textContent = `Voie ${n} sur ${voies}, mise de ${fmt(engage)}`;
  $('encaisser').lastElementChild.textContent = grains(gain(engage, save.meteo, n)); $('encaisser').classList.toggle('long', gain(engage, save.meteo, n) >= 1e3); $('encaisser').disabled = !n; $('avancer').lastElementChild.textContent = X(coef(save.meteo, Math.min(voies, n + 1)));
}
function bourse(dt) { if (affiche === save.grains && !bourse.neuf) return; const d = save.grains - affiche; affiche = Math.abs(d) < 1 ? save.grains : affiche + Math.sign(d) * Math.min(Math.abs(d), Math.max(1, Math.abs(d) * dt * 7)); $('grains').textContent = fmt(Math.round(affiche)); bourse.neuf = false; }
bourse.neuf = true;

/* ---------- animations : tween(durée, fonction de 0 à 1) ---------- */
const tween = (d, f) => new Promise(ok => anim.push({ t: 0, d, f, ok }));
async function saute(vers) {
  const h0 = P.h; son.play('saut'); if (Math.random() < .3) son.play('caquete2', { vol: .5 });
  await tween(.07, p => { P.ecrase = p; }); P.pose = 'saut';
  await tween(.33, p => { P.h = h0 + (vers - h0) * p; P.z = 330 * p * (1 - p); P.ecrase = -.5 * Math.sin(p * Math.PI); }); P.z = 0; P.h = vers;
}
const atterrit = () => tween(.24, p => { P.ecrase = Math.sin(p * Math.PI) * (1 - p) * 1.3; }).then(() => { P.ecrase = 0; });

/* ---------- la traversée ---------- */
async function traverser() {
  if (etat !== 'mise' || save.grains < MIN) return; etat = 'occupe';
  engage = mise(); save.grains -= engage; n = 0; veutEncaisser = false; save.course = { mise: engage, meteo: save.meteo, n: 0 }; persist(); dis(); tableau();
  if (sale) { sale = false; await scene.essuie(() => scene.plante(save.meteo)); } avancer(true);
}
async function avancer(depart) {
  if (!depart && etat !== 'route') return; etat = 'occupe'; const vers = n + 1, { voies } = METEOS[save.meteo], ok = force ?? passe(save.meteo);
  // Le sort est écrit tout de suite : fermer le jeu en plein saut n'y change rien
  if (ok) save.course.n = vers; else save.course = null; persist();
  if (scene.libre(vers) === false) { let t = 0; while (!scene.libre(vers) && t++ < 40) await attends(.03); }
  const dir = ok ? 0 : scene.fonce(vers, .56);
  await saute(vers);
  if (!ok) return arrosee(dir);
  n = vers; P.pose = 'debout'; scene.passee(n); scene.eclabousse(.3); son.play('pose'); son.play('barriere', { after: .08 }); son.note(Math.min(14, Math.round(n * 14 / voies)), .05); if (Math.random() < .35) son.play('klaxon2', { after: .25, vol: .7 });
  await atterrit(); setTimeout(() => scene.leve(Math.min(scene.nbDecor() - 1, 2 + n)), 0);
  if (n === voies) return arrive();
  etat = 'route'; tableau(); if (veutEncaisser) encaisser();
}
async function arrosee(dir) {
  P.pose = 'debout'; await attends(.1); scene.eclabousse(1.5, 14); son.play('arrose'); son.play('caquete', { after: .05 }); P.pose = 'trempe';
  const h0 = P.h; await tween(.85, p => { P.x = dir * 62 * p; P.h = h0 - .3 * p; P.z = 900 * p * (1 - p); P.rot = dir * p * Math.PI * 4; }); Object.assign(P, { z: 0, rot: 0 });
  scene.eclabousse(.6); son.play('pose', { rate: .8 }); atterrit(); let mot = `La mise est perdue : ${grains(engage)}.`;
  if (save.grains < MIN) { save.grains += SECOURS; mot = `Mamie te remet ${SECOURS} grains pour repartir.`; }
  fini('Poule mouillée !', mot);
}
async function encaisser() {
  if (etat === 'occupe') { veutEncaisser = true; return; } if (etat !== 'route' || !n) return; etat = 'occupe';
  await empoche('Au sec !', 26);
}
async function arrive() {
  // Compté dès maintenant : la dernière voie est passée
  const g = credite(); await attends(.12); await saute(n + 1); P.pose = 'fete'; atterrit(); scene.leve(scene.nbDecor()); tween(.4, p => { P.parapluie = p; }); son.play('parapluie'); son.play('gagne'); son.play('content', { after: .2 }); for (let i = 0; i < 3; i++) setTimeout(() => scene.moisson(34), i * 260); fini('Elle est passée !', `+${grains(g)}`);
}
function credite() { const g = gain(engage, save.meteo, n); save.grains = Math.min(MAX, save.grains + g); save.course = null; save.record = Math.max(save.record, coef(save.meteo, n)); persist(); return g; }
async function empoche(titre, pluie) { const g = credite(); P.pose = 'fete'; son.play('parapluie'); son.play('grains', { after: .1 }); son.play('content', { after: .15 }); for (let i = 0; i < 3; i++) son.note(4 + i * 2, .1 + i * .1); scene.moisson(pluie); await tween(.4, p => { P.parapluie = p; }); fini(titre, `+${grains(g)}`); }
function fini(titre, sous) { dis(titre, sous); etat = 'mise'; sale = true; persist(); tableau(); if (sous[0] === '+') { const b = $('bourse'); b.classList.remove('plus'); b.offsetWidth; b.classList.add('plus'); } $('go').focus({ preventScroll: true }); }

/* ---------- commandes ---------- */
const ICONES = [1, 2, 3, 0].map((k, i) => `<svg viewBox="0 0 30 26" aria-hidden="true"><path d="M8 16C2 16 2 8 8 8 9 2 19 1 21 7 28 7 28 16 22 16Z" fill="currentColor"/>${i === 3 ? '<path d="M16 12L9 21H14L12 26 21 17H16L19 12Z" fill="#ff9a1f"/>' : Array.from({ length: k }, (_, j) => `<path d="M${15 + (j - (k - 1) / 2) * 7} 18l-2 6" stroke="#2c8bc6" stroke-width="3" stroke-linecap="round"/>`).join('')}</svg>`);
$('meteos').innerHTML = METEOS.map((m, i) => `<button data-m="${i}">${ICONES[i]}${m.nom}</button>`).join('');
$('meteos').onclick = async e => {
  const b = e.target.closest('button'); if (!b || etat !== 'mise' || +b.dataset.m === save.meteo) return; etat = 'occupe'; save.meteo = +b.dataset.m; persist(); son.play('touche'); await scene.chargerLieu(save.meteo); etat = 'mise'; tableau(); etat = 'occupe'; temps(); sale = false;
  dis(METEOS[save.meteo].lieu, `Jusqu’à ${X(coef(save.meteo, METEOS[save.meteo].voies))}`); await scene.essuie(() => scene.plante(save.meteo)); etat = 'mise';
};
const temps = () => { son.pleut([.1, .2, .32, .42][save.meteo]); document.querySelector('meta[name=theme-color]').content = ['#8fc4cb', '#4f9dbd', '#54407e', '#101c3c'][save.meteo]; };
const regle = v => { save.mise = Math.max(MIN, Math.min(save.grains, v)); persist(); son.play('touche'); tableau(); };
$('moins').onclick = () => regle(palier(mise(), -1)); $('plus').onclick = () => regle(palier(mise(), 1)); $('tout').onclick = () => regle(save.grains);
$('go').onclick = traverser; $('avancer').onclick = () => avancer(); $('encaisser').onclick = encaisser;
$('jeu').onpointerdown = () => avancer();
addEventListener('keydown', e => { if (e.repeat || document.querySelector('dialog[open]') || etat !== 'route') return; if (e.key === 'ArrowUp') { e.preventDefault(); avancer(); } });

/* ---------- chapeaux ---------- */
function rayon() {
  $('rayon').innerHTML = CHAPEAUX.map(([k, nom, prix], i) => { const a = save.chapeaux.includes(i), mis = save.chapeau === i; return `<button data-c="${i}" aria-pressed="${mis}" ${!a && prix > save.grains ? 'disabled' : ''}>${dessinPoule('debout', k)}${nom}<small>${mis ? 'Sur la tête' : a ? 'Mettre' : grains(prix)}</small></button>`; }).join('');
}
$('rayon').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.c, prix = CHAPEAUX[i][2];
  if (!save.chapeaux.includes(i)) { if (prix > save.grains) return; save.grains -= prix; save.chapeaux.push(i); son.play('grains'); } else son.play('surgit');
  save.chapeau = i; persist(); rayon(); tableau(); await scene.habille(CHAPEAUX[i][0]); P.chapeau = CHAPEAUX[save.chapeau][0];
};
$('open-hats').onclick = () => { if (etat === 'occupe') return; rayon(); $('hats').showModal(); };

/* ---------- réglages ---------- */
$('open-settings').onclick = () => { $('set-sound').checked = save.sound; $('set-music').checked = save.music; $('wipe').textContent = 'Effacer ma progression'; $('wipe').dataset.sur = ''; $('settings').showModal(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; persist(); son.enable(save.sound, save.music); son.wake(); };
$('set-music').onchange = e => { save.music = e.target.checked; persist(); son.enable(save.sound, save.music); son.wake(); };
$('wipe').onclick = e => { if (!e.target.dataset.sur) { e.target.dataset.sur = 1; e.target.textContent = 'Toucher encore pour tout effacer'; return; } wipe(); location.reload(); };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.classList.contains('ferme')) d.close(); }));

/* ---------- boucle ---------- */
function mesure() {
  const t = $('tableau'), couche = t.offsetWidth < innerWidth - 1, w = couche ? innerWidth - t.offsetWidth + 26 : innerWidth, h = couche ? innerHeight : Math.max(240, innerHeight - t.offsetHeight + 26);
  scene.mesure(w, h, parseFloat(getComputedStyle(document.querySelector('header')).paddingTop) - 10); $('say').style.setProperty('--dit', scene.hautMot() + 'px');
}
let avant = 0, rafId = 0;
function pas(t) {
  rafId = requestAnimationFrame(pas); const dt = Math.min(.04, (t - avant) / 1000 || 0); avant = t; tourne(dt); scene.dessine();
}
function tourne(dt) {
  for (const a of anim.splice(0)) { a.t += dt; a.f(Math.min(1, a.t / a.d)); if (a.t >= a.d) a.ok(); else anim.push(a); }
  for (const a of actions.splice(0)) if ((a.t -= dt) <= 0) a.ok(); else actions.push(a);
  scene.avance(dt); bourse(dt);
}
document.addEventListener('visibilitychange', () => { cancelAnimationFrame(rafId); if (document.hidden) { son.sleep(); persist(); } else { avant = performance.now(); rafId = requestAnimationFrame(pas); son.wake(); } });
for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, son.wake, { passive: true });
let serre; addEventListener('resize', () => { clearTimeout(serre); serre = setTimeout(() => { mesure(); scene.dessine(); }, 60); });
document.addEventListener('gesturestart', e => e.preventDefault());

(async () => {
  tableau(); mesure(); son.enable(save.sound, save.music); temps(); P.chapeau = CHAPEAUX[save.chapeau][0];
  await Promise.all([scene.charger(P.chapeau), scene.chargerLieu(save.meteo), document.fonts.load('30px Titan').catch(() => { })]);
  mesure(); scene.plante(save.meteo); P.chapeau = CHAPEAUX[save.chapeau][0];
  if (rendu) dis('Te revoilà !', `Ta traversée est encaissée : +${grains(rendu)}`); else dis('Poule Mouillée', 'Traverse, et encaisse avant la voiture de trop.');
  $('load').remove(); avant = performance.now(); rafId = requestAnimationFrame(pas); son.load();
  for (let i = 0; i < METEOS.length; i++) { await new Promise(ok => setTimeout(ok, 400)); await scene.chargerLieu(i); }
})();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
if (new URLSearchParams(location.search).has('essai')) window.jeu = { scene, tourne, etat: () => ({ etat, n, engage }), force: v => { force = v; }, save };
