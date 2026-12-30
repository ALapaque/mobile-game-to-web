// L'état du nuage, gardé dans le navigateur. Le temps passé ailleurs compte aussi.
const KEY = 'petit-nuage.v1', H = 3600e3;
export const BESOINS = ['faim', 'bain', 'jeu', 'dodo'];
// Points perdus par heure, et plancher quand on n'est pas là : il ne tombe jamais malade.
const PERTE = { faim: 9, bain: 6, jeu: 9, dodo: 7 }, PLANCHER = 12;
const fresh = () => ({ nom: '', at: Date.now(), faim: 30, bain: 60, jeu: 50, dodo: 80, etoiles: 40, xp: 0, level: 1, dort: false, a: [], porte: { tete: '', yeux: '', cou: '', dos: '' }, teinte: 'neige', sound: true, music: true, best: { cueille: 0, saute: 0, memo: 0 }, cadeau: '', vu: {}, piece: 2 });
const num = (v, a, b, d) => Number.isFinite(+v) && v !== null ? Math.min(b, Math.max(a, +v)) : d, txt = v => typeof v === 'string' ? v : '';
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    save.nom = txt(d.nom).slice(0, 12); save.at = num(d.at, 0, Date.now(), Date.now()); for (const k of BESOINS) save[k] = num(d[k], 0, 100, save[k]);
    save.etoiles = Math.floor(num(d.etoiles, 0, 999999, 0)); save.xp = num(d.xp, 0, 1e6, 0); save.level = Math.floor(num(d.level, 1, 999, 1)); save.dort = !!d.dort; save.a = Array.isArray(d.a) ? d.a.filter(x => typeof x === 'string') : []; for (const k in save.porte) save.porte[k] = txt(d.porte?.[k]);
    save.teinte = txt(d.teinte) || 'neige'; save.sound = d.sound !== false; save.music = d.music !== false; for (const k in save.best) save.best[k] = Math.floor(num(d.best?.[k], 0, 1e6, 0)); save.cadeau = txt(d.cadeau); save.vu = d.vu && typeof d.vu === 'object' ? d.vu : {}; save.piece = Math.floor(num(d.piece, 0, 3, 2));
  }
} catch { /* stockage indisponible ou abîmé : nouveau nuage */ }
/** Fait passer le temps depuis la dernière visite. Renvoie les heures écoulées. */
export function rattrape() {
  const now = Date.now(), h = Math.max(0, now - save.at) / H; save.at = now; if (!save.nom) return 0; 
  // Endormi, il dort jusqu'à ton retour : la forme remonte et le reste baisse deux fois moins vite.
  if (save.dort) save.dodo = Math.min(100, save.dodo + h * 720); const v = save.dort ? .5 : 1;
  for (const k of BESOINS) if (k !== 'dodo' || !save.dort) save[k] = Math.min(save[k], Math.max(PLANCHER, save[k] - PERTE[k] * h * v)); return h;
}
/** Un instant de jeu, en secondes. Dormir remplit la forme en 8 minutes. */
export function passe(dt) { for (const k of BESOINS) if (k !== 'dodo' || !save.dort) save[k] = Math.max(0, save[k] - PERTE[k] * dt / 3600 * (save.dort ? .5 : 1)); if (save.dort) save.dodo = Math.min(100, save.dodo + dt * .2); save.at = Date.now(); }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music }); persist(); };
export const palier = l => 60 + 35 * (l - 1);
