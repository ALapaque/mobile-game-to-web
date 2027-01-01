// Les prénoms enregistrés au micro : la fiche qui les fait entendre et les enregistre, et leur rangement.
// Un prénom est gardé en mono, 16 kHz, 8 bits (loi µ) : tous les téléphones savent le relire, quel que soit celui qui l'a enregistré.
// Partagé avec Loup y es-tu, qui l'envoie aussi au téléphone du conteur.
import { prenom } from './recits.js';
const KEY = 'prenoms-dits.v1', HZ = 16000, LONG = 2.2, PLACES = 24, BANC = new URL('../voix/', import.meta.url), cle = n => n.trim().toLowerCase();
let bac = {}; const relit = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); bac = Object.fromEntries(Object.entries(d && typeof d === 'object' ? d : {}).filter(([, v]) => typeof v === 'string' && v.length < 49000)); } catch { bac = {}; } }; relit();
/** Ce qui est gardé pour ce prénom (texte à envoyer), ou null. */
export const texte = nom => cle(nom) && Object.hasOwn(bac, cle(nom)) ? bac[cle(nom)] : null;
function garde(nom, t) { relit(); delete bac[cle(nom)]; if (t) bac[cle(nom)] = t; for (const k of Object.keys(bac).slice(0, -PLACES)) delete bac[k]; try { localStorage.setItem(KEY, JSON.stringify(bac)); return true; } catch { return false; } }
/** Le son d'un prénom enregistré : des échantillons entre -1 et 1, ou null. */
export const son = t => { try { return t ? Float32Array.from(atob(t), c => { const u = ~c.charCodeAt(0) & 255, m = ((u & 15) << 3) + 132 << (u >> 4 & 7); return (u & 128 ? 132 - m : m - 132) / 32768; }) : null; } catch { return null; } };
export const tampon = (ac, x) => { const b = ac.createBuffer(1, Math.max(1, x.length), HZ); b.getChannelData(0).set(x); return b; };
const ecrit = x => { let s = ''; for (const v of x) { let p = Math.round(Math.max(-1, Math.min(1, v)) * 32767), n = 0; if (p < 0) { n = 128; p = -p; } p = Math.min(32635, p) + 132; const e = 24 - Math.clz32(p); s += String.fromCharCode(~(n | e << 4 | p >> e + 3 & 15) & 255); } return btoa(s); };
/** Coupe les silences autour du prénom et le met au niveau de la voix du conteur. Rend null si personne n'a parlé. */
export function taille(x) {
  const P = 160, f = []; for (let i = 0; i + P <= x.length; i += P) { let s = 0; for (let j = i; j < i + P; j++) s += x[j] * x[j]; f.push(Math.sqrt(s / P)); }
  if (f.length < 12) return null; const t = [...f].sort((a, b) => a - b), bruit = t[Math.floor(t.length * .15)], haut = t[Math.floor(t.length * .97)], seuil = Math.max(.004, bruit * 3, haut * .09); if (haut < .012 || haut < bruit * 4) return null;
  const fort = i => f[i] > seuil && (f[i + 1] > seuil || f[i - 1] > seuil); let a = 0, b = f.length - 1; while (a < b && !fort(a)) a++; while (b > a && !fort(b)) b--; if (b - a < 8) return null;
  const de = Math.max(0, (a - 6) * P), y = x.slice(de, Math.min(x.length, (b + 14) * P, de + LONG * HZ)); let s = 0; for (const v of y) s += v * v; const g = Math.min(40, .11 / Math.sqrt(s / y.length));
  for (let i = 0; i < y.length; i++) { const v = y[i] * g, m = Math.abs(v); y[i] = (m < .35 ? v : Math.sign(v) * (.35 + .15 * Math.tanh((m - .35) / .15))) * Math.min(1, i / 120, (y.length - 1 - i) / 800); } return y;
}

/* ---------- écouter ---------- */
let ac, joue, index;
const ouvreSon = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => { }); } catch { } return ac; };
const decode = d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(ko); });
function lance(b) { arrete(); return new Promise(ok => { const s = joue = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 1.9; s.buffer = b; s.connect(g); g.connect(ac.destination); s.onended = () => ok(); s.start(); setTimeout(ok, b.duration * 1000 + 600); }); }
const arrete = () => { try { joue?.stop(); } catch { } joue = null; };
/** Le prénom dit par le conteur : on ne va chercher que ce morceau de sa voix. */
async function conteur(k) {
  index ??= await fetch(new URL('index.json', BANC)).then(r => r.json()); const e = index[k]; if (!e) throw 0;
  const r = await fetch(new URL('voix.bin', BANC), { headers: { Range: `bytes=${e[0]}-${e[0] + e[1] - 1}` } }); if (!r.ok) throw 0; const d = await r.arrayBuffer(); return decode(r.status === 206 ? d : d.slice(e[0], e[0] + e[1]));
}

