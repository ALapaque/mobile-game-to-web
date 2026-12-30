import { AMBIANCES, OBJETS, NOMS, FAMILLES } from './musique.js';
import { objet, GESTE } from './objets.js';
import { PLACES as DECORS, scene } from './decor.js';
import { SECRETS } from './secrets.js';
import * as M from './moteur.js';
import { save, persist, coder, decoder, propre } from './save.js';
const $ = id => document.getElementById(id), calme = matchMedia('(prefers-reduced-motion:reduce)');
const COULEUR = ['#ef6a4c', '#f4bb3c', '#48b5a8', '#ee8fb4'], places = [];
let etat = M.lireEtat(save.etat), enregistre = null, lecture = null, menu = -1, motTimer, alt = 0;
const texte = e => e.o.map(x => x == null ? '-' : x.toString(16)).join('') + '.' + e.muet.toString(16) + '.' + (e.solo < 0 ? '-' : e.solo);

/* ---------- la page ---------- */
$('ambiances').innerHTML = AMBIANCES.map((a, i) => `<button role="radio" data-a="${i}">${a.nom}</button>`).join('');
for (let i = 0; i < 7; i++) { const b = document.createElement('button'); b.className = 'place'; b.dataset.i = i; $(i < 3 ? 'fond' : 'devant').append(b); places.push(b); }
$('malle').innerHTML = OBJETS.map((k, o) => `<button data-o="${o}" style="--f:${COULEUR[o >> 2]}" aria-label="${NOMS[o]}, ${FAMILLES[o >> 2].toLowerCase()}">${objet(k)}</button>`).join('');
const tuiles = [...$('malle').children];
function dire(t, ms = 3200) { $('mot').textContent = t; clearTimeout(motTimer); if (ms) motTimer = setTimeout(repos, ms); }
function repos() { const n = etat.o.filter(x => x != null).length; $('mot').textContent = lecture ? `Lecture : ${lecture.m.n}` : enregistre ? 'Enregistrement en cours' : n === 0 ? 'Touche un objet, il entre dans la musique' : n < 3 && !save.vu ? 'Ajoute-en d’autres, ils s’accordent tous' : ''; }
function decor(a) {
  const { fond, v } = DECORS[a], s = document.documentElement.style; s.setProperty('--c1', fond[0]); s.setProperty('--c2', fond[1]); for (const k in v) s.setProperty('--' + k, v[k]); s.setProperty('--vide', a === 0 ? '#7a4a30' : '#ffe9b8');
  $('ciel').innerHTML = scene(a); void $('ciel').offsetWidth; [...$('ambiances').children].forEach((b, i) => { b.ariaChecked = i === a; b.setAttribute('aria-checked', i === a); }); lever(true);
}
/** Un élément du décor dès le départ, puis un de plus par objet posé. */
function lever(tout) { const n = 1 + etat.o.filter(x => x != null).length; [...$('ciel').children].forEach((p, i) => { p.style.setProperty('--w', tout ? i * .06 : .12); p.classList.toggle('up', i < n); }); }

