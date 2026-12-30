// La partie : toucher, mots trouvés, croûtons, passage de niveau.
import { save, persist, wipe } from './save.js';
import { TOTAL, PAR_SOUPE, lire, juger, vues, complets, indice, index } from './regles.js';
import { SOUPES, vignette } from './cuisine.js';
import { Vue } from './vue.js';
import { enable, wake, sleep, play } from './audio.js';
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)'), PRIX = 15, GAMME = [1, 1.1225, 1.2599, 1.4983, 1.6818, 2, 2.2449];
const V = new Vue($('fond'), $('jeu'), calm.matches); calm.addEventListener?.('change', () => { V.calme = calm.matches; });
let N, game, ordre, choix = [], fini = false, dernier = performance.now(), offert = false, essais = 0, minute;
const soupe = l => Math.floor(index(l) / PAR_SOUPE), alea = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function dit(texte, genre = '', temps = 0) { const m = $('mot'); clearTimeout(minute); m.className = texte ? 'la ' + genre : ''; if (texte) m.textContent = texte; if (temps) minute = setTimeout(() => { m.className = m.className.replace('la', ''); }, temps); }
function bourse(gain = 0) { $('coins').textContent = save.coins; if (gain) { const b = $('bourse'); b.classList.remove('gain'); void b.offsetWidth; b.classList.add('gain'); } aide(); }
function aide() { offert = !fini && save.coins < PRIX && performance.now() - dernier > 45000; const b = $('indice'); b.classList.toggle('offert', offert); b.classList.toggle('pauvre', !offert && save.coins < PRIX); $('prix').textContent = offert ? 'Offert' : PRIX; b.setAttribute('aria-label', offert ? 'Indice offert' : `Indice, ${PRIX} croûtons`); }

function ouvre(arrive = true) {
  N = lire(save.level); fini = false; choix = []; essais = 0; if (!save.game || save.game.level !== save.level) save.game = { level: save.level, found: [], shown: [], bonus: [] }; game = save.game;
  game.found = game.found.filter(i => i < N.words.length); game.shown = game.shown.filter(k => N.cells.has(k)); game.bonus = [...new Set(game.bonus)];
  const s = soupe(save.level); $('niveau').textContent = `Niveau ${save.level}`; $('soupe').textContent = SOUPES[s].nom; $('servi').hidden = true; for (const k of ['melange', 'indice']) $(k).hidden = false;
  ordre = [...N.letters].map((_, i) => i); if (save.level > TOTAL) alea(ordre); place(); V.charge(N, etat(), SOUPES[s], ordre, arrive); V.mots = game.found.length; dernier = performance.now(); bourse(); dit('');
  if (save.level === 1 && !game.found.length) dit('Relie les lettres pour former un mot', 'dit'); if (game.found.length === N.words.length) gagne(); persist(); va();
}
const convives = () => 1 + Math.round(6 * game.found.length / N.words.length);
const etat = () => ({ debout: convives(), vues: vues(N, game), trouvees: new Set(game.found.flatMap(i => N.words[i].cells)) });
function place() {
  const b = $('bol').getBoundingClientRect(), g = $('grille').getBoundingClientRect(), W = innerWidth, H = innerHeight, x = b.x + b.width / 2, y = b.y + b.height / 2; V.zones({ W, H, grille: { x: g.x, y: g.y + 4, w: g.width, h: g.height - 4 }, bol: { x, y, r: b.width / 2 } });
  $('servi').style.cssText = `left:${x}px;top:${y}px;width:${b.width * .78}px`; const p = $('bourse'); p.style.top = `${$('mot').getBoundingClientRect().y + 5}px`;
}

