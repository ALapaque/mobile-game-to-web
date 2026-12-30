import { MORCEAUX } from './morceaux.js';
import { build, start, copy, step, press, release, robot, auto } from './regles.js';
import { TONS, TENUES, JEU, coureur } from './dessins.js';
import { save, persist, wipe, notes } from './save.js';
import * as son from './audio.js';
import * as vue from './vue.js';
const $ = id => document.getElementById(id), JUSTE = 60, ESSOR = .9;   // un appui à moins de 60 ms de la musique est « pile »
let etat = 'menu', n = save.last - 1, m = MORCEAUX[n], w = build(m), s = start(), sec = 0, dernier = 0, repet = false, robotA = null, essai = 0, passes = 0, garde = null, piles = 0, suite = 0, comptes = new Set(), attente = 0, texte = '', cadence = 0, jeton = 0;
const temps = () => sec * m.bpm / 60, enSec = b => b * 60 / m.bpm;

/* ---------- menu ---------- */
const pleine = JEU.note, vide = JEU.note.replace('<svg ', '<svg class="vide" '), rangee = l => [0, 1, 2].map(i => l.includes(i) ? pleine : vide).join('');
function carte() {
  const q = save.scores[m.id], ferme = n >= save.level, T = TONS[m.id]; $('nom').textContent = m.nom; $('genre').textContent = `${m.genre}, ${['facile', 'moyen', 'corsé'][m.rang - 1]}`; document.documentElement.style.setProperty('--a', T.a); document.documentElement.style.setProperty('--b', T.b); document.documentElement.style.setProperty('--ta', ['#ff83ab', '#ff9d2e', '#ffcb2e'].includes(T.a) ? '#1c1230' : '#fff');
  $('bilan').innerHTML = ferme ? `Termine « ${MORCEAUX[n - 1].nom} » pour l’ouvrir` : rangee(q.notes); for (const [id, k, def] of [['concert', 'concert', 'D’une traite'], ['repet', 'repet', 'Avec des repères']]) { $(id).disabled = ferme; $(id).lastElementChild.textContent = q[k] >= 100 ? 'Réussi' : q[k] ? `Record ${q[k]} %` : def; }
  $('avant').disabled = !n; $('apres').disabled = n === MORCEAUX.length - 1; $('total').textContent = `${notes(save)} / ${MORCEAUX.length * 3}`; $('loge-ouvre').firstElementChild.innerHTML = coureur(save.skin);
}
async function montre(k) { n = k; m = MORCEAUX[n]; carte(); if (n < save.level) { save.last = n + 1; persist(); } const j = ++jeton, ww = build(m); son.stop(); if (!await vue.morceau(m, ww) || j !== jeton) return; w = ww; demo(); }
/** Au menu, un joueur parfait montre le morceau. */
function demo() { const j = jeton; etat = 'menu'; document.body.className = 'menu'; vue.cadre(.5); vue.trace(null); vue.reset(); s = start(); s.t = m.mesure; sec = enSec(m.mesure); passes = 0; robotA = { list: w.presses.filter(c => c.t >= s.t), k: 0, up: 0 }; vue.avance(s.t, .1, 2); if (son.ready()) son.load(m.id).then(ok => { if (ok && j === jeton && etat === 'menu') son.play(m.id, Math.max(0, sec), true); }); }
const va = d => { if (n + d < 0 || n + d >= MORCEAUX.length) return; son.sfx('page'); montre(n + d); };
$('avant').onclick = () => va(-1); $('apres').onclick = () => va(1);
let gx = null; const glisse = e => { if (gx != null && etat === 'menu' && Math.abs(e.clientX - gx) > 45) va(e.clientX < gx ? 1 : -1); gx = null; };
for (const el of [$('scene'), $('carte')]) el.addEventListener('pointerdown', e => { gx = etat === 'menu' ? e.clientX : null; }); addEventListener('pointerup', glisse); addEventListener('pointercancel', () => { gx = null; });

