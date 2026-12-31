import * as R from './regles.js';
import { QUARTIERS } from './quartiers.js';
import { FENETRES, HABITANTS, pignon, roue } from './dessins.js';
import { save, persist, wipe } from './save.js';
import * as son from './audio.js';
import * as V from './vue.js';
const { S } = V, $ = id => document.getElementById(id), nb = v => Math.floor(v).toLocaleString('fr-FR'), court = c => '×' + c.toLocaleString('fr-FR', { maximumFractionDigits: 2 }), fois = c => '×' + c.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// repos : on choisit sa mise. attente : on décide, bâtir encore ou encaisser. vise : la grue balance un étage.
// chute, bascule, patatras, temple, triple, toit, fete : ça bouge tout seul.
let phase = 'repos', t = null, minuteurs = [], serie = 0, vuBourse = save.bourse, neuf = false;
const plus = (d, f) => minuteurs.push({ d, f });

/* ---------- panneau ---------- */
const dire = (txt, cl = '') => { const e = $('say'); if (e.textContent !== txt) e.textContent = txt; e.className = cl; };
const plafond = () => Math.min(R.MAX, save.bourse);
const libre = () => phase === 'repos' || phase === 'fete';
function panneau() {
  const r = libre(), q = QUARTIERS[save.quartier]; if (r) save.mise = Math.max(R.MIN, Math.min(save.mise, plafond()));
  $('rue').textContent = q.nom; $('mise').textContent = nb(t && !r ? t.mise : save.mise); $('mise').className = $('mise').textContent.length > 7 ? 'long' : '';
  $('moins').disabled = !r || save.mise <= R.MIN; for (const id of ['plusse', 'double', 'tapis']) $(id).disabled = !r || save.mise >= plafond();
  $('encaisser').disabled = !(t?.n && (phase === 'attente' || phase === 'vise')); $('somme').textContent = t && !r ? nb(R.gain(t)) : '0';
  $('batir').disabled = !(r || phase === 'attente' || phase === 'vise'); $('plaque').disabled = !r; $('coef').hidden = !t;
  // Colonne : les cotes de la tour, ou les dernières parties entre deux tours
  const enCours = t && phase !== 'repos', l = enCours ? t.cs.slice(1).map((c, i) => [court(c), c < 1 ? 'bas' : '', t.ks[i + 1]]).reverse() : save.passe.map(c => [c ? court(c) : '×0', c < 1 ? 'bas' : '']);
  $('cotes-titre').textContent = enCours ? 'Résultats' : 'Parties'; $('cotes').hidden = !l.length || !!S.toit; $('colonne').innerHTML = l.slice(0, 5).map(([x, c, k], i) => `<li class="${c}${k ? ' bonus' : ''}${!i && neuf ? ' neuf' : ''}">${x}</li>`).join(''); neuf = false;
}
function affiche(saute) { const e = $('coef'); e.className = t.coef < 1 ? 'bas' : ''; e.textContent = fois(t.coef); if (saute) { void e.offsetWidth; e.classList.add('saute'); neuf = true; } panneau(); }