/* ---------- la scène suit l'état ---------- */
function montrer(neuf) {
  const old = etat; etat = neuf;
  places.forEach((p, i) => {
    const o = etat.o[i]; if (+(p.dataset.o ?? -1) !== (o ?? -1)) {
      if (o == null) { p.innerHTML = ''; delete p.dataset.o; } else { p.innerHTML = objet(OBJETS[o]) + '<u hidden></u>'; p.dataset.o = o; if (!calme.matches) p.firstChild.animate(old.o.includes(o) ? [{ transform: 'scale(1.100,.9)' }, { transform: 'none' }] : [{ transform: 'translateY(-70px) scale(.8,1.150)', opacity: 0 }, { transform: 'translateY(0) scale(1.200,.76)', opacity: 1, offset: .45 }, { transform: 'scale(.94,1.080)', offset: .7 }, { transform: 'none' }], { duration: 430, easing: 'ease-out' }); }
      p.classList.toggle('pleine', o != null);
    }
    const chut = o != null && (!!(etat.muet >> i & 1) || (etat.solo >= 0 && etat.solo !== i)), solo = etat.solo === i, u = p.querySelector('u'); p.classList.toggle('chut', chut); p.classList.toggle('solo', solo);
    if (u) { u.hidden = !(solo || etat.muet >> i & 1); u.textContent = solo ? 'Solo' : 'Zzz'; }
    p.setAttribute('aria-label', o == null ? `Place ${i + 1}, vide` : `${NOMS[o]}${chut ? ', en silence' : solo ? ', en solo' : ''}`);
  });
  tuiles.forEach((t, o) => { const pris = etat.o.includes(o); t.classList.toggle('pris', pris); t.setAttribute('aria-pressed', pris); });
  lever(); repos(); fermerMenu();
}
/** Toute action du joueur passe par ici. */
function agir(neuf) {
  if (lecture) finLecture(); const avant = etat, vide = etat.o.every(x => x == null); M.reveiller(); M.manque();
  M.poser(texte(neuf)); if (vide) M.repartir(); M.demarrer(); montrer(neuf); save.etat = texte(neuf); noter();
  if (!save.vu && neuf.o.filter(x => x != null).length >= 3) save.vu = true;
  if (neuf.o.some(o => o != null && !avant.o.includes(o))) chercher(); persist(); reveil();
}
const copie = () => ({ o: [...etat.o], muet: etat.muet, solo: etat.solo });
function placer(o, i) {
  const e = copie(), de = e.o.indexOf(o); if (i == null) i = e.o.indexOf(null);
  if (i < 0) { dire('L’étal est plein, range un objet d’abord'); if (!calme.matches) places.forEach(p => p.firstChild?.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 110, iterations: 2 })); return; }
  if (de === i) return; const bit = k => e.muet >> k & 1, met = (k, v) => { e.muet = e.muet & ~(1 << k) | v << k; };
  if (de >= 0) { const a = bit(de), b = bit(i); e.o[de] = e.o[i]; e.o[i] = o; met(i, a); met(de, e.o[de] == null ? 0 : b); e.solo = e.solo === de ? i : e.solo === i ? de : e.solo; } else { e.o[i] = o; met(i, 0); if (e.solo >= 0) e.solo = -1; }
  agir(e);
}
function oter(i) { const e = copie(); e.o[i] = null; e.muet &= ~(1 << i); if (e.solo === i) e.solo = -1; agir(e); }