/* ---------- partie ---------- */
async function joue(r) { repet = r; essai = 0; garde = null; const j = ++jeton; document.body.className = 'joue'; etat = 'charge'; vue.cadre(.64); vue.trace(r ? robot(w).path.filter((_, i) => i % 12 === 0) : null); son.stop(); const lent = setTimeout(() => aide('L’orchestre s’accorde…'), 350); await son.load(m.id); clearTimeout(lent); aide(''); if (j === jeton) lance(); }
function lance() {
  etat = 'joue'; essai++; suite = 0; const q = save.scores[m.id]; q.essais++; persist(); vue.cadre(.64);
  if (garde) { s = copy(garde.s); passes = garde.passes; piles = garde.piles; comptes = new Set(garde.comptes); vue.reset({ t: s.t, part: s.t / w.beats }); }
  else { s = start(); passes = piles = 0; comptes = new Set(); vue.reset(); if (essai > 1) s.t = m.mesure - 2; vue.avance(s.t, .1, 2); }
  sec = enSec(s.t); cadence = 0; if (garde) { attente = .5; son.sfx('reprise'); } else { attente = 0; son.play(m.id, sec); } robotA = null;
}
const EV = {
  saut() { note('saut'); vu('saut'); vue.effet('saut', s); son.sfx('saut'); }, cloche(q) { note('cloche'); vu('cloche'); vue.effet('cloche', s, q); son.sfx('cloche', 1, .8); }, peau(q) { vu('peau'); vue.effet('peau', s, q); son.sfx('peau', 1, .7); },
  pose() { vue.effet('pose', s); son.sfx('pose', 1 + Math.random() * .1); }, porte() { vu('porte'); vue.effet('porte', s); son.sfx('porte', 1, .6); }, vol() { vu('vol'); if (doigts.size) s.hold = true; }, sol() { },
  note(q) { vue.effet('note', s); son.sfx('note'); }, mort: chute, fin: gagne,
};
const vu = k => { save.vu[k] = Math.min(99, save.vu[k] + 1); };
function note(k) {
  const c = w.presses.reduce((a, b) => Math.abs(b.t - s.t) < Math.abs(a.t - s.t) ? b : a), e = Math.abs(enSec(c.t - s.t)) * 1000; if (c.k !== k || comptes.has(c.t) || e > 220) return; comptes.add(c.t);
  if (e < JUSTE) { piles++; suite++; vue.effet('pile', s); if (suite % 10 === 0) mot(`${suite} pile !`); } else suite = 0;
}
function chute() {
  etat = 'mort'; son.stop(true); son.sfx('crac'); vue.effet('mort', s); vue.replie(); navigator.vibrate?.(60); record(Math.floor(s.t / w.beats * 100)); attente = .85; aide('');
}
function record(p) { const q = save.scores[m.id], k = repet ? 'repet' : 'concert', avant = q[k]; if (p > avant) { q[k] = p; persist(); if (!repet && avant && p < 100) mot(`Record : ${p} %`); } return p > avant; }
function gagne() {
  etat = 'fin'; const q = save.scores[m.id], neuf = n + 1 >= save.level && save.level < MORCEAUX.length, juste = Math.round(piles / w.presses.length * 100), avant = notes(save); record(100); q.pile = Math.max(q.pile, juste); q.notes = [0, 1, 2].filter(i => q.notes.includes(i) || s.star.includes(i)); if (neuf) save.level = n + 2; persist(); vue.fin(); son.sfx('gagne'); aide('');
  const tenue = TENUES.find(t => t.prix > avant && t.prix <= notes(save)), j = jeton; setTimeout(() => {
    if (j !== jeton || etat !== 'fin') return; const f = $('fin'); f.hidden = false; vue.cadre(.52); document.body.className = ''; f.querySelector('h2').textContent = repet ? 'Morceau su par cœur' : essai === 1 ? 'Du premier coup !' : 'Ovation !';
    f.querySelector('p').textContent = `${juste} % des sauts pile sur la musique${essai > 1 ? `, en ${essai} essais` : ''}.${tenue ? ` Nouvelle tenue dans la loge : ${tenue.nom}.` : ''}`; $('notes').innerHTML = rangee(q.notes); $('suite').textContent = repet ? 'Jouer en concert' : n + 1 < MORCEAUX.length ? 'Morceau suivant' : 'Tous les morceaux';
  }, 1500);
}
$('suite').onclick = async () => { $('fin').hidden = true; if (repet) return joue(false); if (n + 1 >= MORCEAUX.length) return montre(n); const j = jeton; await montre(n + 1); if (jeton === j + 1) joue(false); };
$('encore').onclick = () => { $('fin').hidden = true; joue(repet); }; $('retour').onclick = () => { $('fin').hidden = true; montre(n); };
$('concert').onclick = () => { son.sfx('clic'); joue(false); }; $('repet').onclick = () => { son.sfx('clic'); joue(true); };

