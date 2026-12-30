import * as R from './regles.js';
import { QUARTIERS } from './quartiers.js';
import { FENETRES, HABITANTS, pignon } from './dessins.js';
import { save, persist, wipe } from './save.js';
import * as son from './audio.js';
import * as V from './vue.js';
const { S } = V, $ = id => document.getElementById(id), nb = v => Math.floor(v).toLocaleString('fr-FR'), fois = c => '×' + c.toLocaleString('fr-FR', { minimumFractionDigits: c < 1000 ? 2 : 0, maximumFractionDigits: c < 1000 ? 2 : 0 });
// repos : on choisit sa mise. vise : la grue balance un étage. chute, bascule, patatras, carillon, compagnons, toit, fete : ça bouge tout seul.
let phase = 'repos', t = null, genre = '', minuteurs = [], serie = 0, vuBourse = save.bourse;
const plus = (d, f) => minuteurs.push({ d, f });

/* ---------- panneau ---------- */
const dire = (txt, cl = '') => { const e = $('say'); if (e.textContent !== txt) e.textContent = txt; e.className = cl; };
const plafond = () => Math.min(QUARTIERS[save.quartier].max, save.bourse), choix = () => R.MISES.filter(m => m <= plafond());
function panneau() {
  const jeu = phase !== 'repos', q = QUARTIERS[save.quartier], l = choix(); if (!l.includes(save.mise)) save.mise = l.filter(m => m <= save.mise).pop() || l[0] || 10;
  $('miser').hidden = $('batir').hidden = jeu; $('niveau').hidden = $('encaisser').hidden = !jeu; $('coef').hidden = !t;
  $('rue').textContent = q.nom; $('mise').textContent = nb(save.mise); $('moins').disabled = l[0] === save.mise; $('plusse').disabled = l.at(-1) === save.mise;
  if (t) { $('encaisser').textContent = `Encaisser ${nb(R.gain(t))}`; $('encaisser').disabled = phase !== 'vise' || !t.n; }
  $('plaque').disabled = jeu;
}
function affiche(saute) { const e = $('coef'); e.className = ''; e.textContent = fois(R.coef(t)); if (saute) { void e.offsetWidth; e.className = 'saute'; } panneau(); }
function conseil() {
  if (genre === 'ancre') return dire('Étage à ancres : bien posé, il garde ton gain actuel même si tout tombe', 'special');
  if (genre === 'carillon') return dire('Étage carillon : bien posé, il multiplie le coefficient', 'special');
  if (genre === 'compagnons') return dire('Étage des compagnons : bien posé, trois étages gratuits', 'special');
  if (!t.n) return dire('Touche l’écran pour lâcher l’étage');
  if (R.equilibre(t.xs).r > .72) return dire('Ça penche ! Pose l’étage du côté de la bulle', 'perdu');
  dire(t.garde ? `${nb(t.mise * t.garde)} jetons déjà à l’abri` : t.n < 3 ? 'Encaisse quand tu veux, ou continue à monter' : `${t.n} étages`);
}