/* ---------- le doigt : toucher pose, glisser choisit la place ---------- */
let geste = null;
document.addEventListener('pointerdown', ev => {
  if (geste || ev.button) return; const t = ev.target.closest('#malle button, .place.pleine'); if (menu >= 0 && !ev.target.closest('#menu, .place')) fermerMenu(); if (!t) return;
  geste = { id: ev.pointerId, t, o: +t.dataset.o, de: t.dataset.i != null ? +t.dataset.i : -1, x: ev.clientX, y: ev.clientY, vol: null };
});
document.addEventListener('pointermove', ev => {
  const g = geste; if (!g || g.id !== ev.pointerId) return;
  if (!g.vol) { if (Math.hypot(ev.clientX - g.x, ev.clientY - g.y) < 9 || (g.de < 0 && etat.o.includes(g.o))) return; fermerMenu(); g.vol = document.createElement('div'); g.vol.id = 'vol'; g.vol.innerHTML = objet(OBJETS[g.o]); document.body.append(g.vol); (g.de < 0 ? g.t : g.t.firstChild).style.opacity = .3; }
  g.vol.style.transform = `translate(${ev.clientX}px,${ev.clientY}px)`; g.cible = viser(ev.clientX, ev.clientY); places.forEach((p, i) => p.classList.toggle('vise', i === g.cible));
});
function viser(x, y) { if (y > $('mot').getBoundingClientRect().top + 6) return -1; let best = -1, d = 1e9; places.forEach((p, i) => { const r = p.getBoundingClientRect(), k = Math.hypot(x - r.x - r.width / 2, y - r.y - r.height * .6); if (k < d) { d = k; best = i; } }); return d < 170 ? best : -1; }
let avale = 0;
function lache(ev, annule) {
  const g = geste; if (!g || g.id !== ev.pointerId) return; geste = null; if (!g.vol) return; avale = performance.now(); g.vol.remove(); (g.de < 0 ? g.t : g.t.firstChild || g.t).style.opacity = ''; places.forEach(p => p.classList.remove('vise')); if (annule) return;
  if (g.cible >= 0 && g.cible != null) placer(g.o, g.cible); else if (g.de >= 0) oter(g.de);
}
document.addEventListener('pointerup', e => lache(e)); document.addEventListener('pointercancel', e => lache(e, true));
$('malle').addEventListener('click', ev => { const t = ev.target.closest('button'); if (!t || performance.now() - avale < 80) return; const o = +t.dataset.o, i = etat.o.indexOf(o); i >= 0 ? oter(i) : placer(o); });
$('scene').addEventListener('click', ev => {
  const p = ev.target.closest('.place'); if (!p || performance.now() - avale < 80) return; const i = +p.dataset.i; if (etat.o[i] == null || menu === i) return fermerMenu();
  menu = i; const m = $('menu'), s = $('scene').getBoundingClientRect(), r = p.getBoundingClientRect(); m.hidden = false; m.children[0].textContent = etat.muet >> i & 1 ? 'Réveiller' : 'Chut'; m.children[1].textContent = etat.solo === i ? 'Tous' : 'Solo'; const w = m.offsetWidth / 2 + 6; m.style.left = Math.min(s.width - w, Math.max(w, r.x - s.x + r.width / 2)) + 'px'; m.style.top = Math.max(54, r.y - s.y + 4) + 'px';
});
function fermerMenu() { menu = -1; $('menu').hidden = true; }
$('menu').addEventListener('click', ev => { const a = ev.target.closest('button')?.dataset.m, i = menu; if (!a || i < 0) return; if (a === 'ote') return oter(i); const e = copie(); if (a === 'chut') e.muet ^= 1 << i; else { e.solo = e.solo === i ? -1 : i; e.muet &= ~(1 << i); } agir(e); });

/* ---------- boutons ---------- */
$('ambiances').addEventListener('click', ev => { const a = +(ev.target.closest('button')?.dataset.a ?? -1); if (a < 0 || a === save.amb && !lecture) return; if (lecture) finLecture(); if (enregistre) stopEnregistre(); changer(a); save.amb = a; persist(); });
function changer(a) { if (a === M.ambiance()) return; M.reveiller(); M.changer(a); decor(a); reveil(); }
$('surprise').onclick = () => {
  const pige = (l, n) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]), l = [...pige([0, 1, 2, 3], 2), 4, ...pige([5, 6, 7], 1), ...pige([8, 9, 10, 11], 1), ...pige([12, 13, 14, 15], 1)], rangs = pige([0, 1, 2, 3, 4, 5, 6], l.length), e = { o: Array(7).fill(null), muet: 0, solo: -1 }; l.forEach((o, k) => { e.o[rangs[k]] = o; }); agir(e);
};
$('vider').onclick = () => { if (lecture) finLecture(); if (etat.o.some(x => x != null)) agir({ o: Array(7).fill(null), muet: 0, solo: -1 }); };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-ferme]')) d.close(); }));

