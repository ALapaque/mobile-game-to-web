// Une partie où chacun joue sur son téléphone. L'état S est un objet simple, enregistrable en JSON ; ce code tourne sur le serveur (api/loup.js).
// Chaque étape a une heure de départ et une liste de repères [ms, geste, …] : tous les téléphones jouent la même scène au même moment.
// Secrets : la nuit, tout le monde répond à une question en même temps. Ni la voix, ni la durée, ni le nombre de réponses ne désignent un rôle.
import * as R from '../../entre-chien-et-loup/js/regles.js';
import { CONTES, PHRASES, prenom, toutes, scene } from './recits.js';
import DUREES from './durees.js';
import { NUIT, NUIT2, VOTE, TIR, CARTES } from './temps.js';
export const PLACES = R.MAX, SONS = true;   // SONS : le serveur garde les prénoms enregistrés au micro
const SILENCES = Object.fromEntries(Object.entries(toutes()).map(([k, t]) => [k, Object.values(scene(t).sons).reduce((a, s) => a + s[1] * 1000 + 150, 0)]));
/** Le temps que prend une réplique, silences et prénom compris, en ms. */
export const duree = (cle, nom, son) => (DUREES[cle] || 3) * 1000 + (SILENCES[cle] || 0) + (nom == null ? 0 : 1500 + (son || (DUREES[prenom(nom)] || DUREES['inconnu.0'] || 3) * 1000));
const hasard = (a, b) => a + Math.random() * (b - a), pris = l => l[Math.floor(Math.random() * l.length)];
const variante = (S, k) => { const n = PHRASES[k].length; let i = Math.floor(Math.random() * n); if (n > 1 && S.dits[k] === i) i = (i + 1) % n; S.dits[k] = i; return `${k}.${i}`; };
export const propre = (nom, av) => ({ nom: String(nom ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12) || 'Joueur', av: Number.isInteger(av) && av >= 0 && av < 16 ? av : 0 });

export const creer = () => ({ v: 1, k: 0, s: 0, phase: 'salon', t0: 0, du: 0, gel: null, p: [], file: [], r: { ...R.conseil(R.MIN), auto: true, revele: true, amoureux: false, debat: 0 }, contes: [], dits: {}, g: null, e: {}, pick: {}, fait: [], notes: [], partis: [] });
const enJeu = S => S.g && !['salon', 'fin'].includes(S.phase), ici = p => p.j && p.on, chef = S => { const i = S.p.findIndex(p => p.j === S.tete && ici(p)); return i >= 0 ? i : S.p.findIndex(ici); };   // S.tete : qui a créé le village, quelle que soit sa place dans la liste
function regle(S) { const n = Math.max(R.MIN, S.p.length); Object.assign(S.r, S.r.auto ? R.conseil(n) : R.borne(n, S.r.loups, S.r.speciaux)); }
function assoit(S, j, q) {
  let av = q.av; while (S.p.some(p => p.av === av)) av = (av + 1) % 16; let nom = q.nom; for (let i = 2; S.p.some(p => p.nom.toLowerCase() === nom.toLowerCase()); i++) nom = `${q.nom.slice(0, 10)} ${i}`;
  S.tete ??= j; S.p.push({ j, nom, av, on: true, off: 0, v: 0 }); regle(S);
}
/** Rend false si le village est complet. Qui arrive en pleine partie attend la suivante. */
export function entrer(S, j, nom, av, now) {
  const q = propre(nom, av), i = S.p.findIndex(p => p.j === j); S.k++; if (i >= 0) { presence(S, j, true, now); return true; }
  const f = S.file.find(x => x.j === j); if (f) { f.on = true; return true; } if (S.p.length + S.file.length >= PLACES) { S.k--; return false; }
  if (enJeu(S) || S.phase === 'fin') S.file.push({ j, ...q, on: true }); else assoit(S, j, q); return true;
}
export function presence(S, j, on, now) {
  const f = S.file.find(x => x.j === j); if (f) { f.on = on; S.k++; return; } const p = S.p.find(q => q.j === j); if (!p || p.on === on) return; S.k++; p.on = on; p.off = on ? 0 : now;
  if (!S.p.some(ici)) { if (enJeu(S) && !S.gel) geler(S, now, true); } else if (on && S.gel?.auto) degeler(S, now); else complet(S, now);
}
export function partir(S, j, now) {
  S.k++; S.file = S.file.filter(f => f.j !== j); const i = S.p.findIndex(p => p.j === j); if (i >= 0) sortir(S, i, now);
}
function sortir(S, i, now) {
  const p = S.p[i]; if (!enJeu(S)) { if (S.phase === 'fin') { p.j = null; p.on = false; } else { S.p.splice(i, 1); regle(S); } return; }
  p.j = null; p.on = false; if (R.vivant(S.g, i) && !S.partis.includes(i)) S.partis.push(i); if (!S.p.some(ici)) { if (!S.gel) geler(S, now, true); } else complet(S, now);
}
function geler(S, now, auto) { S.gel = { reste: S.du ? Math.max(300, S.du - now) : 0, ecoule: now - S.t0, auto: !!auto }; S.du = 0; }
function degeler(S, now) { const g = S.gel; S.gel = null; S.t0 = now - g.ecoule; S.du = g.reste ? now + g.reste : 0; }