/* ---------- grue ---------- */
function arrive() {   // une grue entre avec l'étage suivant
  const s = serie++ % 2 ? 1 : -1; genre = R.tirage(t); const v = V.style(t.n + 1, genre);
  S.oiseaux.push({ x: S.camX + s * (V.bord() + 1), y: R.SOCLE, h: 1.5, face: -s, vx: -s, charge: v, entre: 0, s, phi: 0, d: serie }); phase = 'vise'; if (serie % 3 === 1) son.play('grue', { rate: .95 + Math.random() * .2 }); conseil(); affiche();
}
function vole(o, dt) {
  const x = o.x, A = Math.min(R.AMPLE, V.bord() - .5);
  if (o.sort) { o.sort += dt; o.vx += o.dir * dt * 9; o.x += o.vx * dt; o.y += dt * (1 + o.sort * 5); return Math.abs(o.x - S.camX) < V.bord() + 1.2; }
  if (o.charge === 'toit') { o.entre = Math.min(1, o.entre + dt / .8); const e = 1 - (1 - o.entre) ** 3, but = S.vues.at(-1) + V.vent(t.n); o.x = (S.camX + o.s * (V.bord() + 1)) * (1 - e) + but * e; const d = Math.max(0, (o.entre - .55) / .45); o.y = R.SOCLE + t.n * R.H + 1.1 * (1 - d * d); if (o.entre === 1) poseToit(o); }
  else if (o.entre < 1) { o.entre = Math.min(1, o.entre + dt / (t ? .5 : .9)); const e = 1 - (1 - o.entre) ** 2.4; o.x = S.camX + o.s * (V.bord() + 1 + (A - V.bord() - 1) * e); }
  else { o.phi += dt * (t ? R.allure(t.n) : 1.5); o.x = S.camX + o.s * A * Math.cos(o.phi); }
  o.vx = dt ? (o.x - x) / dt : 0; if (o.charge !== 'toit') { const y = V.sommet(t ? t.n : 0) + V.AILE; o.y += (y - o.y) * (o.vu ? Math.min(1, dt * 9) : 1); o.vu = 1; }
  return true;
}
function part(o) { o.charge = null; o.sort = .01; o.dir = Math.sign(o.vx) || o.face || 1; }
function lache() {
  if (phase !== 'vise') return; const o = S.oiseaux.find(o => o.charge && !o.sort); if (!o || o.entre < .75) return;
  phase = 'chute'; S.chute = { x: o.x, y0: o.y, y: o.y, t: 0, v: o.charge, k: genre }; part(o); son.play('lache'); panneau();
}
function tombe(dt) {
  const c = S.chute, bas = V.sommet(t.n); c.t += dt; c.y = c.y0 + (bas - c.y0) * Math.min(1, (c.t / R.CHUTE) ** 2); if (c.t >= R.CHUTE) { S.chute = null; pose(c); }
}
function pose(c) {
  const dx = c.x - S.vues.at(-1) - V.vent(t.n), y = V.sommet(t.n);
  S.styles.push(c.v); S.vues.push(c.x - V.vent(t.n));
  if (Math.abs(dx) > 1.02 && !c.auto) { R.poser(t, dx, c.k); S.vues.pop(); S.styles.pop(); S.corps.push(corps(c.x, y + R.H / 2, c.v, 0, -5, 0)); return ecroule(null); }
  const e = R.poser(t, dx, c.k, c.auto); S.choc = 1; V.poussiere(c.x, y, e.pile ? 10 : 6);
  if (e.chute) { son.play('pose'); son.play('grince', { after: .05 }); S.bascule = { j: e.chute.at, s: e.chute.side, x: S.vues[e.chute.at] + V.vent(e.chute.at) + e.chute.side * (e.chute.at ? .5 : .62), y: V.sommet(e.chute.at), a: 0, v: .5 }; phase = 'bascule'; dire('Oh non…', 'perdu'); return panneau(); }
  son.play('pose', { rate: .95 + Math.random() * .1 });
  if (e.pile) { V.etincelles(c.x, y); son.note(Math.min(14, t.serie + 2), .03); son.note(Math.min(16, t.serie + 4), .11); V.mot(t.serie > 1 ? `Pile ! ×${t.serie}` : 'Pile !', c.x, y + .95, '#ffc53a'); if (navigator.vibrate) navigator.vibrate(12); }
  emmenage(S.vues.length - 1, c.v[0]); V.cadre(t.n); if (t.n <= S.q.decor.length || t.n % 2 === 0) { V.leve(t.n); son.play('surgit', { after: .22 }); }
  if (S.record && t.n === S.record + 1) { V.mot('Record !', 0, y + 1.5, '#fffaf0', .32); V.confettis(0, y + 1, 40); }
  affiche(true); garde();
  if (c.auto) return;
  phase = 'pose'; panneau();
  if (c.k === 'ancre') { son.play('ancre', { after: .1 }); V.mot('Gain gardé !', c.x, y + 1.05); plus(.75, arrive); }
  else if (c.k === 'carillon') carillon();
  else if (c.k === 'compagnons') compagnons();
  else plus(.1, arrive);
}
const garde = () => { save.tour = t && t.n ? t : null; persist(); };
function emmenage(i, v, vite) { const l = FENETRES[v] || []; l.forEach((_, f) => { if ((i * 7 + f * 5) % 3 !== 0 || l.length === 1) S.habitants.push({ i, f, k: (i * 3 + f * 2) % HABITANTS.length, a: vite ? 2 : 0, d: vite ? 0 : .45 + f * .16 }); }); if (S.habitants.length > 60) S.habitants.splice(1, S.habitants.length - 60); }
function carillon() {
  phase = 'carillon'; const m = R.sonner(), e = $('coef'), l = [1.2, 1.5, 2, 3], fin = 9 + l.indexOf(m), tour = i => { e.className = 'sonne'; e.textContent = '×' + l[i % 4].toLocaleString('fr-FR') + ' ?'; son.play('cloche', { rate: [.75, .9, 1, 1.2][i % 4], vary: 0 }); if (i < fin - 1) return plus(.09 + i * .012, () => tour(i + 1)); plus(.3, () => { t.fois *= m; V.mot(`Carillon ×${m.toLocaleString('fr-FR')}`, 0, V.sommet(t.n) + .5, '#ffc53a', .28); V.confettis(S.vues.at(-1), V.sommet(t.n), 30); son.note(6); son.note(8, .1); son.note(10, .2); affiche(true); garde(); plus(.8, arrive); }); }; tour(0); panneau(); e.className = 'sonne';
}
function compagnons() {
  phase = 'compagnons'; V.mot('Au travail !', 0, V.sommet(t.n) + .6, '#fffaf0', .28); panneau();
  const un = i => { if (i === 3) return plus(.35, arrive); const x = S.vues.at(-1) + V.vent(t.n) + R.aplomb(t), y = V.sommet(t.n) + 2.4; son.play('marteau', { rate: 1 + i * .08 }); S.chute = { x, y0: y, y, t: 0, v: V.style(t.n + 1), k: '', auto: true }; plus(R.CHUTE + .2, () => un(i + 1)); }; plus(.55, () => un(0));
}