/* ---------- grue ---------- */
function arrive() {   // premier appui : une grue entre avec l'étage suivant
  const s = serie++ % 2 ? 1 : -1; S.oiseaux.push({ x: S.camX + s * (V.bord() + 1), y: R.SOCLE, face: -s, vx: -s, charge: V.style(t.n + 1, ''), entre: 0, s, phi: 0, d: serie }); phase = 'vise'; if (serie % 3 === 1) son.play('grue', { rate: .95 + Math.random() * .2 });
  dire(t.n < 2 && save.record < 4 ? 'Touche Bâtir quand l’étage passe au centre' : t.garde ? `${nb(t.mise * t.garde)} jetons gelés, à toi quoi qu’il arrive` : 'Vise le centre et touche Bâtir'); affiche();
}
function vole(o, dt) {
  const x = o.x, A = Math.min(R.AMPLE, V.bord() - .5);
  if (o.sort) { o.sort += dt; o.vx += o.dir * dt * 9; o.x += o.vx * dt; o.y += dt * (1 + o.sort * 5); return Math.abs(o.x - S.camX) < V.bord() + 1.2; }
  if (o.charge === 'toit') { o.entre = Math.min(1, o.entre + dt / .7); const e = 1 - (1 - o.entre) ** 3, but = S.vues.at(-1) + V.vent(t.n); o.x = (S.camX + o.s * (V.bord() + 1)) * (1 - e) + but * e; const d = Math.max(0, (o.entre - .55) / .45); o.y = R.SOCLE + t.n * R.H + 1.1 * (1 - d * d); if (o.entre === 1) poseToit(o); }
  else if (o.entre < 1) { o.entre = Math.min(1, o.entre + dt / (t ? .45 : .9)); const e = 1 - (1 - o.entre) ** 2.4; o.x = S.camX + o.s * (V.bord() + 1 + (A - V.bord() - 1) * e); }
  else { o.phi += dt * (t ? R.allure(t.n) : 1.5); o.x = S.camX + o.s * A * Math.cos(o.phi); }
  o.vx = dt ? (o.x - x) / dt : 0; if (o.charge !== 'toit') { const y = V.sommet(t ? t.n : 0) + V.AILE; o.y += (y - o.y) * (o.vu ? Math.min(1, dt * 9) : 1); o.vu = 1; }
  return true;
}
function part(o) { o.charge = null; o.sort = .01; o.dir = Math.sign(o.vx) || o.face || 1; }
function lache() {   // second appui
  if (phase !== 'vise') return; const o = S.oiseaux.find(o => o.charge && !o.sort); if (!o || o.entre < .85) return;
  const dx = o.x - S.vues.at(-1) - V.vent(t.n), rate = Math.random() < R.risque(t.n, R.justesse(dx));
  phase = 'chute'; S.chute = { x: o.x, x0: o.x, y0: o.y, y: o.y, t: 0, v: o.charge, vent: rate && Math.abs(dx) < R.BORD ? (Math.sign(dx) || 1) * (R.BORD + .22 - Math.abs(dx)) : 0 }; part(o); son.play('lache'); if (S.chute.vent) { S.rafale = { t: 0, s: Math.sign(S.chute.vent) }; son.play('vent'); } panneau();
}
function tombe(dt) {
  const c = S.chute, bas = V.sommet(t.n); c.t += dt; const q = Math.min(1, c.t / R.CHUTE); c.y = c.y0 + (bas - c.y0) * q * q; c.x = c.x0 + (c.vent || 0) * q * q; c.r = (c.vent || 0) * q * .22; if (q === 1) { S.chute = null; pose(c); }
}
function pose(c) {
  const dx = c.x - S.vues.at(-1) - V.vent(t.n), y = V.sommet(t.n), s = Math.sign(dx) || 1;
  if (Math.abs(dx) >= R.BORD) {   // à côté : l'étage glisse et entraîne le haut de la tour
    if (Math.abs(dx) > 1.02) { S.corps.push(corps(c.x, y + R.H / 2, c.v, 0, -5, s)); return ecroule(); }
    S.styles.push(c.v); S.vues.push(c.x - V.vent(t.n)); const j = Math.max(0, t.n - (t.n > 1 ? 1 + Math.floor(Math.random() * Math.min(3, t.n - 1)) : 0));
    son.play('pose'); son.play('grince', { after: .05 }); S.choc = 1; S.bascule = { j, s, x: S.vues[j] + V.vent(j) + s * (j ? .5 : .62), y: V.sommet(j), a: 0, v: 1.1 }; phase = 'bascule'; dire(c.vent ? 'Un coup de vent !' : 'À côté !', 'perdu'); return panneau();
  }
  const pile = Math.abs(dx) <= R.PILE, k = c.offert ? '' : R.bonus(t), cote = c.offert ? R.offert() : R.cote(t.n, R.justesse(dx)); R.poser(t, pile ? 0 : dx, cote, k);
  S.styles.push(k ? [k, 0] : c.v); S.vues.push(c.x - V.vent(t.n)); S.choc = 1; V.poussiere(c.x, y, pile ? 10 : 6); son.play('pose', { rate: .95 + Math.random() * .1 });
  if (pile && !c.offert) { V.etincelles(c.x, y); navigator.vibrate?.(12); }
  son.note(Math.max(0, Math.min(14, Math.round(4 + Math.log2(t.coef) * 2.2))), .04); V.mot(court(cote), c.x, y + 1, cote < 1 ? '#ffb3a6' : cote >= 1.5 ? '#ffc53a' : '#fffaf0', cote >= 1.5 ? .36 : .29);
  emmenage(S.vues.length - 1, S.styles.at(-1)[0]); V.cadre(t.n); if (t.n <= S.q.decor.length || t.n % 2 === 0) { V.leve(t.n); son.play('surgit', { after: .22 }); }
  if (S.record && t.n === S.record + 1) { V.mot('Record !', c.x, y + 1.5, '#fffaf0', .32); V.confettis(c.x, y + 1, 40); }
  phase = 'pose'; affiche(true); garde(); if (c.offert) return;
  if (k) { V.etincelles(c.x, y + R.H / 2); V.etincelles(c.x, y + R.H); }
  if (k === 'gel') { son.play('gel'); V.mot('Gain gelé !', c.x, y + 1.45, '#bfeaf8', .3); dire(`Étage gelé : ${nb(R.gain(t))} jetons à toi quoi qu’il arrive`, 'special'); plus(.9, suite); }
  else if (k === 'temple') plus(.35, temple); else if (k === 'triple') triple(); else plus(.12, suite);
}
function suite() {
  if (t.coef >= R.PLAFOND) { phase = 'attente'; dire('×100 ! Le maximum est atteint', 'gagne'); return encaisse(); }
  phase = 'attente'; if (!t.ks.at(-1)) dire(t.coef < 1 ? 'Sous ×1 : bâtis encore pour remonter' : t.n === 1 ? 'Bâtis encore, ou encaisse' : `${t.n} étages. Encore un ?`); panneau();
}
const garde = () => { save.tour = t && t.n ? t : null; persist(); };
function emmenage(i, v, vite) { const l = FENETRES[v] || []; l.forEach((_, f) => { if ((i * 7 + f * 5) % 3 !== 0 || l.length === 1) S.habitants.push({ i, f, k: (i * 3 + f * 2) % HABITANTS.length, a: vite ? 2 : 0, d: vite ? 0 : .45 + f * .16 }); }); if (S.habitants.length > 60) S.habitants.splice(1, S.habitants.length - 60); }