/* ---------- enregistrer, rejouer, partager ---------- */
const LONG = () => Math.floor(180 / AMBIANCES[M.ambiance()].dt);
function noter() { if (!enregistre) return; const p = Math.max(0, M.pasCourant() - enregistre.t), l = enregistre.e.at(-1); if (l[0] === p) l[1] = texte(etat); else if (enregistre.e.length < 290) enregistre.e.push([p, texte(etat)]); else stopEnregistre(); }
$('enregistrer').onclick = () => {
  if (lecture) return finLecture(); if (enregistre) return stopEnregistre();
  M.reveiller(); if (etat.o.every(x => x == null)) M.repartir(); else M.demarrer(); M.demarrer(); reveil();
  const p = AMBIANCES[M.ambiance()], t = etat.o.every(x => x == null) ? 0 : Math.ceil(M.pasCourant() / p.pas) * p.pas; enregistre = { t, e: [[0, texte(etat)]], a: M.ambiance() }; bouton(); repos();
};
function bouton() { document.body.classList.toggle('rec', !!(enregistre || lecture)); $('enregistrer').lastElementChild.textContent = lecture || enregistre ? 'Arrêter' : 'Enregistrer'; }
function stopEnregistre() {
  const r = enregistre; enregistre = null; bouton(); const l = M.pasCourant() - r.t, m = propre({ n: `${AMBIANCES[r.a].nom} ${1 + Math.max(0, ...save.morceaux.filter(x => x.n.startsWith(AMBIANCES[r.a].nom + ' ')).map(x => parseInt(x.n.split(' ')[1]) || 0))}`, a: r.a, l, e: r.e });
  if (!m || l < 8 || m.e.every(x => x[1] === M.VIDE)) return dire('Rien à garder, il n’y avait pas de musique'); save.morceaux.unshift(m); save.morceaux.length = Math.min(20, save.morceaux.length); persist(); dire(`« ${m.n} » est dans tes morceaux`);
}
function lire(m) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (enregistre) stopEnregistre(); if (lecture) finLecture(); M.reveiller(); lecture = { m, k: 0, avant: texte(etat), amb: save.amb }; changer(m.a);
  M.poser(M.VIDE); montrer(M.lireEtat(M.VIDE)); M.repartir(); M.demarrer(); bouton(); repos(); reveil();
}
function finLecture() { const l = lecture; if (!l) return; lecture = null; changer(l.amb); M.poser(l.avant); montrer(M.lireEtat(l.avant)); M.repartir(); bouton(); repos(); }
M.ecoute((p, t) => {
  if (enregistre && p - enregistre.t > LONG()) setTimeout(stopEnregistre);
  if (!lecture) return; const { m } = lecture; while (lecture.k < m.e.length && m.e[lecture.k][0] <= p) { const s = m.e[lecture.k++][1]; M.poser(s, t); M.file.push({ t, etat: s }); } if (p === m.l) { M.poser(M.VIDE, t); M.file.push({ t: t + .5, fin: lecture }); }
});
const duree = m => { const s = Math.round(m.l * AMBIANCES[m.a].dt); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; };
function liste() {
  const L = $('liste-morceaux'); L.innerHTML = save.morceaux.length ? '' : '<p>Touche « Enregistrer », joue avec les objets, puis « Arrêter ». Ton morceau se range ici et tu peux l’envoyer à un ami.</p>';
  save.morceaux.forEach((m, i) => { const d = document.createElement('div'); d.className = 'morceau'; d.innerHTML = '<b></b><span></span><button class="joue">Écouter</button><div><button class="lien" data-x="envoie">Envoyer</button><button class="lien" data-x="efface">Effacer</button></div>'; d.children[0].textContent = m.n; d.children[1].textContent = duree(m); d.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.className === 'joue') lire(m); else if (b.dataset.x === 'envoie') envoyer(m, b); else if (b.dataset.sur) { save.morceaux.splice(i, 1); persist(); liste(); } else { b.dataset.sur = 1; b.textContent = 'Effacer pour de bon ?'; } }; L.append(d); });
}
async function envoyer(m, b) { const url = location.origin + location.pathname + '#' + coder(m); try { if (navigator.share) await navigator.share({ title: 'Bric-à-Broc', text: `Écoute mon morceau « ${m.n} »`, url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Lien copié'; } } catch (e) { if (e.name !== 'AbortError') b.textContent = 'Envoi impossible ici'; } }
$('morceaux-ouvre').onclick = () => { if (lecture) finLecture(); if (enregistre) stopEnregistre(); liste(); $('morceaux').showModal(); };

/* ---------- secrets ---------- */
function compte() { $('compte').textContent = `${save.secrets.length}/9`; $('secrets-ouvre').setAttribute('aria-label', `Secrets, ${save.secrets.length} sur 9`); }
function chercher() {
  const k = SECRETS.findIndex((s, i) => !save.secrets.includes(i) && s.o.every(o => etat.o.includes(o))); if (k < 0) return; save.secrets.push(k); compte();
  const [dans, dur] = M.bouquet(); dire(`Secret trouvé : ${SECRETS[k].nom}`, (dans + dur) * 1000); fete = performance.now() + dans * 1000; feteFin = fete + dur * 1000; feteO = SECRETS[k].o;
}
$('secrets-ouvre').onclick = () => { $('liste-secrets').innerHTML = SECRETS.map((s, i) => { const ok = save.secrets.includes(i); return `<li><b>${ok ? s.nom : 'Trio ' + (i + 1)}</b><span>${s.mot}</span>${ok ? `<div>${s.o.map(o => objet(OBJETS[o])).join('')}</div>` : ''}</li>`; }).join(''); $('secrets').showModal(); };

/* ---------- animation : une seule boucle ---------- */
let anime = 0, fete = 0, feteFin = 0, feteO = [], grains = []; const cv = $('fete'), g = cv.getContext('2d'); let W = 0, H = 0;
function taille() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
taille(); addEventListener('resize', () => { taille(); fermerMenu(); });
const PAPIER = ['#ffc83a', '#e23d4b', '#3fa9a0', '#ee8fb4', '#fff6dc', '#7a4bb0'];
function grain(x, y, vx, vy, k, f, s) { if (grains.length < 220) grains.push({ x, y, vx, vy, k, f, s, a: Math.random() * 6, r: Math.random() * 8 - 4, v: 1 }); }
function gerbe(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 200; grain(x, y, Math.cos(a) * v, Math.sin(a) * v - 120, 0, PAPIER[i % 6], 5 + Math.random() * 5); } }
function chanter({ i, o, d, v }) {
  const p = places[i]; if (+p.dataset.o !== o || p.classList.contains('chut') || calme.matches) return; const s = p.firstChild, b = s.querySelector('.bouche'), h = s.querySelector('.haut'), D = Math.min(1.8, Math.max(.16, d)) * 1000, f = .5 + v * .5; alt = -alt || 1;
  s.animate([{ transform: 'none' }, { transform: `scale(${1 + .09 * f},${1 - .11 * f})`, offset: .25 }, { transform: `scale(${1 - .04 * f},${1 + .07 * f})`, offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  h?.animate([{ transform: 'none', easing: 'ease-out' }, { transform: GESTE[OBJETS[o]](alt), offset: Math.min(.4, 70 / D) }, { transform: GESTE[OBJETS[o]](alt), offset: Math.max(.45, 1 - 160 / Math.max(D, 260)) }, { transform: 'none' }], { duration: Math.max(D, 260) });
  b?.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1)', offset: .75 }, { transform: b.classList.contains('doux') ? 'scaleY(.86)' : 'scaleY(.28)' }], { duration: D });
  if (o === 7) s.querySelector('.halo').animate([{ opacity: .75 }, { opacity: 0 }], { duration: 500 }); if (o === 8) s.querySelector('.vapeur').animate([{ opacity: .9, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: Math.max(400, D) });
  if (o > 7 && v > .8 && grains.length < 60) { const r = p.getBoundingClientRect(), c = cv.getBoundingClientRect(); grain(r.x - c.x + r.width / 2 + alt * 16, r.y - c.y + 8, alt * 14, -52, 1, COULEUR[o >> 2], 17); }
}
function battement(b) {
  if (calme.matches) return; [...$('ciel').children].forEach((p, i) => { if (p.classList.contains('up') && (i + b) % 2 === 0) p.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.030,.95)', offset: .25 }, { transform: 'scale(.99,1.025)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); });
  const now = performance.now(); if (now > fete - 60 && now < feteFin) { gerbe(Math.random() * W, H * (.12 + Math.random() * .25), 26); places.forEach((p, i) => { if (p.firstChild && (i + b) % 2) p.firstChild.animate([{ transform: 'none' }, { transform: `translateY(-34px) rotate(${i % 2 ? 9 : -9}deg)`, easing: 'ease-in' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }); }
}
let avant = 0, dernier = 0;
function boucle(now) {
  const dt = Math.min(.05, (now - avant) / 1000); avant = now; const h = M.horloge(), F = M.file;
  for (let i = 0; i < F.length; i++) { const e = F[i]; if (e.t > h) continue; F.splice(i--, 1); if (h - e.t > .4 && !e.etat && !e.fin) continue; if (e.etat) { if (lecture) montrer(M.lireEtat(e.etat)); } else if (e.fin) { if (e.fin === lecture) { finLecture(); break; } } else if (e.bat != null) battement(e.bat); else chanter(e); }
  if (grains.length) {
    g.clearRect(0, 0, W, H); grains = grains.filter(p => p.v > 0 && p.y < H + 20);
    for (const p of grains) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k) { p.v -= dt * .9; p.x += Math.sin(p.v * 9) * .5; g.globalAlpha = Math.max(0, Math.min(1, p.v * 2)); g.fillStyle = '#2a1830'; g.font = `${p.s + 9}px Caprasimo,serif`; g.fillText('♪', p.x + 1.5, p.y + 1.5); g.fillStyle = p.f; g.fillText('♪', p.x, p.y); } else { p.vy += 330 * dt; p.vx *= .985; p.v -= dt * .5; p.a += p.r * dt; g.globalAlpha = 1; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.a * 2)); g.fillStyle = p.f; g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); g.restore(); } }
    g.globalAlpha = 1; if (!grains.length) g.clearRect(0, 0, W, H);
  }
  if (etat.o.some(x => x != null) || grains.length || F.length || lecture || enregistre) dernier = now; anime = now - dernier < 1500 ? requestAnimationFrame(boucle) : 0; if (!anime) M.arreter();
}
function reveil() { dernier = performance.now(); if (!anime) { avant = dernier; anime = requestAnimationFrame(boucle); } }

/* ---------- départ ---------- */
M.changer?.(save.amb); decor(save.amb); M.poser(texte(etat)); montrer(etat); compte();
if (etat.o.some(x => x != null)) { dire('Touche l’écran pour relancer la musique', 0); addEventListener('pointerup', function go() { removeEventListener('pointerup', go, true); if (M.enMarche()) return; M.reveiller(); M.repartir(); M.demarrer(); reveil(); repos(); }, true); }
document.addEventListener('pointerup', () => { if (document.visibilityState === 'visible' && anime) M.reveiller(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) M.dormir(); else if (anime) M.reveiller(); });
const recu = location.hash.length > 3 && decoder(location.hash.slice(1)); if (location.hash) history.replaceState(null, '', location.pathname);
if (recu) { $('recu-nom').textContent = `« ${recu.n} », ${duree(recu)}`; $('recu').showModal(); $('recu-joue').onclick = () => { if (!save.morceaux.some(m => coder(m) === coder(recu))) { save.morceaux.unshift(recu); save.morceaux.length = Math.min(20, save.morceaux.length); persist(); } lire(recu); }; }
document.addEventListener('dblclick', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
