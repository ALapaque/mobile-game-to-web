// Texas Hold'em sans limite. Modifie l'état S de la table ; aucun accès à la page, donc le même code sert au téléphone et au serveur.
import { battre, force, partager, sorte, meilleures } from './regles.js';
import * as bots from './bots.js';
export const PETITE = 10, GROSSE = 20;
const N = S => S.p.length, enJeu = p => p && p.cartes?.length && !p.couche, joue = p => enJeu(p) && p.stack > 0;
const apres = (S, i, ok) => { for (let k = 1; k <= N(S); k++) { const j = (i + k) % N(S); if (ok(S.p[j])) return j; } return -1; };
const maxi = S => Math.max(0, ...S.p.map(p => p?.mise || 0));
const note = (S, p, t, m = 0) => { p.act = { t, m, q: ++S.q }; };
const met = (p, x) => { x = Math.min(x, p.stack); p.stack -= x; p.mise += x; p.total += x; return x; };

export function donner(S, now, T) {
  S.phase = 'jeu'; S.rue = 0; S.board = []; S.res = null; S.bb = GROSSE; S.min = GROSSE; S.relances = 0; S.paquet = battre();
  for (const p of S.p) if (p) Object.assign(p, { cartes: [], mise: 0, total: 0, couche: false, agi: false, act: null, montre: false });
  S.bouton = apres(S, S.bouton ?? -1, p => p); const nb = S.p.filter(Boolean).length;
  const pb = nb === 2 ? S.bouton : apres(S, S.bouton, p => p), gb = apres(S, pb, p => p);
  for (let r = 0; r < 2; r++) for (let k = 0, i = pb; k < nb; k++, i = apres(S, i, p => p)) S.p[i].cartes.push(S.paquet.pop());
  met(S.p[pb], PETITE); met(S.p[gb], GROSSE); S.tour = -1; T.tour(S, suivant(S, gb), now, 900 + nb * 220);
}
const suivant = (S, i) => { const m = maxi(S), libres = S.p.filter(joue).length; return apres(S, i, p => joue(p) && (p.mise < m || !p.agi && libres > 1)); };
export function permis(S, i) {
  const p = S.p[i], m = maxi(S), du = Math.min(p.stack, m - p.mise), haut = p.mise + p.stack, autres = S.p.some((q, k) => k !== i && joue(q));
  return { du, rel: !p.agi && haut > m && autres, bas: Math.min(haut, m + S.min), haut };
}
export function agir(S, i, m, now, T) {
  if (S.phase !== 'jeu' || S.tour !== i) return false; const p = S.p[i], d = permis(S, i), max = maxi(S);
  if (m.a === 'passe') { p.couche = true; note(S, p, 'couche'); }
  else if (m.a === 'suit') { met(p, d.du); note(S, p, !d.du ? 'parole' : p.stack ? 'suit' : 'tapis', d.du); }
  else if (m.a === 'relance') {
    if (!d.rel) { if (p.bot) return agir(S, i, { a: 'suit' }, now, T); return false; }
    const x = Math.floor(+m.x); if (!Number.isFinite(x)) return false; const vers = Math.max(d.bas, Math.min(d.haut, x)); met(p, vers - p.mise);
    if (p.mise - max >= S.min) { S.min = p.mise - max; for (const q of S.p) if (q) q.agi = false; }   // une relance incomplète ne rouvre pas les enchères
    S.relances++; note(S, p, !p.stack ? 'tapis' : max ? 'relance' : 'mise', p.mise);
  } else return false;
  p.agi = true;
  if (S.p.filter(enJeu).length === 1) return fin(S, now), true;
  const j = suivant(S, i); if (j >= 0) T.tour(S, j, now); else { S.tour = -1; if (S.p.filter(joue).length < 2) for (const q of S.p) if (enJeu(q) && S.rue < 3) q.montre = true; S.du = now + 850; }
  return true;
}
export function suite(S, now, T) {
  if (S.tour >= 0) { const p = S.p[S.tour]; if (p.bot) return void agir(S, S.tour, bots.poker(S, S.tour), now, T); T.rate(S, p); const d = permis(S, S.tour); return void agir(S, S.tour, { a: d.du ? 'passe' : 'suit' }, now, T); }
  if (S.rue === 3) return fin(S, now);
  S.rue++; for (const p of S.p) if (p) { p.mise = 0; p.agi = false; if (enJeu(p) && p.stack) p.act = null; } S.min = GROSSE;
  S.board.push(...(S.rue === 1 ? [S.paquet.pop(), S.paquet.pop(), S.paquet.pop()] : [S.paquet.pop()]));
  if (S.p.filter(joue).length > 1) T.tour(S, suivant(S, S.bouton), now, S.rue === 1 ? 900 : 600); else S.du = now + 1600;
}
function fin(S, now) {
  const vivants = S.p.filter(enJeu).length, seul = vivants === 1; S.tour = -1; S.phase = 'fin';
  const js = S.p.map(p => ({ total: p?.total || 0, couche: !enJeu(p), f: enJeu(p) && !seul ? force([...p.cartes, ...S.board]) : 0 })), ordre = []; for (let k = 1; k <= N(S); k++) ordre.push((S.bouton + k) % N(S));
  const { gains, rendu } = partager(js, ordre), pot = S.p.reduce((s, p) => s + (p?.total || 0), 0) - rendu.reduce((a, b) => a + b, 0);
  S.res = { pot, seul, g: [] };
  S.p.forEach((p, i) => { if (!p) return; p.stack += gains[i] + rendu[i]; if (enJeu(p) && !seul) p.montre = true; if (gains[i]) S.res.g.push({ i, x: gains[i], net: gains[i] + rendu[i] - p.total, main: seul ? -1 : sorte(js[i].f), c: seul ? [] : meilleures([...p.cartes, ...S.board]) }); p.mise = 0; });
  S.du = now + (seul ? 2900 : 5600);
}
export const vue = (S, moi) => ({ rue: S.rue, board: S.board, bouton: S.bouton, bb: GROSSE, pot: S.phase === 'fin' ? 0 : S.p.reduce((s, p) => s + (p?.total || 0), 0), max: maxi(S), droit: S.phase === 'jeu' && moi >= 0 && S.tour === moi ? permis(S, moi) : null });
export const place = (S, p, i, moi) => ({ mise: p.mise || 0, couche: !!p.couche, cartes: (p.cartes || []).map(c => i === moi || p.montre ? c : -1), montre: !!p.montre });