/* ---------- les étapes ---------- */
/** Une scène : on pose les repères l'un après l'autre, et l'étape dure jusqu'au dernier. */
class Scene {
  constructor(S) { this.S = S; this.t = 0; this.l = []; }
  attend(ms) { this.t += ms; return this; }
  pose(...x) { this.l.push([Math.round(this.t), ...x]); return this; }
  dit(cle, qui) { this.pose('dit', cle, ...(qui == null ? [] : [qui])); this.t += duree(cle, ...(qui == null ? [] : [this.S.p[qui].nom, this.S.p[qui].son?.[1]])) + 350; return this; }
}
function etape(S, phase, now, sc, e = {}, du) { S.s++; S.k++; S.phase = phase; S.t0 = now; S.pick = {}; S.fait = []; S.e = { ...e, l: sc?.l || [], parle: Math.round(sc?.t || 0) }; S.du = du === undefined ? now + Math.round(sc.t) : du ? now + Math.round((sc?.t || 0) + du) : 0; }
const conte = S => CONTES.find(c => c.id === S.g.conte), sc = S => new Scene(S);
function lancer(S, now) {
  S.p = S.p.filter(p => p.j); for (const f of S.file.splice(0)) if (f.on && S.p.length < PLACES) assoit(S, f.j, f); regle(S); if (S.p.length < R.MIN) return salon(S);
  const l = CONTES.map(c => c.id), neufs = l.filter(c => !S.contes.includes(c)), c = pris(neufs.length ? neufs : l.filter(c => c !== S.contes.at(-1))); S.contes = [...(neufs.length ? S.contes : []), c];
  S.g = R.creer(S.p.length, S.r, c); S.notes = []; S.partis = []; etape(S, 'cartes', now, sc(S).attend(700).dit('t_secret.0'), {}, CARTES); return true;
}
function salon(S) { S.p = S.p.filter(p => p.j); for (const f of S.file.splice(0)) if (S.p.length < PLACES) assoit(S, f.j, f); regle(S); S.g = null; S.s++; S.k++; S.phase = 'salon'; S.e = {}; S.du = 0; S.gel = null; return true; }
function raconter(S, now) { const c = conte(S), a = sc(S).pose('page').attend(3000); c.intro.forEach((_, i) => { a.pose('plan', i).dit(`${c.id}.intro.${i}`).attend(900); }); etape(S, 'conte', now, a); }
function nuit(S, now) { const g = S.g; R.debutNuit(g); etape(S, 'nuit', now, sc(S).attend(1200).pose('hurle').attend(3200).pose('couche').dit(`${g.conte}.nuits.${(g.nuit - 1) % 4}`).attend(600).dit(variante(S, 't_appel'))); }
// La deuxième question n'existe que si l'herboriste peut encore être là, aux yeux du village
const deuxTours = g => g.roles.includes('herboriste') && (!g.revele || R.tient(g, 'herboriste').length > 0);
function question(S, tour, now) { S.notes[tour === 1 ? S.notes.length : S.notes.length - 1] ||= {}; etape(S, 'agir', now, null, { tour }, tour === 1 ? NUIT : NUIT2); }
const roleNuit = (S, i) => { const r = S.g.roles[i]; return S.e.tour === 2 ? (r === 'herboriste' ? r : 'honnete') : ['loup', 'voyante', 'berger'].includes(r) ? r : 'carnet'; };
function ciblesNuit(S, i) { const g = S.g, r = roleNuit(S, i); return ['carnet', 'honnete'].includes(r) ? R.vivants(g).filter(x => x !== i) : R.cibles(g, r); }
const attendus = S => S.g ? R.vivants(S.g).filter(i => ici(S.p[i])) : [];
/** Tout le monde a répondu : l'étape se termine, avec un délai qui ne dit rien de qui a fini le dernier. */
function complet(S, now) {
  if (S.gel || !S.g) return; const la = attendus(S), tous = la.length > 0 && la.every(i => S.fait.includes(i)), bientot = ms => Math.min(S.du || Infinity, Math.max(now + ms, S.t0 + S.e.parle));   // jamais avant la fin de la phrase
  if (S.phase === 'agir' && tous) S.du = Math.min(S.du, now + hasard(5000, 7500)); else if (S.phase === 'vote' && tous) S.du = bientot(1200); else if (S.phase === 'debat' && la.length && S.fait.filter(i => la.includes(i)).length * 2 > la.length) S.du = bientot(1200);
  else if (S.phase === 'cartes' && S.p.every((p, i) => !ici(p) || S.fait.includes(i))) S.du = bientot(800);
}
function releve(S) {   // ce que la nuit retient de chaque réponse
  const g = S.g, v = R.vivants(g);
  if (S.e.tour === 2) { const h = v.find(i => g.roles[i] === 'herboriste'); if (h != null && S.fait.includes(h)) { g.choix.poison = S.pick[h] ?? null; g.choix.soin = !!S.soin; } S.soin = false; return; }
  const voix = {}; for (const i of v) { const x = S.pick[i]; if (x == null) continue; const r = g.roles[i]; if (r === 'loup') voix[x] = (voix[x] || 0) + (S.fait.includes(i) ? 1.01 : 1); else if (r === 'berger') g.choix[r] = x; else if (r === 'voyante') g.choix[r] = x; else S.notes.at(-1)[i] = x; }
  const m = Math.max(0, ...Object.values(voix)); if (m) g.choix.loup = +pris(Object.keys(voix).filter(x => voix[x] === m));
}
function partants(S) { const g = S.g; for (const i of S.partis.splice(0)) if (R.vivant(g, i) && !g.file.some(a => a.i === i && a.t === 'mort')) g.file.push({ t: 'mort', i, via: 'aussi' }); if (g.file.length && g.file[0].via === 'aussi') g.file[0].via = 'nuit'; }
function aube(S, now) {
  const g = S.g; R.aube(g); partants(S); const p = g.file.map(a => a.i), doute = p.length ? p : [pris(R.vivants(g))], a = sc(S).pose('coq').attend(2600).dit(`${g.conte}.aubes.${(g.nuit - 1) % 4}`).dit(variante(S, 't_fenetres')).pose('leve').attend(12500);
  if (!p.length) a.pose('place').dit(variante(S, 'indemne')).attend(1500); etape(S, 'aube', now, a, { pris: p, doute });
}
const DIRE = { nuit: 'mort', aussi: 'mortAussi', chagrin: 'chagrin', tir: 'tir', vote: 'chasse' }, EST = r => 'est' + r[0].toUpperCase() + r.slice(1);
function annonces(S, now, apres) {
  const g = S.g; if (apres) S.apres = apres;
  if (!g.file.length) { const c = R.issue(g); return c ? finir(S, c, now) : S.apres === 'debat' ? debattre(S, now) : nuit(S, now); }
  const a = g.file[0]; if (a.t === 'tir') return etape(S, 'tir', now, sc(S).dit(variante(S, 'braconnier')), { i: a.i }, ici(S.p[a.i]) ? TIR : 1);
  const r = g.roles[a.i], fou = r === 'fou' && a.via === 'vote', montre = g.revele || fou, connu = a.via === 'vote' || (a.via === 'nuit' && g.file.filter(x => ['nuit', 'aussi'].includes(x.via)).length < 2), s = sc(S); if (a.via === 'tir') s.pose('tir'); s.attend(900).dit(variante(S, DIRE[a.via] || 'mort'), a.i).pose('porte').attend(700).pose('eteint').attend(2700);
  if (montre) { s.pose('carte', r).attend(900); if (r === 'loup') s.pose('hurle').attend(1600); s.dit(variante(S, EST(r))); } else if (r !== 'braconnier' && Math.random() < .5) s.dit(variante(S, 'secret'));
  etape(S, 'annonce', now, s.attend(2600), { i: a.i, via: a.via, connu });
}
function enterrer(S, now) { const g = S.g, a = g.file[0], fou = g.roles[a.i] === 'fou' && a.via === 'vote'; R.meurt(g); if (fou) { g.file = []; return finir(S, 'fou', now); } g.file.shift(); annonces(S, now); }
const debattre = (S, now) => etape(S, 'debat', now, sc(S).attend(500).dit(variante(S, 'debat')), {}, S.r.debat ? S.r.debat * 60000 : 0);
const voter = (S, now, presse) => etape(S, 'vote', now, presse ? sc(S).dit('temps.0').dit(variante(S, 't_isoloir')) : sc(S).pose('tambour').attend(600).dit(variante(S, 't_isoloir')), {}, VOTE);
function depouiller(S, now) {
  const g = S.g, l = R.melange(R.vivants(g).filter(i => S.pick[i] >= 0).map(i => [i, S.pick[i]])), n = {}; for (const [, x] of l) n[x] = (n[x] || 0) + 1;
  const m = Math.max(0, ...Object.values(n)), tete = Object.keys(n).filter(x => n[x] === m), elu = m && tete.length === 1 ? +tete[0] : null, a = sc(S).dit(variante(S, 't_depouille')).attend(300);
  for (const [i, x] of l) a.pose('bulletin', i, x).attend(Math.min(1150, 9000 / l.length)); a.attend(1900); g.file = elu == null ? [] : [{ t: 'mort', i: elu, via: 'vote' }]; if (elu == null) a.dit(variante(S, 'egalite')).attend(800); etape(S, 'depouille', now, a, { elu });
}
function finir(S, camp, now) {
  const g = S.g; g.camp = camp; g.file = []; const gagne = R.gagnants(g); for (const i of gagne) S.p[i].v++; const c = conte(S), a = sc(S).pose('fin').attend(2600).dit({ village: 'finVillage.0', loups: 'finLoups.0', amoureux: 'finAmoureux.0', fou: 'finFou.0', personne: 'finPersonne.0' }[camp]); if (c[camp]) a.attend(400).dit(`${c.id}.${camp}.0`);
  const bon = {}; for (const n of S.notes) for (const i in n) if (g.roles[n[i]] === 'loup') bon[i] = (bon[i] || 0) + 1; const m = Math.max(0, ...Object.values(bon)), flair = m ? +pris(Object.keys(bon).filter(i => bon[i] === m)) : null; if (flair != null) a.attend(800).dit('t_flair.0', flair); a.attend(2200).pose('bilan');
  etape(S, 'fin', now, a, { gagne, flair, bon: m }, 0);
}
/** À appeler quand l'heure S.du est passée. */
export function suite(S, now) {
  if (!S.du || now < S.du) return false; S.du = 0; S.k++; const g = S.g;
  switch (S.phase) {
    case 'cartes': raconter(S, now); break; case 'conte': nuit(S, now); break; case 'nuit': question(S, 1, now); break;
    case 'agir': releve(S); if (S.e.tour === 1 && deuxTours(g)) etape(S, 'encore', now, sc(S).dit(variante(S, 't_encore'))); else etape(S, 'cache', now, sc(S).dit(variante(S, 't_cachez')).attend(900)); break;
    case 'encore': question(S, 2, now); break; case 'cache': aube(S, now); break; case 'aube': annonces(S, now, 'debat'); break;
    case 'annonce': enterrer(S, now); break; case 'tir': R.tire(g, S.pick[S.e.i] ?? null); annonces(S, now); break;
    case 'debat': voter(S, now, S.r.debat && S.fait.length * 2 <= attendus(S).length); break; case 'vote': depouiller(S, now); break; case 'depouille': annonces(S, now, 'nuit'); break;
  }
  return true;
}