/* ---------- la tour s'écroule ---------- */
const corps = (x, y, v, vx, vy, vr) => ({ x, y, v, vx, vy, vr, r: 0 });
function bascule(dt) {
  const b = S.bascule; b.v += dt * (3 + b.a * 9); b.a += b.v * dt; if (b.a < .42) return;
  const c = Math.cos(b.a * b.s), s = Math.sin(b.a * b.s), n = S.vues.length - 1;
  for (let i = b.j + 1; i <= n; i++) { const dx = S.vues[i] + V.vent(i) - b.x, dy = R.SOCLE + (i - .5) * R.H - b.y, x = dx * c + dy * s, y = dy * c - dx * s, w = b.v * b.s * .8, k = corps(b.x + x, b.y + y, S.styles[i], y * w * .6 + (Math.random() - .5) * .8, -x * w * .6 + Math.random() * .6, w * .7 + (Math.random() - .5) * 2.4); k.r = b.a * b.s; S.corps.push(k); }
  S.habitants.filter(h => h.i > b.j).slice(-7).forEach((h, i) => { const y = R.SOCLE + (h.i - .5) * R.H; S.paras.push({ x: S.vues[h.i] + (h.f - 1) * .3 + (Math.random() - .5) * .8, y: y + .3, v: Math.max(.7, y / (2.2 + i * .25)), k: h.k, c: i % 3, t: -i * .05, pose: 0 }); });
  S.habitants = S.habitants.filter(h => h.i <= b.j); S.vues.length = S.styles.length = b.j + 1; S.bascule = null; son.play('tombe'); son.play('parapluie', { after: .25 }); ecroule(b);
}
function ecroule() {
  phase = 'patatras'; S.camVise = S.xVise = 0; if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
  const g = Math.floor(t.mise * t.garde + 1e-6), m = t.mise; recordDe(t); save.tour = null; save.bourse += g; persist();
  plus(1.5, () => { son.play(g ? 'caisse' : 'perdu'); fin(g ? `Patatras ! Les ancres ont gardé ${nb(g)} jetons` : `Patatras ! ${nb(m)} jetons perdus`, g ? 'gagne' : 'perdu'); }); dire('Patatras !', 'perdu'); panneau();
}
function chutes(dt) {
  S.corps = S.corps.filter(c => {
    c.vy -= 11 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
    if (c.y > .3 || c.vy > 0) return true; const f = S.q.f[c.v[1]] || S.q.f[0]; V.gravats(c.x, .1, 9, [f[0], f[1], f[2], f[3]]); V.poussiere(c.x, .05, 8, .7); S.secousse = Math.min(1, S.secousse + .5); son.play('pose', { rate: .7 + Math.random() * .3, min: .05 }); return false;
  });
}
function recordDe(t) { save.meilleur = Math.max(save.meilleur, R.coef(t)); save.record = Math.max(save.record, t.n); }

