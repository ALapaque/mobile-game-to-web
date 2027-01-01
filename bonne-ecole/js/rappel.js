// Le rappel du parent : une notification sur le téléphone de l'enfant, même quand l'app est fermée.
// Le téléphone de l'enfant fabrique lui-même l'adresse et les clés du rappel, et les glisse dans le carnet chiffré que seul le parent peut lire (suivi.js).
// Celui du parent signe et chiffre le message ; api/rappel.js ne fait que le porter à Apple, Google ou Mozilla, sans pouvoir le lire ni rien garder.
import { S, garde } from './save.js';
const API = new URL('../../api/rappel/', import.meta.url).href, oct = s => new TextEncoder().encode(s), ALGO = { name: 'ECDSA', namedCurve: 'P-256' };
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), deb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const colle = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };

/* ---------- côté enfant ---------- */
/** 'actif', 'possible', 'installer' (iPhone : seulement depuis l'écran d'accueil), 'refuse' ou 'non'. */
export function etat() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone ? 'installer' : 'non';
  return Notification.permission === 'denied' ? 'refuse' : Notification.permission === 'granted' && S.push ? 'actif' : 'possible';
}
async function abonne() {
  const r = await navigator.serviceWorker.ready, k = await crypto.subtle.generateKey(ALGO, true, ['sign']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey)), d = (await crypto.subtle.exportKey('jwk', k.privateKey)).d;
  await (await r.pushManager.getSubscription())?.unsubscribe(); const a = (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pub })).toJSON();
  S.push = { u: a.endpoint, p: a.keys.p256dh, a: a.keys.auth, k: b64(pub), d }; garde();
}
/** À appeler pendant un toucher. Rend le nouvel état. */
export async function active() { if (await Notification.requestPermission() === 'granted') await abonne(); return etat(); }
/** Un parent ne suit plus : ses clés ne doivent plus servir. Les autres parents reçoivent les nouvelles avec le prochain carnet. */
export async function change() { if (!S.push) return; S.push = null; garde(); try { if (S.enfants.some(e => e.liens.length)) await abonne(); else await (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe(); } catch { } }
/** À l'ouverture : le téléphone a pu changer d'adresse ou retirer la permission. Rend vrai si quelque chose a changé. */
export async function verifie() {
  if (!S.push) return false; if (etat() !== 'actif') { S.push = null; garde(); return true; }
  try { const a = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (a?.endpoint === S.push.u) return false; await abonne(); return true; } catch { return false; }
}

/* ---------- côté parent ---------- */
const hkdf = async (sel, cle, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sel, info }, await crypto.subtle.importKey('raw', cle, 'HKDF', false, ['deriveBits']), n * 8));
/** Le chiffrement des notifications (RFC 8291) : seul le téléphone de l'enfant peut lire. */
export async function scelle(push, texte) {
  const lui = deb64(push.p), sel = crypto.getRandomValues(new Uint8Array(16)), E = { name: 'ECDH', namedCurve: 'P-256' }, k = await crypto.subtle.generateKey(E, true, ['deriveBits']), moi = new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey));
  const commun = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', lui, E, false, []) }, k.privateKey, 256)), m = await hkdf(deb64(push.a), commun, colle(oct('WebPush: info\0'), lui, moi), 32);
  const c = await crypto.subtle.importKey('raw', await hkdf(sel, m, oct('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(sel, m, oct('Content-Encoding: nonce\0'), 12);
  return colle(sel, new Uint8Array([0, 0, 16, 0, 65]), moi, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, c, colle(oct(texte), new Uint8Array([2])))));
}
/** La signature (VAPID) qui prouve à Apple ou Google que le rappel vient de quelqu'un que l'enfant a accepté. */
export async function signe(push) {
  const P = deb64(push.k), k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64(P.slice(1, 33)), y: b64(P.slice(33)), d: push.d }, ALGO, false, ['sign']);
  const t = b64(oct('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(oct(JSON.stringify({ aud: new URL(push.u).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: new URL('../', import.meta.url).href })));
  return `vapid t=${t}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, oct(t)))}, k=${push.k}`;
}
/** Rend 'envoye', 'perdu' (l'enfant ne reçoit plus les rappels) ou 'reseau'. */
export async function envoie(push, message) {
  try { const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ u: push.u, v: await signe(push), c: b64(await scelle(push, JSON.stringify(message))) }) }); return r.ok ? 'envoye' : r.status === 410 ? 'perdu' : 'reseau'; } catch { return 'reseau'; }
}