/* ---------- les gestes ---------- */
/** Un geste d'un joueur. Rend true si la partie a changé. */
export function agir(S, j, m, now) {
  const i = S.p.findIndex(p => p.j === j); if (i < 0 || !m || typeof m !== 'object') return false; const p = S.p[i], g = S.g, c = i === chef(S), ok = () => { S.k++; return true; };
  if (m.a === 'son') { const q = m.x === null ? null : /^[0-9a-f]{16}$/.test(m.x) && m.q > 0 ? [m.x, Math.min(2400, Math.round(m.q))] : undefined; if (q === undefined || (q?.[0] ?? null) === (p.son?.[0] ?? null)) return false; p.son = q; return ok(); }   // son prénom, dit par le joueur lui-même
  if (S.phase === 'salon') {
    if (m.a === 'toit') { const q = propre(p.nom, m.x); let av = q.av; while (S.p.some(o => o !== p && o.av === av)) av = (av + 1) % 16; p.av = av; return ok(); }
    if (!c) return false; if (m.a === 'lancer') return S.p.filter(p => p.j).length >= R.MIN && lancer(S, now); if (m.a === 'sort' && S.p[m.x] && m.x !== i) { S.p.splice(m.x, 1); regle(S); return ok(); }
    if (m.a === 'place') { const n = S.p.length, bon = x => Number.isInteger(x) && x >= 0 && x < n; if (!bon(m.x) || !bon(m.q) || m.x === m.q) return false; S.p.splice(m.q, 0, ...S.p.splice(m.x, 1)); return ok(); }
    if (m.a === 'regle') { const r = S.r; if (m.q === 'loups') { r.auto = false; r.loups = Math.round(+m.x) || 1; } else if (m.q === 'role' && R.SPECIAUX.includes(m.x)) { r.auto = false; r.speciaux = R.SPECIAUX.filter(k => k === m.x ? !r.speciaux.includes(k) : r.speciaux.includes(k)); } else if (m.q === 'revele' || m.q === 'amoureux') r[m.q] = !!m.x; else if (m.q === 'debat' && [0, 3, 5].includes(m.x)) r.debat = m.x; else return false; regle(S); return ok(); }
    return false;
  }
  if (m.a === 'pause' && S.phase !== 'fin') { if (S.gel) degeler(S, now); else geler(S, now); complet(S, now); return ok(); }
  if (S.phase === 'fin') { if (!c) return false; return m.a === 'rejouer' ? lancer(S, now) : m.a === 'village' ? salon(S) : false; }
  if (c && m.a === 'sort' && S.p[m.x] && m.x !== i && !S.p[m.x].on) { sortir(S, m.x, now); return ok(); }
  if (S.gel || m.s !== S.s) return false;
  if (c && m.a === 'passer' && S.phase === 'conte') { nuit(S, now); return true; } if (c && m.a === 'voter' && S.phase === 'debat') { S.fait = []; voter(S, now); return true; }
  if (S.phase === 'cartes') { if (m.a !== 'fait' || S.fait.includes(i)) return false; S.fait.push(i); complet(S, now); return ok(); }
  if (S.phase === 'tir') { if (i !== S.e.i) return false; if (m.a === 'vise' && R.visables(g).includes(m.x)) { S.pick[i] = m.x; return ok(); } if (m.a === 'fait') { if (m.x === null) delete S.pick[i]; S.du = now + 300; return ok(); } return false; }
  if (!R.vivant(g, i)) return false;
  if (S.phase === 'debat') { if (m.a !== 'fait') return false; S.fait = S.fait.includes(i) ? S.fait.filter(x => x !== i) : [...S.fait, i]; complet(S, now); return ok(); }
  if (S.fait.includes(i)) return false;
  if (S.phase === 'vote') { if (m.a === 'vise' && (m.x === -1 || (m.x !== i && R.vivants(g).includes(m.x)))) { S.pick[i] = m.x; return ok(); } if (m.a === 'fait' && S.pick[i] != null) { S.fait.push(i); complet(S, now); return ok(); } return false; }
  if (S.phase === 'agir') {
    const r = roleNuit(S, i);
    if (m.a === 'vise') { if (m.x === null && r === 'herboriste') { delete S.pick[i]; return ok(); } if (!ciblesNuit(S, i).includes(m.x)) return false; S.pick[i] = m.x; return ok(); }
    if (m.a === 'soin' && r === 'herboriste' && g.remede && g.choix.loup != null) { S.soin = !S.soin; return ok(); }
    if (m.a === 'fait' && (['herboriste', 'honnete'].includes(r) || S.pick[i] != null)) { if (r === 'honnete' && m.x === null) delete S.pick[i]; S.fait.push(i); complet(S, now); return ok(); }
  }
  return false;
}