/* ---------- on pose le toit ---------- */
function encaisse() {
  if (phase !== 'vise' || !t.n) return; const o = S.oiseaux.find(o => o.charge && !o.sort); if (o) { o.dir = Math.sign(o.x) || 1; o.sort = .01; o.vx = o.dir * 2; }
  const g = R.gain(t); save.bourse += g; save.tour = null; recordDe(t); persist();   // la bourse est créditée tout de suite, même si on ferme le jeu pendant la fête
  phase = 'toit'; S.toit = { c: (t.n * 5 + 1) % 6, pose: false }; const s = serie++ % 2 ? 1 : -1; S.oiseaux.push({ x: s * 4, y: 99, face: -s, vx: -s, charge: 'toit', entre: 0, s, d: 0 }); son.play('grue'); dire('Le toit arrive !'); panneau();
}
function poseToit(o) {
  o.charge = null; S.toit.pose = true; S.choc = 1; S.fete = .01; part(o); phase = 'fete'; son.play('toit'); const x = S.vues.at(-1), y = V.sommet(t.n), g = R.gain(t); V.poussiere(x, y, 12); V.recule(t.n); plus(.3, () => { son.play('gagne'); son.play('caisse', { after: .5 }); });
  S.habitants.forEach((h, i) => { h.a = 0; h.d = .3 + h.i / t.n * .7; }); for (let i = 0; i < 3; i++) plus(.35 + i * .4, () => V.confettis(x, V.sommet(t.n) + .9, 45));
  dire(`+ ${nb(g)} jetons`, 'gagne'); plus(1.9, () => fin(`${t.n} étage${t.n > 1 ? 's' : ''}, ${fois(R.coef(t))} : + ${nb(g)} jetons`, 'gagne'));
}
function fin(txt, cl) {
  phase = 'repos'; let extra = ''; if (save.bourse < R.MISES[0]) { save.bourse = R.SECOURS; extra = ` La mairie t’offre ${R.SECOURS} jetons.`; persist(); }
  const suiv = QUARTIERS[save.ouverts]; if (suiv && save.bourse >= suiv.prix && cl === 'gagne') extra = ` Tu peux ouvrir ${suiv.nom} !`;
  dire(extra ? `${txt}. ${extra.trim()}` : txt, cl); $('batir').textContent = 'Rebâtir'; panneau();
}

/* ---------- début ---------- */
function table(tout) {   // rue vide, ou tour reprise
  Object.assign(S, { xVise: 0, q: QUARTIERS[save.quartier], t, vues: [0], styles: [0], oiseaux: [], chute: null, bascule: null, corps: [], habitants: [], paras: [], toit: null, record: save.record, fete: 0, zVise: 1, ampl: 0 }); minuteurs = [];
  document.querySelector('meta[name=theme-color]').content = S.q.ciel[2];
  emmenage(0, 'base', 1); V.cadre(t ? t.n : 0); if (tout) { S.decor = []; S.cam = S.camVise; S.camX = S.xVise; S.z = 1; }
}
function batir() {
  if (phase !== 'repos' || save.bourse < save.mise) return; son.wake(); son.play('jeton'); save.bourse -= save.mise; t = R.nouvelle(save.mise); serie = 0;
  const loin = S.decor.some(d => d.ciel); table(loin || S.decor.length > 1); V.leve(0); persist(); arrive(); $('jeu').focus({ preventScroll: true });
}
function reprend() {
  t = save.tour; if (t) { const ks = t.ks; table(true); S.vues = [...t.xs]; S.styles = ks.map((k, i) => i ? V.style(i, k) : 0); for (let i = Math.max(1, t.n - 12); i <= t.n; i++) emmenage(i, S.styles[i][0], 1); V.leve(t.n, true); arrive(); }
  else { phase = 'repos'; if (save.bourse < R.MISES[0]) { save.bourse = R.SECOURS; persist(); } table(true); V.leve(1); S.oiseaux = [{ x: -4, y: 0, face: 1, vx: 1, charge: V.style(1, ''), entre: 0, s: -1, phi: 0, d: 0 }]; dire('Choisis ta mise, puis bâtis le plus haut possible'); $('batir').textContent = 'Bâtir'; panneau(); }
}

/* ---------- quartiers ---------- */
function carte() {
  $('liste').innerHTML = QUARTIERS.map((q, i) => { const ouvert = i < save.ouverts, achat = i === save.ouverts && save.bourse >= q.prix; return `<button data-q="${i}" class="${i === save.quartier ? 'ici' : ouvert ? '' : achat ? 'achat' : 'ferme-encore'}" ${ouvert || achat ? '' : 'disabled'}><img alt="" src="data:image/svg+xml,${encodeURIComponent(pignon(i % 2, q.f[i % 2], q.nuit))}"><div><h3>${q.nom}</h3><span>Mise jusqu’à ${nb(q.max)}</span></div><b>${i === save.quartier ? 'Ici' : ouvert ? 'Y aller' : (achat ? 'Ouvrir : ' : '') + nb(q.prix)}</b></button>`; }).join('');
  $('records').textContent = save.record ? `Record : ${save.record} étage${save.record > 1 ? 's' : ''}, coefficient ${fois(save.meilleur)}.` : 'Gagne des jetons pour ouvrir de nouveaux quartiers et miser plus gros.';
  $('carte').showModal();
}
$('liste').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.q; if (i === save.ouverts) { save.bourse -= QUARTIERS[i].prix; save.ouverts++; son.play('gagne'); } save.quartier = i; persist(); $('carte').close(); t = null; S.q = QUARTIERS[i]; await V.prepare(); reprend();
};
$('plaque').onclick = () => { if (phase === 'repos') carte(); };
const cran = d => { const l = choix(), i = l.indexOf(save.mise) + d; if (l[i]) { save.mise = l[i]; persist(); son.wake(); son.play('jeton', { rate: 1 + i * .04 }); panneau(); } };
$('moins').onclick = () => cran(-1); $('plusse').onclick = () => cran(1); $('batir').onclick = batir; $('encaisser').onclick = encaisse;
$('jeu').addEventListener('pointerdown', () => { son.wake(); lache(); });
addEventListener('pointerup', () => son.wake());
$('jeu').addEventListener('keydown', e => { if (e.repeat) return; if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); son.wake(); phase === 'repos' ? batir() : lache(); } else if (e.key === 'e') encaisse(); });