function pause() { if (!['joue', 'mort', 'charge'].includes(etat)) return; if (etat === 'charge') return; etat = etat === 'mort' ? 'pause-mort' : 'pause'; son.stop(); $('change').textContent = repet ? 'Passer en concert' : 'Passer en répétition'; if (!$('arret').open) $('arret').showModal(); }
function reprend() { if (!etat.startsWith('pause')) return; $('arret').close(); if (etat === 'pause-mort') return lance(); etat = 'joue'; attente = .5; release(s); cadence = 1; son.sfx('reprise'); }
$('pause').onclick = pause; $('reprend').onclick = reprend; $('arret').addEventListener('cancel', e => { e.preventDefault(); reprend(); });
$('recommence').onclick = () => { $('arret').close(); garde = null; lance(); }; $('change').onclick = () => { $('arret').close(); joue(!repet); }; $('quitte').onclick = () => { $('arret').close(); montre(n); };

/* ---------- doigts et clavier ---------- */
const doigts = new Set(), bas = id => { son.wake(); doigts.add(id); if (etat === 'joue' && attente <= 0) press(s); }, haut = id => { doigts.delete(id); if (!doigts.size) release(s); };
$('scene').addEventListener('pointerdown', e => { e.preventDefault(); bas(e.pointerId); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => haut(e.pointerId));
for (const k of ['touchstart', 'touchmove']) $('scene').addEventListener(k, e => e.preventDefault(), { passive: false }); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('gesturestart', e => e.preventDefault());
const SAUTE = ['Space', 'ArrowUp', 'KeyW', 'KeyZ'];
addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (etat === 'menu') { if (e.code === 'ArrowRight') va(1); if (e.code === 'ArrowLeft') va(-1); return; } if (e.code === 'Escape' || e.code === 'KeyP') return pause(); if (SAUTE.includes(e.code) && !(e.target instanceof HTMLButtonElement && etat !== 'joue')) { e.preventDefault(); if (!e.repeat) bas(e.code); } });
addEventListener('keyup', e => haut(e.code)); addEventListener('blur', () => { doigts.clear(); release(s); });
// Sur iPhone, le son ne peut démarrer que pendant un appui
let eveille = false; for (const k of ['pointerup', 'keydown']) addEventListener(k, () => { son.wake(); if (!eveille) setTimeout(() => { if (son.ready() && !eveille) { eveille = true; if (etat === 'menu') demo(); } }, 120); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (etat === 'joue' || etat === 'mort') pause(); else son.stop(); son.sleep(); } else { son.resume(); if (etat === 'menu') setTimeout(() => etat === 'menu' && demo(), 150); } });

/* ---------- textes ---------- */
function aide(t) { if (t === texte) return; texte = t; if (t) $('aide').textContent = t; $('aide').classList.toggle('la', !!t); }
function mot(t) { const e = $('mot'); e.textContent = t; e.classList.remove('la'); void e.offsetWidth; e.classList.add('la'); }
const CONSEILS = { saut: 'Touche l’écran quand tu passes sur la touche de couleur', cloche: 'En l’air, touche encore pour sonner la cloche', peau: 'La timbale te lance toute seule', porte: 'La porte te met la tête en bas, saute pareil', vol: 'Garde le doigt appuyé pour monter, relâche pour descendre' };
function conseille() { if (s.fly) return aide(save.vu.vol <= 2 ? CONSEILS.vol : ''); const c = w.cues.find(c => c.t > s.t - .1); aide(c && c.t - s.t < 3 && save.vu[c.k] < (c.k === 'saut' ? 4 : 3) ? CONSEILS[c.k] : ''); }