/* ---------- étages bonus ---------- */
function temple() {
  phase = 'temple'; const s = R.tourne(), m = R.ROUE[s], pas = 360 / R.ROUE.length, but = 360 * 5 - s * pas + (Math.random() - .5) * pas * .7, d = 3.4, e = $('disque'); dire('Étage temple : la roue tourne !', 'special'); panneau();
  // Le résultat est acquis dès maintenant, même si on ferme le jeu pendant que la roue tourne
  const avant = t.coef; m ? R.multiplie(t, m) : R.gele(t); garde(); const apres = t.coef; t.coef = avant;
  e.innerHTML = roue(R.ROUE); $('roue').hidden = false; let vu = 0; S.roue = q => { const a = but * (1 - (1 - q) ** 3), c = Math.floor((a + pas / 2) / pas); e.firstElementChild.style.transform = `rotate(${a}deg)`; if (c !== vu) { vu = c; son.play('cloche', { rate: 1.3 - q * .35, vary: 0, vol: .7, min: .04 }); } }; S.roueT = 0; S.roueD = d;
  plus(d + .45, () => { S.roue = null; t.coef = apres; const x = S.vues.at(-1), y = V.sommet(t.n); V.mot(m ? court(m) : 'Gain gelé !', x, y + .7, m ? '#ffc53a' : '#bfeaf8', .42); V.confettis(x, y, 40); son.note(6); son.note(8, .1); son.note(10, .2); if (!m) son.play('gel'); dire(m ? `Le temple multiplie ton gain par ${m.toLocaleString('fr-FR')}` : `Le temple gèle ${nb(R.gain(t))} jetons pour toi`, 'special'); affiche(true); plus(.7, () => { $('roue').hidden = true; suite(); }); });
}
function triple() {
  phase = 'triple'; V.mot('Trois d’un coup !', S.vues.at(-1), V.sommet(t.n) + .9, '#ffc53a', .28); dire('Trois étages offerts, à ×1 ou plus', 'special'); panneau();
  const un = i => { if (i === 3) return plus(.3, suite); const m = t.xs.reduce((a, x) => a + x, 0) / t.xs.length, x = S.vues.at(-1) + V.vent(t.n) + Math.max(-.1, Math.min(.1, m - t.xs.at(-1))), y = V.sommet(t.n) + 2.4; son.play('marteau', { rate: 1 + i * .08 }); S.chute = { x, x0: x, y0: y, y, t: 0, v: V.style(t.n + 1), offert: true }; plus(R.CHUTE + .22, () => un(i + 1)); }; plus(.6, () => un(0));
}

