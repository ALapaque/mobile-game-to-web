// Le suivi à distance. Le téléphone de l'enfant envoie un résumé chiffré ; celui du parent le relit.
// Le code d'invitation (12 signes) fabrique l'adresse du résumé et sa clé. Le serveur ne reçoit que l'adresse et un bloc illisible :
// ni le prénom, ni les notes, ni le code ne lui sont connus. Avec le même code, un nouveau téléphone peut reprendre la progression.
import { S, garde, hasard, enfantPropre, pushPropre } from './save.js';
import { change } from './rappel.js';
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', API = new URL('../../api/suivi/', import.meta.url).href, MINI = 20000, cles = {};
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, deb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const nouveauCode = () => hasard(12, ABC);
export const joli = c => c.replace(/(.{4})(?=.)/g, '$1-');
/** Un code tapé, collé, ou un lien entier. I, L, O, 0 et 1 n'existent pas dans nos codes : O et 0 se confondent souvent, on ne devine pas. */
export const lisCode = s => { const c = String(s).split('suivi=').pop().toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^[A-HJ-NP-Z2-9]{12}$/.test(c) ? c : null; };
export const lien = c => `${new URL('../', import.meta.url).href}#suivi=${c}`;
/** Le code donne 16 octets d'adresse et 32 octets de clé. Le calcul est lent exprès, contre les essais au hasard. */
export const cle = code => cles[code] ??= (async () => {
  const e = new TextEncoder(), m = await crypto.subtle.importKey('raw', e.encode(code), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('bonne-ecole.suivi.1'), iterations: 200000 }, m, 384));
  return { id: [...b.subarray(0, 16)].map(x => x.toString(16).padStart(2, '0')).join(''), k: await crypto.subtle.importKey('raw', b.subarray(16), 'AES-GCM', false, ['encrypt', 'decrypt']) };
})();
export async function chiffre(code, o) { const { k } = await cle(code), iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(o)))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return b64(r); }
export async function dechiffre(code, s) { const { k } = await cle(code), b = deb64(s); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k, b.subarray(12)))); }

/* ---------- côté enfant ---------- */
/** Les questions ratées ne partent que pour les soixante dernières leçons : le reste tient en quelques chiffres. */
const allege = f => Object.fromEntries(Object.entries(f).sort((a, b) => b[1].le - a[1].le).map(([k, v], i) => [k, i < 60 ? v : { ...v, rate: [] }]));
/** Ce que le parent verra : le prénom, l'image, la classe, les leçons faites, le temps et les étapes par jour, et l'exercice en cours. Rien d'autre. */
export const resume = (e, ici) => ({ v: 1, le: Date.now(), ici: ici || null, push: S.push, enfant: { id: e.id, nom: e.nom, classe: e.classe, couleur: e.couleur, photo: e.photo, tenue: e.tenue, coq: e.coq, etapes: e.etapes, coffres: e.coffres, faits: allege(e.faits), journal: e.journal.slice(0, 40), jours: Object.fromEntries(Object.entries(e.jours).sort().slice(-30)) } });
const attente = {}, dernier = {}, surplace = {};
async function envoie(e, keepalive) {
  clearTimeout(attente[e.id]); delete attente[e.id]; dernier[e.id] = Date.now();
  for (const l of [...e.liens]) try {
    const { id } = await cle(l.code), r = await fetch(`${API}?id=${id}${surplace[e.id] ? '' : '&fin=1'}`, { method: 'PUT', body: await chiffre(l.code, resume(e, surplace[e.id])), keepalive });
    if (r.status === 410) { e.liens = e.liens.filter(x => x.code !== l.code); garde(); change().then(() => S.enfants.forEach(x => publie(x))); }   // le parent a arrêté le suivi
  } catch { /* pas de réseau : le prochain envoi portera tout */ }
}
/** À appeler à chaque progrès. Les envois sont espacés de vingt secondes au moins ; le dernier état part toujours. */
export function publie(e, ici = surplace[e.id]) {
  surplace[e.id] = ici; if (!e.liens.length || attente[e.id]) return;
  attente[e.id] = setTimeout(envoie, Math.max(300, (dernier[e.id] || 0) + MINI - Date.now()), e);
}
// L'enfant range son téléphone : ce qui attendait part tout de suite
document.addEventListener('visibilitychange', () => { if (document.hidden) for (const e of S.enfants) if (attente[e.id]) envoie(e, true); });
addEventListener('online', () => { for (const e of S.enfants) publie(e); });
export async function arrete(code) { const { id } = await cle(code); await fetch(`${API}?id=${id}`, { method: 'DELETE' }).catch(() => { }); }

/* ---------- côté parent ---------- */
/** Va chercher les nouvelles d'un enfant. Rend 'neuf', 'pareil', 'vide' (pas encore rejoint), 'arrete' ou 'reseau'. */
export async function nouvelles(s) {
  try {
    const { id } = await cle(s.code), r = await fetch(`${API}?id=${id}`, { cache: 'no-store' });
    if (r.status === 410) return 'arrete'; if (r.status === 404) return s.enfant ? 'pareil' : 'vide'; if (!r.ok) return 'reseau';
    const d = await dechiffre(s.code, await r.text()), e = enfantPropre(d?.enfant); if (!e) return 'reseau';
    const le = Math.min(Date.now(), +d.le || 0); if (le <= s.vu) return 'pareil';
    s.enfant = e; s.vu = le; s.push = pushPropre(d.push); s.ici = d.ici && typeof d.ici.l === 'string' ? { l: d.ici.l.slice(0, 90), q: d.ici.q === 'exos' ? 'exos' : 'cours', n: +d.ici.n || 0, sur: +d.ici.sur || 0 } : null; garde(); return 'neuf';
  } catch { return 'reseau'; }
}
/** Un code déjà accepté : rend l'enfant gardé en ligne, ou rien. */
export async function retrouve(code) { try { const { id } = await cle(code), r = await fetch(`${API}?id=${id}`, { cache: 'no-store' }); return r.ok ? enfantPropre((await dechiffre(code, await r.text()))?.enfant) : null; } catch { return null; } }
