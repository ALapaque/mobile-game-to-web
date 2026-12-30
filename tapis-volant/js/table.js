// Une table : qui est assis, à qui de jouer, quand le jeu avance tout seul. L'état S est un objet simple, enregistrable en JSON.
// Le même code fait tourner les parties contre les bots (dans le téléphone) et les parties à code (sur le serveur).
import * as poker from './poker.js';
import * as blackjack from './blackjack.js';
import { BETES } from './bots.js';
export const JEUX = { poker, blackjack }, PLACES = 6, DEPART = 1000, LIEUX = 5, ESCALE = 4;
export const MOTS = ['Bien joué !', 'Même pas peur', 'Tu bluffes !', 'Aïe aïe aïe', 'Allez, on joue', 'Quelle chance !', 'Hop là !', 'Merci la table'];
const AV = Object.keys(BETES), DELAI = 30000, ABSENT = 9000, PARTI = 90000;
export const propre = (nom, av) => ({ nom: String(nom ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12) || 'Passager', av: AV.includes(av) ? av : AV[0] });
const cap = S => S.jeu === 'blackjack' ? 5 : PLACES;   // la Lune prend une place au blackjack
const humains = S => S.p.filter(p => p && !p.bot), la = p => p && !p.bot && p.on && !p.auto;
const assis = (nom, av, x) => ({ nom, av, bot: false, on: true, auto: false, rates: 0, stack: DEPART, recaves: 0, act: null, dit: null, mise: 0, ...x });
function robot(S) { const pris = S.p.filter(Boolean).map(p => p.av), av = AV.filter(a => !pris.includes(a)), k = av[Math.floor(Math.random() * av.length)] || AV[0]; return assis(BETES[k].nom, k, { bot: true, j: null }); }