/* ---------- la tour s'écroule ---------- */
const corps = (x, y, v, vx, vy, vr) => ({ x, y, v, vx, vy, vr, r: 0 });
function bascule(dt) {
  const b = S.bascule; b.v += dt * (3 + b.a * 9); b.a += b.v * dt; if (b.a < .42) return;
  const c = Math.cos(b.a * b.s), s = Math.sin(b.a * b.s), n = S.vues.length - 1;
  for (let i = b.j + 1; i <= n; i++) { const dx = S.vues[i] + V.vent(i) - b.x, dy = R.SOCLE + (i - .5) * R.H - b.y, x = dx * c + dy * s, y = dy * c - dx * s, w = b.v * b.s * .8, k = corps(b.x + x, b.y + y, S.styles[i], y * w * .6 + (Math.random() - .5) * .8, -x * w * .6 + Math.random() * .6, w * .7 + (Math.random() - .5) * 2.4); k.r = b.a * b.s; S.corps.push(k); }
  S.habitants.filter(h => h.i > b.j).slice(-7).forEach((h, i) => { const y = R.SOCLE + (h.i - .5) * R.H; S.paras.push({ x: S.vues[h.i] + (h.f - 1) * .3 + (Math.random() - .5) * .8, y: y + .3, v: Math.max(.7, y / (2.2 + i * .25)), k: h.k, c: i % 3, t: -i * .05, pose: 0 }); });
  S.habitants = S.habitants.filter(h => h.i <= b.j); S.vues.length = S.styles.length = b.j + 1; S.bascule = null; son.play('parapluie', { after: .25 }); ecroule();
}
function ecroule() {
  phase = 'patatras'; son.play('tombe'); S.camVise = 0; S.xVise = 0; navigator.vibrate?.([30, 40, 60]);
  const g = R.gain(t, t.garde), m = t.mise; $('coef').textContent = g ? fois(t.garde) : '×0'; $('coef').className = g ? '' : 'bas'; note(t.garde); save.tour = null; save.bourse += g; persist();
  plus(1.3, () => { son.play(g ? 'caisse' : 'perdu'); fin(g ? `La tour est tombée, mais ${nb(g)} jetons étaient gelés` : `La tour est tombée : ${nb(m)} jetons perdus`, g ? 'gagne' : 'perdu'); }); panneau();
}
function chutes(dt) {
  S.corps = S.corps.filter(c => {
    c.vy -= 11 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
    if (c.y > .3 || c.vy > 0) return true; const f = S.q.f[c.v[1]] || S.q.f[0]; V.gravats(c.x, .1, 9, [f[0], f[1], f[2], f[3]]); V.poussiere(c.x, .05, 8, .7); S.secousse = Math.min(1, S.secousse + .5); son.play('pose', { rate: .7 + Math.random() * .3, min: .05 }); return false;
  });
}
/** Fin de partie : records et historique. */
function note(c) { save.meilleur = Math.max(save.meilleur, c); save.record = Math.max(save.record, t.n); save.passe = [c, ...save.passe].slice(0, 12); }

