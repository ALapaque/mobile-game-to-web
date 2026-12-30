// Blackjack, chacun contre la banque : 6 jeux, la banque reste à 17, un blackjack paie 3 pour 2, une séparation par tour.
import { battre, total, naturel, valeur } from './regles.js';
import * as bots from './bots.js';
export const MINI = 10;
const note = (S, p, t, m = 0) => { p.act = { t, m, q: ++S.q }; }, tire = S => { if (!S.sabot?.length) S.sabot = battre(6); return S.sabot.pop(); };
const attendus = S => S.p.filter(p => p && !p.bot && !p.mise && p.on && !p.auto);
export function donner(S, now) {
  S.phase = 'mises'; S.tour = -1; S.res = null; S.banque = []; S.cachee = true; S.fin = 0; if (!S.sabot || S.sabot.length < 80) S.sabot = battre(6);
  for (const p of S.p) if (p) Object.assign(p, { mise: 0, mains: [], h: 0, act: null }); S.du = now + 500;
}
const misent = (S, now) => {
  if (S.p.some(p => p?.bot && !p.mise)) { S.fin ||= S.solo ? 0 : now + 25000; S.du = now + 350; return; }
  if (attendus(S).length) { S.fin ||= S.solo ? 0 : now + 25000; S.du = S.fin; return; } S.du = now + 500; S.pret = true;
};
function distribuer(S, now, T) {
  S.pret = false; S.fin = 0; S.phase = 'jeu'; const js = S.p.filter(p => p?.mise); if (!js.length) { S.phase = 'fin'; S.res = { g: [] }; S.du = now + 600; return; }
  for (const p of js) { p.mains = [{ c: [], mise: p.mise }]; p.act = null; } for (let r = 0; r < 2; r++) { for (const p of js) p.mains[0].c.push(tire(S)); S.banque.push(tire(S)); }
  for (const p of js) if (naturel(p.mains[0].c)) { p.mains[0].fini = true; p.mains[0].bj = true; }
  const d = 900 + (js.length + 1) * 420; if (naturel(S.banque)) { S.tour = -1; S.phase = 'banque'; S.du = now + d; } else avance(S, now, T, d);
}
/** Passe à la prochaine main à jouer, ou à la banque. */
function avance(S, now, T, d = 500) {
  for (let i = 0; i < S.p.length; i++) { const p = S.p[i], h = p?.mains?.findIndex(m => !m.fini) ?? -1; if (h >= 0) { p.h = h; return T.tour(S, i, now, d); } }
  S.tour = -1; S.phase = 'banque'; S.du = now + d + 300;
}
export function permis(S, i) { const p = S.p[i], m = p.mains[p.h], deux = m.c.length === 2; return { double: deux && p.stack >= m.mise, separe: deux && p.mains.length === 1 && p.stack >= m.mise && valeur(m.c[0]) === valeur(m.c[1]) }; }
export function agir(S, i, m, now, T) {
  const p = S.p[i];
  if (S.phase === 'mises') { const x = Math.floor(+m.x); if (m.a !== 'mise' || p.mise || !(x >= MINI) || x > p.stack) return false; p.stack -= x; p.mise = x; note(S, p, 'mise', x); misent(S, now); return true; }
  if (S.phase !== 'jeu' || S.tour !== i) return false; const k = p.mains[p.h], d = permis(S, i); let t;
  if (m.a === 'carte') { k.c.push(tire(S)); t = total(k.c).t; if (t >= 21) k.fini = true; note(S, p, t > 21 ? 'saute' : 'carte', t); }
  else if (m.a === 'reste') { k.fini = true; note(S, p, 'reste', total(k.c).t); }
  else if (m.a === 'double' && d.double) { p.stack -= k.mise; k.mise *= 2; k.c.push(tire(S)); k.fini = true; t = total(k.c).t; note(S, p, t > 21 ? 'saute' : 'double', t); }
  else if (m.a === 'separe' && d.separe) { p.stack -= k.mise; const as = k.c[0] >> 2 === 12; p.mains = k.c.map(c => ({ c: [c, tire(S)], mise: k.mise })); for (const q of p.mains) q.fini = as || total(q.c).t === 21; note(S, p, 'separe'); }
  else return false;
  avance(S, now, T, k.fini ? 1000 : 550); return true;
}
export function suite(S, now, T) {
  if (S.phase === 'mises') {
    const b = S.p.find(p => p?.bot && !p.mise); if (S.pret) return distribuer(S, now, T);
    if (b) { b.mise = bots.miser(b); b.stack -= b.mise; note(S, b, 'mise', b.mise); return misent(S, now); }
    for (const p of attendus(S)) T.rate(S, p); return distribuer(S, now, T);
  }
  if (S.phase === 'jeu') { const p = S.p[S.tour]; if (!p.bot) T.rate(S, p); return void agir(S, S.tour, { a: p.bot ? bots.blackjack(p.mains[p.h], S.banque[0], permis(S, S.tour)) : 'reste' }, now, T); }
  if (S.cachee) { S.cachee = false; S.du = now + 950; return; }
  const debout = S.p.some(p => p?.mains?.some(m => !m.bj && total(m.c).t <= 21)), b = total(S.banque).t; if (debout && b < 17) { S.banque.push(tire(S)); S.du = now + 950; return; }
  S.phase = 'fin'; const bn = naturel(S.banque); S.res = { banque: b, bj: bn, g: [] };
  S.p.forEach((p, i) => {
    if (!p?.mains?.length) return; let gain = 0, mis = 0;
    for (const m of p.mains) { const t = total(m.c).t; m.res = t > 21 ? 'perd' : m.bj ? bn ? 'nul' : 'bj' : bn ? 'perd' : b > 21 || t > b ? 'gagne' : t === b ? 'nul' : 'perd'; mis += m.mise; gain += m.res === 'bj' ? Math.floor(m.mise * 2.5) : m.res === 'gagne' ? m.mise * 2 : m.res === 'nul' ? m.mise : 0; }
    p.stack += gain; S.res.g.push({ i, x: gain, net: gain - mis });
  });
  S.du = now + 4600;
}
export const vue = (S, moi) => ({ banque: S.banque.map((c, i) => i === 1 && S.cachee ? -1 : c), mini: MINI, droit: moi < 0 ? null : S.phase === 'mises' && !S.p[moi].mise ? { mise: true } : S.phase === 'jeu' && S.tour === moi ? permis(S, moi) : null });
export const place = (S, p) => ({ mise: p.mise || 0, h: p.h || 0, mains: (p.mains || []).map(m => ({ c: m.c, mise: m.mise, fini: !!m.fini, bj: !!m.bj, res: S.phase === 'fin' ? m.res : undefined })) });