/* ---------- former un mot ---------- */
const forme = () => choix.map(i => N.letters[i]).join('');
function montre() { V.trait = choix; dit(forme().toUpperCase()); if (!choix.length) dit(''); }
function prend(i) {
  if (choix.length > 1 && i === choix[choix.length - 2]) { choix.pop(); play('note', GAMME[choix.length - 1] || 1, 0, .6); montre(); return; }
  if (choix.includes(i)) return; choix.push(i); play('note', GAMME[Math.min(6, choix.length - 1)]); play('goutte', .9 + choix.length * .06); V.onde(...V.pos(V.lettre(i)), .42, 2.6); navigator.vibrate?.(6); montre();
}
function valide() {
  const l = choix, n = forme(); choix = []; V.doigt = null; if (!l.length) return; if (l.length < 3) { V.trait = []; dit(l.length === 2 ? 'Trois lettres au moins' : '', 'dit', 1100); return; }
  const r = juger(N, game, n);
  if (r.sort === 'trouve') { trouve(r.i, l); dit(r.mot.toUpperCase(), 'bon', 1300); }
  else if (r.sort === 'bonus') { game.bonus.push(n); save.coins += 2; dernier = performance.now(); persist(); V.joie(0, .6); play('bonus'); bourse(1); dit(`${r.mot} : +2`, 'plus', 1400); }
  else if (r.sort === 'deja') { play('deja'); if (r.i >= 0) V.signale(N.words[r.i].cells); dit('Déjà trouvé', 'dit', 1100); }
  else { play('rate'); V.secousse = 1; const t = l; setTimeout(() => { if (V.trait === t) V.trait = []; }, 330); V.trait = t; dit(n.toUpperCase(), 'non', 700); return; }
  V.trait = [];
}
function trouve(i, l) {
  game.found.push(i); dernier = performance.now(); V.demo = null; const w = N.words[i]; play('mot'); V.envoie(w.cells, l, j => play('pose', .9 + j * .07)); suites();
}
/** Les mots complétés par croisement comptent aussi. */
function suites() {
  for (const i of complets(N, game)) { game.found.push(i); V.envoie(N.words[i].cells, [], () => { }); }
  if (game.found.length > V.mots) { V.debout(convives(), .42); V.joie(.42); } V.mots = game.found.length;
  persist(); aide(); if (game.found.length === N.words.length) { const l = save.level; setTimeout(() => { if (save.level === l) gagne(); }, 1150); fini = true; }
}
function gagne() {
  fini = true; play('gagne'); V.sert(); V.trait = []; dit(''); const chap = save.level % PAR_SOUPE === 0, gain = chap ? 20 : 5, s = SOUPES[soupe(save.level)]; for (const k of ['melange', 'indice']) $(k).hidden = true;
  setTimeout(() => {
    const p = $('bravo'); p.textContent = chap ? 'Bol terminé !' : 'C’est servi !'; const t = document.createElement('small'); t.textContent = chap ? `${s.nom} rejoint ton carnet. +${gain} croûtons` : `+${gain} croûtons`; p.append(t); $('servi').hidden = false;
  }, calm.matches ? 0 : 950);
  save.level++; save.coins += gain; save.game = null; persist(); bourse(1);
}
$('suite').onclick = () => { wake(); ouvre(); };

/* ---------- outils ---------- */
$('melange').onclick = () => { wake(); if (fini || V.lettres.some(l => l.m != null || l.t < 1)) return; const avant = ordre.join(); do alea(ordre); while (ordre.join() === avant); play('melange'); V.melange(ordre); };
$('indice').onclick = () => {
  wake(); if (fini) return; aide(); if (!offert && save.coins < PRIX) { play('deja'); dit('Trouve des mots bonus pour gagner des croûtons', 'dit', 2200); return; }
  const k = indice(N, game, V.visee); if (k == null) return; if (!offert) save.coins -= PRIX; dernier = performance.now(); game.shown.push(k); play('indice'); V.devoile(k); bourse(1); suites();
};
setInterval(() => { if (!document.hidden) aide(); }, 3000);

/* ---------- toucher ---------- */
const cv = $('jeu'); let doigt = null, px = 0, py = 0;
cv.addEventListener('pointerdown', e => {
  wake(); if (e.button || doigt != null || fini) return; const x = e.clientX, y = e.clientY, i = V.touche(x, y, 1.15);
  if (i >= 0) { doigt = e.pointerId; px = x; py = y; V.demo = null; choix = []; V.doigt = [x, y]; try { cv.setPointerCapture(e.pointerId); } catch { /* déjà relâché */ } prend(i); return; }
  const k = V.caseSous(x, y); if (k != null) { const vu = vues(N, game).has(k); V.visee = vu || V.visee === k ? null : k; if (!vu) { play('pose'); if (V.visee != null) dit('L’indice dévoilera cette case', 'dit', 1500); } return; } V.onde(x, y, .3, 3);
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== doigt) return;
  for (const q of (e.getCoalescedEvents?.() || []).concat(e)) { const x = q.clientX, y = q.clientY, n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 8)); for (let j = 1; j <= n; j++) { const i = V.touche(px + (x - px) * j / n, py + (y - py) * j / n, .82); if (i >= 0 && i !== choix[choix.length - 1]) prend(i); } px = x; py = y; }
  const b = V.z.bol, d = Math.hypot(px - b.x, py - b.y), m = Math.min(1, V.R / (d || 1)); V.doigt = [b.x + (px - b.x) * m, b.y + (py - b.y) * m]; if (d < V.R) V.onde(px, py, .05, 1.8);
});
const leve = e => { if (e.pointerId !== doigt) return; doigt = null; if (e.type === 'pointercancel') { choix = []; V.doigt = null; montre(); } else valide(); };
cv.addEventListener('pointerup', leve); cv.addEventListener('pointercancel', leve);
// Au clavier : taper les lettres, Entrée pour valider
addEventListener('keydown', e => {
  if (fini || doigt != null || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.key.length === 1 ? e.key.normalize('NFD')[0].toLowerCase() : e.key;
  if (c === 'Enter' && choix.length) { e.preventDefault(); wake(); valide(); } else if (c === 'Backspace') { choix.pop(); montre(); } else if (c === 'Escape') { choix = []; montre(); } else { const i = [...N.letters].findIndex((l, j) => l === c && !choix.includes(j)); if (i >= 0) { wake(); prend(i); } }
});
// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard);
cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) stop(e); }, hard);
document.addEventListener('contextmenu', stop);
let large = 0; new ResizeObserver(() => { cancelAnimationFrame(large); large = requestAnimationFrame(() => { if (N) { place(); V.dessine(); } }); }).observe(document.body);