/* ---------- encaisser : on pose le toit ---------- */
function encaisse() {
  if (!t?.n || (phase !== 'vise' && phase !== 'attente')) return; const o = S.oiseaux.find(o => o.charge && !o.sort); if (o) { o.dir = Math.sign(o.x - S.camX) || 1; o.sort = .01; o.vx = o.dir * 2; }
  const g = R.gain(t); save.bourse += g; save.tour = null; note(t.coef); persist();   // la bourse est créditée tout de suite, même si on ferme le jeu pendant la fête
  $('gagne').textContent = `Tu ${g > t.mise ? 'gagnes' : 'récupères'} ${nb(g)}`; $('gagne').hidden = false; son.play('caisse');
  phase = 'toit'; S.toit = { c: (t.n * 5 + 1) % 6, pose: false }; const s = serie++ % 2 ? 1 : -1; S.oiseaux.push({ x: S.camX + s * 4, y: 99, face: -s, vx: -s, charge: 'toit', entre: 0, s, d: 0 }); dire(`${nb(t.mise)} × ${t.coef.toLocaleString('fr-FR')} = ${nb(g)} jetons`, 'gagne'); panneau();
}
function poseToit(o) {
  o.charge = null; S.toit.pose = true; S.choc = 1; S.fete = .01; part(o); son.play('toit'); const x = S.vues.at(-1), y = V.sommet(t.n); V.poussiere(x, y, 12); V.recule(t.n); plus(.3, () => t.coef > 1 && son.play('gagne'));
  S.habitants.forEach(h => { h.a = 0; h.d = .3 + h.i / t.n * .7; }); for (let i = 0; i < (t.coef > 1 ? 3 : 0); i++) plus(.35 + i * .4, () => V.confettis(x, V.sommet(t.n) + .9, 45));
  phase = 'fete'; panneau();   // on peut déjà rejouer pendant la fête
  plus(1.9, () => fin($('say').textContent, 'gagne'));
}
function fin(txt, cl) {
  phase = 'repos'; let extra = ''; if (save.bourse < R.MIN) { save.bourse = R.SECOURS; extra = `La mairie t’offre ${R.SECOURS} jetons.`; persist(); }
  const suiv = QUARTIERS[save.ouverts]; if (suiv && save.bourse >= suiv.prix && cl === 'gagne') extra = `Tu peux ouvrir ${suiv.nom} !`;
  dire(extra ? `${txt}. ${extra}` : txt, cl); panneau();
}

/* ---------- début ---------- */
function table(tout) {   // rue vide, ou tour reprise
  Object.assign(S, { xVise: 0, q: QUARTIERS[save.quartier], t, vues: [0], styles: [0], oiseaux: [], chute: null, bascule: null, corps: [], habitants: [], paras: [], toit: null, record: save.record, fete: 0, zVise: 1, ampl: 0, rafale: null, roue: null }); minuteurs = []; $('roue').hidden = $('gagne').hidden = true;
  document.querySelector('meta[name=theme-color]').content = S.q.ciel[2];
  emmenage(0, 'base', 1); V.cadre(t ? t.n : 0); if (tout) { S.decor = []; S.cam = S.camVise; S.camX = S.xVise; S.z = 1; }
}
function mise() {
  if (save.bourse < save.mise) return; son.play('jeton'); save.bourse -= save.mise; t = R.nouvelle(save.mise); serie = 0;
  table(S.decor.length > 1); V.leve(0); persist(); arrive();
}
function batir() { son.wake(); if (libre()) mise(); else if (phase === 'attente') arrive(); else lache(); }
function reprend() {
  t = save.tour; if (t) { table(true); S.vues = [...t.xs]; S.styles = t.ks.map((k, i) => i ? V.style(i, k) : 0); for (let i = Math.max(1, t.n - 12); i <= t.n; i++) emmenage(i, S.styles[i][0], 1); V.leve(t.n, true); affiche(); suite(); }
  else { phase = 'repos'; if (save.bourse < R.MIN) { save.bourse = R.SECOURS; persist(); } table(true); V.leve(1); S.oiseaux = [{ x: -4, y: 0, face: 1, vx: 1, charge: V.style(1, ''), entre: 0, s: -1, phi: 0, d: 0 }]; dire('Choisis ta mise et touche Bâtir'); panneau(); }
}

