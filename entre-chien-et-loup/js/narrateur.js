// Le narrateur : une voix enregistrée d'avance (voix/), donc la même sur tous les téléphones, et sans réseau.
// La synthèse vocale de Safari n'est pas utilisée : ses voix changent d'un iPhone à l'autre et rien ne garantit qu'elle parle.
const VOL = { vent: .5, grillons: .35, feu: .4, chouette: .45, chouette2: .45, hurle: .6, coq: .5, tir: .9, corbeau: .5, roulement: .6, page: .5, tambour: .8, cloche: .6, volet: .5, porte: .6, touche: .35, gagne: .6 };
let ac, fond, on = true, index, voix, parole, boucles = []; const buf = {};
export let etat = 'vide';   // vide, charge, prete, absente
export const bruits = v => { on = v; if (fond) fond.gain.value = v ? 1 : 0; };
export const enMarche = () => ac?.state === 'running';
const decode = d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(ko); });
/** À appeler pendant un toucher : iOS n'ouvre le son qu'à ce moment. */
export function reveille() {
  try {
    if (!ac) {
      // Sans cette ligne, le bouton silencieux de l'iPhone coupe la voix
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
      ac = new (window.AudioContext || window.webkitAudioContext)(); fond = ac.createGain(); fond.gain.value = on ? 1 : 0; fond.connect(ac.destination);
      for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(decode).then(b => { buf[k] = b; }).catch(() => { });
    }
    if (ac.state !== 'running') return ac.resume().catch(() => { });
  } catch { ac = null; etat = 'absente'; }
  return Promise.resolve();
}
export const endors = () => { ac?.suspend?.().catch(() => { }); };
let demande;
/** Va chercher toute la voix d'un coup : la partie ne doit plus dépendre du réseau ensuite. */
export function charge() {
  if (etat === 'prete') return Promise.resolve(true);
  return demande ??= (async () => {
    etat = 'charge';
    try { const [i, v] = await Promise.all([fetch('voix/index.json').then(r => r.ok ? r.json() : Promise.reject()), fetch('voix/voix.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject())]); index = i; voix = v; etat = 'prete'; return true; } catch { etat = 'absente'; return false; } finally { demande = null; }
  })();
}
export function joue(k, apres = 0, force = 1) {
  if (!ac || !buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; g.gain.value = VOL[k] * force; s.connect(g); g.connect(fond); s.start(ac.currentTime + apres); return s;
}
/** Fond sonore en boucle, qui se croise avec lui-même pour cacher la reprise. */
export function ambiance(...noms) {
  boucles.forEach(b => { b.fin = true; clearTimeout(b.t); try { b.g.gain.setTargetAtTime(0, ac.currentTime, .6); } catch { } }); boucles = []; if (!ac) return;
  for (const k of noms) {
    const b = { g: ac.createGain() }; b.g.gain.value = 0; b.g.gain.setTargetAtTime(1, ac.currentTime, 1.200); b.g.connect(fond); boucles.push(b);
    const tour = () => { if (b.fin) return; if (!buf[k] || !enMarche()) { b.t = setTimeout(tour, 400); return; } const d = Math.max(4, buf[k].duration), s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = buf[k]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOL[k], t + 1.500); g.gain.setValueAtTime(VOL[k], t + d - 1.600); g.gain.linearRampToValueAtTime(0, t + d - .05); s.connect(g); g.connect(b.g); s.start(t); b.t = setTimeout(tour, (d - 1.600) * 1000); };
    tour();
  }
}
export const duree = cle => index?.[cle]?.[2] || 0;
export function tais() { if (parole) { const p = parole; parole = null; try { p.onended = null; p.stop(); } catch { } } }
/** Dit une réplique, et répond quand elle est finie. Si le téléphone s'interrompt, elle reprend où elle en était. */
export async function dit(cle) {
  const e = index?.[cle]; if (!ac || !e) throw new Error('pas de voix : ' + cle);
  const b = await decode(voix.slice(e[0], e[0] + e[1])); tais();
  return new Promise(ok => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 1.900; s.connect(g); g.connect(ac.destination); s.onended = () => { if (parole === s) parole = null; ok(); }; parole = s; s.start(); });
}