/* ---------- animation : pleine vitesse quand ça bouge, 30 images par seconde au repos ---------- */
let raf = 0, avant = 0, reste = 0; V.surConvive = i => play('surgit', .85 + i * .06); V.surPlouf = i => play('goutte', .8 + i * .07);
function image(t) {
  raf = requestAnimationFrame(image); const dt = Math.min(.05, (t - avant) / 1000); if (!V.vif && dt < .03 && t > avant) return; avant = t; if (document.querySelector('dialog[open]')) return;
  if (save.level === 1 && !fini && doigt == null && !choix.length && !game.found.length && performance.now() - dernier > 2200) demo(); else if (V.demo) { V.demo = null; if (!choix.length) V.trait = []; }
  reste += dt; let n = 0; while (reste >= 1 / 60 && n++ < 3) { V.avance(1 / 60); reste -= 1 / 60; } if (n > 3) reste = 0; V.dessine();
}
function demo() { // au tout début, un doigt montre le geste
  const w = N.words[0].n, libres = [...N.letters].map((c, i) => i), ids = [...w].map(c => { const p = libres.findIndex(i => N.letters[i] === c); return libres.splice(p, 1)[0]; }), t = (performance.now() - dernier - 2200) / 1000 % 3.4, s = Math.min(ids.length - 1, t / .6), i = Math.floor(s), f = s - i, a = V.pos(V.lettre(ids[i])), b = V.pos(V.lettre(ids[Math.min(ids.length - 1, i + 1)]));
  if (t > 2.6) { V.demo = null; V.trait = []; return; } V.demo = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; V.trait = ids.slice(0, i + 1); V.doigt = V.demo;
}
function va() { if (!raf && !document.hidden) { avant = performance.now(); raf = requestAnimationFrame(image); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { sleep(); cancelAnimationFrame(raf); raf = 0; } else { wake(); va(); } });

/* ---------- carnet et réglages ---------- */
for (const d of document.querySelectorAll('dialog')) { d.querySelector('[data-ferme]').onclick = () => d.close(); d.onclick = e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); }; }
$('carnet-ouvre').onclick = () => {
  wake(); const faits = Math.min(SOUPES.length, Math.floor((save.level - 1) / PAR_SOUPE)), r = $('recettes'); $('compte').textContent = `${faits} sur ${SOUPES.length}. Une nouvelle soupe tous les ${PAR_SOUPE} niveaux.`;
  r.replaceChildren(...SOUPES.map((s, i) => { const d = document.createElement('div'), c = document.createElement('canvas'), t = document.createElement('span'); vignette(c, s, i < faits, 220); t.textContent = i < faits ? s.nom : `Niveaux ${i * PAR_SOUPE + 1} à ${(i + 1) * PAR_SOUPE}`; if (i >= faits) d.className = 'cache'; d.append(c, t); return d; })); $('carnet').showModal(); $('carnet').scrollTop = 0;
};
$('reglages-ouvre').onclick = () => { wake(); $('set-sound').checked = save.sound; $('set-music').checked = save.music; const w = $('efface'); w.textContent = 'Effacer ma progression'; delete w.dataset.sur; $('reglages').showModal(); };
$('set-sound').onchange = e => { save.sound = e.target.checked; enable(save.sound, save.music); persist(); wake(); };
$('set-music').onchange = e => { save.music = e.target.checked; enable(save.sound, save.music); persist(); wake(); };
$('efface').onclick = e => { const b = e.currentTarget; if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); $('reglages').close(); ouvre(); } };

enable(save.sound, save.music);
(document.fonts?.load ? Promise.race([document.fonts.load('600 40px Fredoka', 'AÉ'), new Promise(ok => setTimeout(ok, 1500))]) : Promise.resolve()).catch(() => { }).then(() => ouvre());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
