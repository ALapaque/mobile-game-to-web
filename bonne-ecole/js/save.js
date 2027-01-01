// Tout ce que Bonne École garde sur ce téléphone : les enfants, leur progression, et les enfants suivis à distance par un parent.
const CLE = 'bonne-ecole.v1', objet = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, d = 0) => Number.isFinite(v) ? v : d, texte = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const CLASSES = ['6e', '5e', '4e', '3e', '2de', '1re', 'tle'], CODE = /^[A-Z2-9]{12}$/;
export const hasard = (n, abc = 'abcdefghijklmnopqrstuvwxyz0123456789') => [...crypto.getRandomValues(new Uint32Array(n))].map(x => abc[x % abc.length]).join('');
const fait = f => ({ lu: f.lu ? 1 : 0, mieux: Math.min(100, Math.max(0, num(f.mieux))), essais: num(f.essais), le: num(f.le), rate: Array.isArray(f.rate) ? f.rate.filter(t => typeof t === 'string').slice(0, 3).map(t => t.slice(0, 90)) : [] });
/** Relit un enfant avec prudence : il peut venir d'une vieille sauvegarde ou d'un autre téléphone. */
export function enfantPropre(e) {
  if (!objet(e)) return null; const nom = texte(e.nom, 20).trim(); if (!nom) return null;
  return {
    id: texte(e.id, 20) || hasard(8), nom, classe: CLASSES.includes(e.classe) ? e.classe : '6e', couleur: num(e.couleur) % 6,
    faits: Object.fromEntries(Object.entries(objet(e.faits) ? e.faits : {}).filter(([k, f]) => /^[a-z0-9/-]{5,90}$/.test(k) && objet(f)).map(([k, f]) => [k, fait(f)])),
    journal: (Array.isArray(e.journal) ? e.journal : []).filter(j => objet(j) && typeof j.l === 'string').slice(0, 200).map(j => ({ t: num(j.t), l: j.l.slice(0, 90), q: j.q === 'exos' ? 'exos' : 'cours', bon: num(j.bon), sur: num(j.sur) })),
    jours: Object.fromEntries(Object.entries(objet(e.jours) ? e.jours : {}).filter(([k, v]) => /^\d{4}-\d\d-\d\d$/.test(k) && Number.isFinite(v)).sort().slice(-60)),
    liens: (Array.isArray(e.liens) ? e.liens : []).filter(l => CODE.test(l?.code)).slice(0, 4).map(l => ({ code: l.code, le: num(l.le) })),
  };
}
function lit() {
  let d; try { d = JSON.parse(localStorage.getItem(CLE)); } catch { } if (!objet(d)) d = {};
  const enfants = (Array.isArray(d.enfants) ? d.enfants : []).map(enfantPropre).filter(Boolean).slice(0, 12);
  return {
    v: 1, enfants, moi: enfants.some(e => e.id === d.moi) ? d.moi : null, voix: d.voix !== false,
    suivis: (Array.isArray(d.suivis) ? d.suivis : []).filter(s => CODE.test(s?.code)).slice(0, 12).map(s => ({ code: s.code, le: num(s.le), vu: num(s.vu), enfant: enfantPropre(s.enfant), ici: null })),
  };
}
export let S = lit();
export function garde() { try { localStorage.setItem(CLE, JSON.stringify({ ...S, suivis: S.suivis.map(({ ici, ...s }) => s) })); } catch { /* stockage plein ou refusé : la séance continue quand même */ } }
// Une autre page de l'app a écrit : on repart de ce qu'elle a gardé
addEventListener('storage', e => { if (e.key === CLE) { S = lit(); dispatchEvent(new Event('ecole:relu')); } });

export const moi = () => S.enfants.find(e => e.id === S.moi);
export function ajoute(nom, classe) { const e = enfantPropre({ nom, classe, id: hasard(8), couleur: S.enfants.length }); if (!e) return null; S.enfants.push(e); garde(); return e; }
export const jour = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const de = (e, id) => e.faits[id] ??= fait({});
export function note(e, entree) { e.journal.unshift({ t: Date.now(), bon: 0, sur: 0, ...entree }); e.journal.length = Math.min(200, e.journal.length); }
export function coursLu(e, id) { const f = de(e, id); f.lu = 1; f.le = Date.now(); note(e, { l: id, q: 'cours' }); garde(); }
export function exosFinis(e, id, bon, sur, rate) { const f = de(e, id); f.lu = 1; f.essais++; f.le = Date.now(); f.mieux = Math.max(f.mieux, Math.round(bon / sur * 100)); f.rate = rate.slice(0, 3); note(e, { l: id, q: 'exos', bon, sur }); garde(); return f; }
export function temps(e, secondes) { const j = jour(); e.jours[j] = Math.round((e.jours[j] || 0) + secondes); garde(); }
/** Les bons points d'une leçon : 1 dès la moitié de bonnes réponses, 2 aux trois quarts, 3 à partir de neuf sur dix. */
export const points = f => !f?.essais ? 0 : f.mieux >= 90 ? 3 : f.mieux >= 75 ? 2 : f.mieux >= 50 ? 1 : 0;