/* ---------- boucle ---------- */
let affiche = -1;
function tour(now) {
  requestAnimationFrame(tour); const dt = Math.min(.05, (now - dernier) / 1000 || 0); dernier = now; const part = Math.min(1, s.t / w.beats);
  if (attente > 0 && (etat === 'mort' || etat === 'joue')) { attente -= dt; if (attente <= 0) { if (etat === 'mort') lance(); else { sec = enSec(s.t); son.play(m.id, sec); if (doigts.size && s.fly) s.hold = true; } } }
  else if (etat === 'joue' || etat === 'menu' || etat === 'fin') {
    sec += dt; const p = son.position(); if (p != null) { const e = p - sec; sec = Math.abs(e) > .07 ? Math.max(enSec(s.t), p) : sec + e * .12; }
    const but = temps(), jouant = etat; if (etat === 'fin') s.t = Math.min(but, w.beats + 7);
    while (s.t < but && !s.dead && !s.done) { if (robotA) auto(w, s, robotA.list, () => { robotA.k++; robotA.up = s.t + .1; }, robotA.k, robotA.up); step(w, s, Math.min(1 / 160, but - s.t + 1e-6), robotA ? (k, q) => { if (['cloche', 'peau', 'pose', 'saut'].includes(k)) vue.effet(k, s, q); } : (k, q) => EV[k]?.(q)); if (etat !== jouant) break; }
    while (passes < w.clears.length && s.t > w.clears[passes] + ESSOR && !s.dead) { passes++; vue.avance(s.t, s.t / w.beats); if (!robotA && passes % 2) son.sfx('surgit', 1 + passes % 5 * .05); }
    if (etat === 'joue') { conseille(); if (repet) repere(); } else if (etat === 'menu' && (s.done || s.dead)) demo();
  }
  const r = Math.floor(part * 100); if (r !== affiche) { affiche = r; $('pct').textContent = r + ' %'; } $('barre').firstElementChild.style.transform = `scaleX(${part.toFixed(4)})`;
  vue.draw(s, s.t, now / 1000, dt, etat === 'menu' ? .25 + part * .75 : part, { prises: save.scores[m.id].notes });
}
/** En répétition, on repart du dernier endroit calme : au sol, sans rien à faire tout de suite. */
function repere() { if (!s.ground || s.fly || s.vy || s.t - (garde?.s.t ?? 0) < 6 || w.cues.some(c => c.t > s.t - 1 && c.t < s.t + 1.3)) return; const c = copy(s); c.hold = false; c.press = -9; garde = { s: c, passes, piles, comptes: [...comptes] }; mot('Repère'); }

/* ---------- loge et réglages ---------- */
function loge() { const a = notes(save); $('tenues').innerHTML = TENUES.map(t => `<button class="tenue" data-id="${t.id}" aria-pressed="${t.id === save.skin}" ${t.prix > a ? 'disabled' : ''}>${coureur(t.id)}<span>${t.prix > a ? `${t.prix} notes` : t.nom}</span></button>`).join(''); }
$('loge-ouvre').onclick = () => { son.sfx('clic'); loge(); $('loge').showModal(); }; $('tenues').onclick = e => { const b = e.target.closest('.tenue'); if (!b || b.disabled) return; save.skin = b.dataset.id; persist(); son.sfx('tenue'); vue.skin(save.skin); loge(); carte(); };
const regle = () => { $('set-music').checked = save.music; $('set-sound').checked = save.sound; $('decal').value = save.decal; $('decal-out').textContent = `${save.decal} ms`; };
$('reglages-ouvre').onclick = () => { regle(); $('reglages').showModal(); }; $('set-music').onchange = e => { save.music = e.target.checked; persist(); son.wake(); if (save.music) setTimeout(demo, 100); else son.stop(); }; $('set-sound').onchange = e => { save.sound = e.target.checked; persist(); son.wake(); son.sfx('clic'); }; $('decal').oninput = e => { save.decal = +e.target.value; $('decal-out').textContent = `${save.decal} ms`; persist(); };
let sur = 0; $('efface').onclick = e => { if (Date.now() - sur > 4000) { sur = Date.now(); e.target.textContent = 'Toucher encore pour tout effacer'; return; } sur = 0; e.target.textContent = 'Effacer ma progression'; wipe(); vue.skin(save.skin); $('reglages').close(); montre(0); };
document.querySelectorAll('[data-ferme]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });

vue.init($('scene')); carte(); let retaille; addEventListener('resize', () => { clearTimeout(retaille); retaille = setTimeout(() => vue.resize(), 120); });
await vue.skin(save.skin); await montre(n); requestAnimationFrame(tour);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
if (new URLSearchParams(location.search).has('essai')) window.jeu = { get s() { return s; }, get w() { return w; }, get etat() { return etat; }, save, joue, montre, saute: () => bas('x'), lache: () => haut('x'), carte };