/* ---------- enregistrer ---------- */
const MICRO = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder); let prise = null;
/** Enregistre jusqu'au silence qui suit le prénom, 4 secondes au plus. niveau(0 à 1) suit la voix. */
async function enregistre(niveau, pret) {
  const session = navigator.audioSession, avant = session?.type; let flux; const moi = prise = { stop() { this.fini = true; } };
  try {
    try { if (session) session.type = 'play-and-record'; } catch { }
    flux = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (moi.fini) return null; ouvreSon(); await ac.resume().catch(() => { });
    const rec = new MediaRecorder(flux), bouts = [], src = ac.createMediaStreamSource(flux), an = ac.createAnalyser(), b = new Float32Array(an.fftSize = 1024); src.connect(an); rec.ondataavailable = e => bouts.push(e.data);
    const clos = new Promise(ok => { rec.onstop = ok; }); rec.start(); pret(); const t0 = performance.now(); let fond = 1, parle = 0, tu = 0;
    await new Promise(ok => { const tour = () => { an.getFloatTimeDomainData(b); let s = 0; for (const v of b) s += v * v; s = Math.sqrt(s / b.length); const t = performance.now(); fond = t - t0 < 200 ? Math.min(fond, Math.max(.002, s)) : Math.min(fond * 1.01, Math.max(.002, s)); niveau(Math.min(1, s * 7)); if (s > Math.max(.015, fond * 4)) { parle++; tu = t; } if (moi.fini || t - t0 > 4000 || (parle > 4 && t - tu > 700)) return ok(); setTimeout(tour, 30); }; tour(); });
    rec.stop(); await clos; src.disconnect(); const d = await decode(await new Blob(bouts, { type: rec.mimeType }).arrayBuffer()), n = Math.ceil(d.duration * HZ), off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.max(1, n), HZ), s = off.createBufferSource(); s.buffer = d; s.connect(off.destination); s.start();
    return taille((await off.startRendering()).getChannelData(0).slice());
  } finally { flux?.getTracks().forEach(t => t.stop()); try { if (session) session.type = avant === 'auto' ? 'playback' : avant; } catch { } if (prise === moi) prise = null; }
}

/* ---------- la fiche ---------- */
export const HAUT = '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/></svg>', MIC = '<svg viewBox="0 0 24 24"><path d="M12 3.500a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3ZM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7"/></svg>';
let d, vu = null;
/** Ouvre la fiche d'un prénom et le fait entendre. micro : peut-on l'enregistrer ici. note : une phrase de plus. autre : l'enregistrement du joueur lui-même, s'il vient d'ailleurs. change() : appelé quand il change. */
export function fiche(nom, { micro = true, note = '', autre = null, change } = {}) {
  ouvreSon(); if (!d) { d = document.createElement('dialog'); d.id = 'd-prenom'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { arrete(); if (prise) prise.fini = true; vu = null; }); }
  const moi = vu = {}, k = prenom(nom), ok = () => vu === moi, h = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), de = () => autre || texte(nom); micro &&= MICRO;
  const dit = async () => { const t = de(); if (!t && !k) return; const p = d.querySelector('.hp'); p?.classList.add('va'); try { await lance(t ? tampon(ac, son(t)) : await conteur(k)); } catch { if (ok()) d.querySelector('p').textContent = 'Le son ne peut pas être lu ici.'; } p?.classList.remove('va'); };
  const peint = mot => {
    const t = de(); d.innerHTML = `<h2>${h(nom)}</h2><p aria-live="polite">${mot || (t ? 'Voici le prénom enregistré au micro. Le conteur s’en servira.' : k ? 'Voici comment le conteur dit ce prénom.' : 'Le conteur ne sait pas dire ce prénom. ' + (micro ? 'Enregistre-le, et il le dira avec ta voix.' : 'Il sera seulement affiché.'))}</p>${note ? `<small>${note}</small>` : ''}
${t || k ? `<button class="gros clair hp" data-p="ecoute">${HAUT} Écouter</button>` : ''}${micro ? `<button class="gros" data-p="micro">${MIC} ${t ? 'Enregistrer de nouveau' : 'Enregistrer au micro'}</button>` : ''}${t && micro ? `<button class="lien" data-p="efface">Effacer l’enregistrement</button>` : ''}<button class="lien" data-p="ferme">Fermer</button>`;
  };
  const capte = async () => {
    arrete(); d.innerHTML = `<h2>${h(nom)}</h2><p aria-live="polite">Autorise le micro…</p><div class="micro">${MIC}</div><button class="gros clair" data-p="stop">C’est dit</button>`; const o = d.querySelector('.micro'); let x = null, mot = '';
    try { x = await enregistre(n => o.style.setProperty('--n', n.toFixed(2)), () => { if (ok()) { d.querySelector('p').textContent = `Dis « ${nom} » maintenant.`; o.classList.add('va'); } }); if (!x) mot = 'Je n’ai rien entendu. Rapproche-toi du micro et réessaie.'; } catch (e) { mot = e?.name === 'NotAllowedError' ? 'Le micro est refusé. Autorise-le pour ce site dans les réglages du navigateur, puis réessaie.' : 'Le micro ne marche pas ici.'; }
    if (!ok()) return; if (x) { const t = ecrit(x); if (!garde(nom, t)) mot = 'La mémoire de ce téléphone est pleine : ce prénom ne sera pas gardé.'; else { autre = null; change?.(t); } } peint(mot); if (x && !mot) dit();
  };
  d.onclick = e => { const a = e.target.closest('[data-p]')?.dataset.p; if (a === 'ferme') d.close(); else if (a === 'ecoute') { ouvreSon(); dit(); } else if (a === 'micro') capte(); else if (a === 'stop' && prise) prise.fini = true; else if (a === 'efface') { garde(nom, null); autre = null; change?.(null); peint(); } };
  peint(); d.showModal(); dit();
}