export const creer = (jeu, solo = false) => ({ v: 1, jeu: JEUX[jeu] ? jeu : 'poker', solo, n: 0, q: 0, k: 0, phase: 'salon', tour: -1, du: 0, bots: 3, bouton: -1, board: [], banque: [], res: null, p: Array(PLACES).fill(null), file: [] });
/** Rend false si la table est pleine. */
export function entrer(S, j, nom, av, now) {
  S.k++; const qui = propre(nom, av), ici = S.p.find(p => p?.j === j); if (ici) { Object.assign(ici, qui, { on: true, auto: false, rates: 0 }); reprendre(S, now); return true; }
  const f = S.file.find(x => x.j === j); if (f) return Object.assign(f, qui), true;
  if (humains(S).length + S.file.length >= cap(S)) return false;
  if (S.phase === 'salon') { S.p[S.p.findIndex(p => !p)] = assis(qui.nom, qui.av, { j }); S.bots = Math.min(S.bots, cap(S) - humains(S).length); }
  else { S.file.push({ j, ...qui }); if (S.phase === 'pause') { S.phase = 'fin'; S.du = now; } }
  return true;
}
/** Quitte pour de bon : un bot finit le coup à sa place. */
export function partir(S, j, now) {
  S.k++; S.file = S.file.filter(f => f.j !== j); const i = S.p.findIndex(p => p?.j === j); if (i < 0) return;
  if (S.phase === 'salon') { S.p[i] = null; return; } const b = robot(S); Object.assign(S.p[i], { j: null, bot: true, nom: b.nom, av: b.av, on: true, auto: false, dit: null }); if (S.tour === i || S.phase === 'mises') S.du = now + 700;
}
export function presence(S, j, on, now) {
  const p = S.p.find(q => q?.j === j); if (!p || p.on === on) return; S.k++; p.on = on; p.off = on ? 0 : now;
  if (on) reprendre(S, now); else if (S.tour >= 0 && S.p[S.tour] === p) S.du = Math.min(S.du || Infinity, now + ABSENT); else if (S.phase === 'mises') S.du = now + ABSENT;
}
const reprendre = (S, now) => { if (S.phase === 'pause') { S.phase = 'fin'; S.du = now + 400; } };
export function lancer(S, now) {
  if (S.phase !== 'salon') return false; const h = humains(S).length; if (!h) return false; let b = Math.max(S.bots, S.jeu === 'poker' ? 2 - h : 0);
  // Les bots s'intercalent entre les joueurs
  const gens = S.p.filter(Boolean); S.p = Array(PLACES).fill(null); const n = Math.min(cap(S), gens.length + b); gens.forEach((g, k) => { S.p[Math.floor(k * n / gens.length)] = g; }); for (let i = 0; i < n; i++) S.p[i] ||= robot(S);
  S.cible = n; S.k++; nouvelle(S, now); return true;
}
function nouvelle(S, now) {
  S.p.forEach((p, i) => { if (p && !p.bot && !p.on && now - p.off > PARTI) S.p[i] = robot(S); });
  for (const f of S.file.splice(0)) { let i = S.p.findIndex(p => p?.bot); if (i < 0 && S.p.filter(Boolean).length < cap(S)) i = S.p.findIndex(p => !p); if (i >= 0) S.p[i] = assis(f.nom, f.av, { j: f.j }); }
  if (!S.p.some(la)) { S.phase = 'pause'; S.du = 0; S.tour = -1; return; }
  for (const p of S.p) if (p && p.stack < (S.jeu === 'poker' ? poker.GROSSE : blackjack.MINI)) { p.stack = DEPART; p.recaves++; }
  S.n++; JEUX[S.jeu].donner(S, now, T);
}
const T = {
  tour(S, i, now, avant = 250) {
    S.tour = i; if (i < 0) { S.du = now + 700; return; } const p = S.p[i];
    S.du = now + avant + (p.bot ? 700 + Math.random() * 1100 : p.auto ? 700 : !p.on ? ABSENT : S.solo ? Infinity : DELAI); if (S.du === Infinity) S.du = 0;
  },
  rate(S, p) { if (p.on && ++p.rates >= 2) p.auto = true; },
};
/** Un geste d'un joueur. Rend true si la table a changé. */
export function agir(S, j, m, now) {
  const i = S.p.findIndex(p => p?.j === j); if (!m || typeof m !== 'object') return false;
  if (m.a === 'lancer') return i >= 0 && lancer(S, now);
  if (m.a === 'bots') { if (S.phase !== 'salon' || i < 0) return false; S.bots = Math.max(0, Math.min(cap(S) - humains(S).length, Math.floor(+m.x) || 0)); S.k++; return true; }
  if (i < 0) return false; const p = S.p[i];
  if (m.a === 'mot') { if (!MOTS[m.x] || now - (p.dit?.t || 0) < 1500) return false; p.dit = { x: Math.floor(m.x), q: ++S.q, t: now }; S.k++; return true; }
  if (p.auto) { p.auto = false; p.rates = 0; S.k++; reprendre(S, now); if (m.a === 'la') return true; }
  if (S.phase === 'salon' || S.phase === 'pause' || m.a === 'la') return false;
  const ok = JEUX[S.jeu].agir(S, i, m, now, T); if (ok) { p.rates = 0; S.k++; } return ok;
}
// Un bot qui gagne ou perd gros lâche parfois un mot
function bavarde(S, now) { for (const r of S.res?.g || []) { const p = S.p[r.i]; if (p?.bot && Math.abs(r.net) >= 100 && Math.random() < .35) { p.dit = { x: r.net > 0 ? [2, 5, 6, 7][Math.floor(Math.random() * 4)] : 3, q: ++S.q, t: now }; return; } } }
/** À appeler quand l'heure S.du est passée. */
export function suite(S, now) { if (!S.du || now < S.du) return false; S.du = 0; S.k++; if (S.phase === 'fin') nouvelle(S, now); else if (S.phase !== 'salon' && S.phase !== 'pause') { JEUX[S.jeu].suite(S, now, T); if (S.phase === 'fin') bavarde(S, now); } return true; }
/** Ce que le joueur j a le droit de voir : jamais les cartes cachées ni les identifiants des autres. */
export function vue(S, j, now, code) {
  const moi = S.p.findIndex(p => p?.j === j), G = JEUX[S.jeu], jeu = S.phase !== 'salon', p = S.tour >= 0 ? S.p[S.tour] : null, chrono = !S.solo && S.du && (S.phase === 'mises' ? S.fin : p && !p.bot && p.on && !p.auto);
  return { code, jeu: S.jeu, solo: S.solo, n: S.n, k: S.k, phase: S.phase, tour: S.tour, moi, bots: S.bots, cap: cap(S), attend: S.file.some(f => f.j === j), file: S.file.map(f => f.nom), lieu: Math.floor(Math.max(0, S.n - 1) / ESCALE) % LIEUX, reste: chrono ? Math.max(0, S.du - now) : 0, delai: S.phase === 'mises' ? 25000 : DELAI, res: S.res,
    p: S.p.map((q, i) => q && { nom: q.nom, av: q.av, bot: q.bot, on: q.on, auto: q.auto, stack: q.stack, recaves: q.recaves, act: q.act, dit: q.dit && { x: q.dit.x, q: q.dit.q }, ...(jeu ? G.place(S, q, i, moi) : {}) }), ...(jeu ? G.vue(S, moi) : {}) };
}