/* ---------- ce que chacun voit ---------- */
/** Jamais les identifiants, ni la carte des autres, ni ce qu'ils ont répondu. */
export function vue(S, j, now, code) {
  const moi = S.p.findIndex(p => p.j === j), g = S.g, la = S.phase === 'cartes' ? S.p.map((_, i) => i).filter(i => ici(S.p[i])) : attendus(S), t = S.gel ? S.gel.ecoule : now - S.t0, fin = S.phase === 'fin';
  const v = { code, k: S.k, s: S.s, phase: S.phase, ecoule: t, reste: S.gel ? S.gel.reste : S.du ? Math.max(0, S.du - now) : 0, gel: !!S.gel, moi, chef: chef(S), attend: S.file.some(f => f.j === j), r: S.r, e: S.e, fini: S.fait.filter(i => la.includes(i)).length, sur: la.length, p: S.p.map(p => ({ nom: p.nom, av: p.av, on: p.on, v: p.v, parti: !p.j, son: p.son?.[0] })) };
  if (!g) return v; const n = {}; g.roles.forEach((r, i) => { if (!g.revele || R.vivant(g, i)) n[r] = (n[r] || 0) + 1; }); const coeur = g.coeurs?.includes(moi) ? g.coeurs[0] === moi ? g.coeurs[1] : g.coeurs[0] : null;
  v.g = { conte: g.conte, nuit: g.nuit, revele: g.revele, amoureux: !!g.coeurs, morts: g.morts, camp: g.camp, compte: n, coeur, coeurs: fin ? g.coeurs : null, roles: g.roles.map((r, i) => fin || i === moi || (g.revele && !R.vivant(g, i)) ? r : null) }; v.fait = S.fait.includes(moi); if (moi < 0) return v;
  if (['agir', 'vote'].includes(S.phase)) v.choix = S.pick[moi] ?? null;
  if (S.phase === 'tir' && moi === S.e.i) { v.choix = S.pick[moi] ?? null; v.cibles = R.visables(g); }
  if (S.phase === 'vote' && R.vivant(g, moi)) v.cibles = R.vivants(g).filter(i => i !== moi);
  if (S.phase === 'agir' && R.vivant(g, moi)) {
    const r = v.q = roleNuit(S, moi); v.cibles = ciblesNuit(S, moi);
    if (r === 'loup') v.meute = R.tient(g, 'loup').filter(i => i !== moi).map(i => ({ i, x: S.pick[i] ?? null, fait: S.fait.includes(i) }));
    if (r === 'voyante' && v.fait) v.vu = [v.choix, g.roles[v.choix]];
    if (r === 'herboriste') Object.assign(v, { soin: !!S.soin, poison: g.poison, victime: g.remede ? g.choix.loup ?? null : null });
  }
  return v;
}