/* ---------- réglages ---------- */
$('open-settings').onclick = () => { $('set-sound').checked = save.sound; $('set-music').checked = save.music; $('settings').showModal(); };
$('set-sound').onchange = $('set-music').onchange = () => { save.sound = $('set-sound').checked; save.music = $('set-music').checked; persist(); son.enable(save.sound, save.music); son.wake(); };
let sur = 0; $('wipe').onclick = () => { if (!sur) { sur = 1; $('wipe').textContent = 'Toucher encore pour tout effacer'; return; } wipe(); vuBourse = save.bourse; t = null; $('settings').close(); S.q = QUARTIERS[0]; V.prepare().then(reprend); };
$('settings').addEventListener('close', () => { sur = 0; $('wipe').textContent = 'Effacer ma progression'; });
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.ferme').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- boucle ---------- */
let avant = 0, bulle = 0, affichee = -1;
function pas(dt) {
  minuteurs = minuteurs.filter(m => { m.d -= dt; if (m.d <= 0) plusTard.push(m.f); return m.d > 0; }); while (plusTard.length) plusTard.shift()();
  if (phase === 'toit' || phase !== 'patatras') S.oiseaux = S.oiseaux.filter(o => vole(o, dt)); else S.oiseaux = S.oiseaux.filter(o => { if (!o.sort) part(o); return vole(o, dt); });
  if (S.chute) tombe(dt); if (S.bascule) bascule(dt); if (S.corps.length) chutes(dt);
}
const plusTard = [];
function image(now) {
  requestAnimationFrame(image); const dt = Math.min(.05, (now - avant) / 1000 || 0); avant = now;
  if (document.querySelector('dialog[open]')) return;   // le jeu attend pendant qu'un panneau est ouvert
  for (let r = dt; r > 0; r -= .0167) pas(Math.min(.0167, r));
  V.dessine(dt);
  if (vuBourse !== save.bourse && phase !== 'toit') { const d = save.bourse - vuBourse; vuBourse = Math.abs(d) < 2 ? save.bourse : vuBourse + d * Math.min(1, dt * 7); } const b = Math.round(vuBourse); if (b !== affichee) $('bourse').textContent = nb(affichee = b);
  if (t && phase !== 'repos') { let e = R.equilibre(t.xs), v = Math.min(1.05, e.r) * -e.side; if (S.corps.length) v = -1.05; bulle += (v - bulle) * Math.min(1, dt * 6); const w = $('niveau').clientWidth / 2 - 22; $('niveau').firstElementChild.style.transform = `translateX(${(bulle * w + (calmeBulle ? 0 : Math.sin(now / 420) * 2)).toFixed(1)}px)`; }
}
const calmeBulle = V.calme;
let retaille; addEventListener('resize', () => { clearTimeout(retaille); retaille = setTimeout(() => { if (V.taille()) { V.prepare(); if (phase === 'fete' || S.toit) V.recule(t.n); else V.cadre(t ? t.n : 0); S.decor = []; V.leve(t ? t.n : 1, true); } }, 80); });
document.addEventListener('visibilitychange', () => { if (document.hidden) son.sleep(); else son.wake(); });
S.q = QUARTIERS[save.quartier]; son.enable(save.sound, save.music); son.load();
panneau(); V.taille(); Promise.race([Promise.all([V.prepare(), document.fonts.load('700 20px Gorditas')]), new Promise(ok => setTimeout(ok, 4000))]).catch(() => { }).then(() => { $('load').remove(); reprend(); requestAnimationFrame(image); });
export const essai = { S, etat: () => ({ phase, t, genre }), lache, encaisse };