/* ---------- quartiers ---------- */
function carte() {
  $('liste').innerHTML = QUARTIERS.map((q, i) => { const ouvert = i < save.ouverts, achat = i === save.ouverts && save.bourse >= q.prix; return `<button data-q="${i}" class="${i === save.quartier ? 'ici' : ouvert ? '' : achat ? 'achat' : 'ferme-encore'}" ${ouvert || achat ? '' : 'disabled'}><img alt="" src="data:image/svg+xml,${encodeURIComponent(pignon(i % 2, q.f[i % 2], q.nuit))}"><div><h3>${q.nom}</h3></div><b>${i === save.quartier ? 'Ici' : ouvert ? 'Y aller' : (achat ? 'Ouvrir : ' : '') + nb(q.prix)}</b></button>`; }).join('');
  $('records').textContent = save.record ? `Record : ${save.record} étage${save.record > 1 ? 's' : ''}, coefficient ${fois(save.meilleur)}.` : 'Gagne des jetons pour ouvrir de nouveaux quartiers.';
  $('carte').showModal();
}
$('liste').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.q; if (i === save.ouverts) { save.bourse -= QUARTIERS[i].prix; save.ouverts++; son.play('gagne'); } save.quartier = i; persist(); $('carte').close(); t = null; S.q = QUARTIERS[i]; await V.prepare(); reprend();
};
$('plaque').onclick = () => { if (libre()) carte(); };
const miser = v => { save.mise = Math.max(R.MIN, Math.min(v, plafond())); persist(); son.wake(); son.play('jeton', { rate: 1 + Math.min(.6, Math.log10(save.mise) * .08) }); panneau(); };
$('moins').onclick = () => miser(R.MISES.filter(m => m < save.mise).pop() || R.MIN); $('plusse').onclick = () => miser(R.MISES.find(m => m > save.mise) || R.MAX); $('double').onclick = () => miser(save.mise * 2); $('tapis').onclick = () => miser(save.bourse);
// Bâtir réagit dès que le doigt se pose, pour viser juste ; le clic ne sert plus qu'au clavier
$('batir').addEventListener('pointerdown', e => { if (e.button) return; batir(); }); $('batir').addEventListener('click', e => { if (!e.detail) batir(); }); $('encaisser').onclick = encaisse;
$('jeu').addEventListener('pointerdown', () => { son.wake(); if (phase === 'attente' || phase === 'vise') batir(); });
addEventListener('pointerup', () => son.wake());
$('jeu').addEventListener('keydown', e => { if (e.repeat) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); batir(); } else if (e.key === 'e') encaisse(); });

/* ---------- réglages ---------- */
$('open-settings').onclick = () => { $('set-sound').checked = save.sound; $('set-music').checked = save.music; $('settings').showModal(); };
$('set-sound').onchange = $('set-music').onchange = () => { save.sound = $('set-sound').checked; save.music = $('set-music').checked; persist(); son.enable(save.sound, save.music); son.wake(); };
let sur = 0; $('wipe').onclick = () => { if (!sur) { sur = 1; $('wipe').textContent = 'Toucher encore pour tout effacer'; return; } wipe(); vuBourse = save.bourse; t = null; $('settings').close(); S.q = QUARTIERS[0]; V.prepare().then(reprend); };
$('settings').addEventListener('close', () => { sur = 0; $('wipe').textContent = 'Effacer ma progression'; });
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.ferme').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- boucle ---------- */
let avant = 0, affichee = -1; const plusTard = [];
function pas(dt) {
  minuteurs = minuteurs.filter(m => { m.d -= dt; if (m.d <= 0) plusTard.push(m.f); return m.d > 0; }); while (plusTard.length) plusTard.shift()();
  if (S.roue) { S.roueT += dt; S.roue(Math.min(1, S.roueT / S.roueD)); }
  S.oiseaux = S.oiseaux.filter(o => { if (phase === 'patatras' && !o.sort) part(o); return vole(o, dt); });
  if (S.chute) tombe(dt); if (S.bascule) bascule(dt); if (S.corps.length) chutes(dt);
}
function image(now) {
  requestAnimationFrame(image); const dt = Math.min(.05, (now - avant) / 1000 || 0); avant = now;
  if (document.querySelector('dialog[open]')) return;   // le jeu attend pendant qu'un panneau est ouvert
  for (let r = dt; r > 0; r -= .0167) pas(Math.min(.0167, r));
  V.dessine(dt);
  if (vuBourse !== save.bourse) { const d = save.bourse - vuBourse; vuBourse = Math.abs(d) < 2 ? save.bourse : vuBourse + d * Math.min(1, dt * 7); } const b = Math.round(vuBourse); if (b !== affichee) $('bourse').textContent = nb(affichee = b);
}
let retaille; addEventListener('resize', () => { clearTimeout(retaille); retaille = setTimeout(() => { if (V.taille()) { V.prepare(); if (S.toit) V.recule(t.n); else V.cadre(t ? t.n : 0); S.decor = []; V.leve(t ? t.n : 1, true); } }, 80); });
document.addEventListener('visibilitychange', () => { if (document.hidden) son.sleep(); else son.wake(); });
S.q = QUARTIERS[save.quartier]; son.enable(save.sound, save.music); son.load();
panneau(); V.taille(); Promise.race([Promise.all([V.prepare(), document.fonts.load('700 20px Gorditas')]), new Promise(ok => setTimeout(ok, 4000))]).catch(() => { }).then(() => { $('load').remove(); reprend(); requestAnimationFrame(image); });
export const essai = { S, etat: () => ({ phase, t }), batir, encaisse };
