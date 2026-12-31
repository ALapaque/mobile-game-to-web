// La voix de Tante Hortense, enregistrée d'avance (voix/), la musique et les bruitages. Même principe que le conteur d'Entre Chien et Loup.
const VOL = { surgit: .75, part: .45, de: .8, pas: .5, porte: .6, trouve: .55, clochette: .6, roulettes: .6, grogne: .45, tic: .4, souffle: .6, vaisselle: .5, coin: .6, touche: .35, coup: .8, orage: .8, coeur: .8, gagne: .6,
  m_menuet: .34, m_couloir: .42, m_panique: .42 };
let ac, fond, orchestre, oreille, onde, morceau, on = true, index, voix, parole; const buf = {};
export const bruits = v => { on = v; if (fond) fond.gain.value = v ? 1 : 0; };
export const enMarche = () => ac?.state === 'running';
const decode = d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(ko); });
/** À appeler pendant un toucher : iOS n'ouvre le son qu'à ce moment. */
export function reveille() {
  try {
    if (!ac) {
      // Sans cette ligne, le bouton silencieux de l'iPhone coupe la voix
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
      ac = new (window.AudioContext || window.webkitAudioContext)(); fond = ac.createGain(); fond.gain.value = on ? 1 : 0; fond.connect(ac.destination); orchestre = ac.createGain(); orchestre.connect(fond);
      oreille = ac.createAnalyser(); oreille.fftSize = 512; onde = new Uint8Array(512); oreille.connect(ac.destination);
      for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(decode).then(b => { buf[k] = b; }).catch(() => { });
    }
    if (ac.state !== 'running') return ac.resume().catch(() => { });
  } catch { ac = null; }
  return Promise.resolve();
}
export const endors = () => { ac?.suspend?.().catch(() => { }); };
let demande;
/** Va chercher toute la voix d'un coup : la partie ne dépend plus du réseau ensuite. */
export function charge() {
  if (voix) return Promise.resolve(true);
  return demande ??= (async () => { try { const [i, v] = await Promise.all([fetch('voix/index.json').then(r => r.ok ? r.json() : Promise.reject()), fetch('voix/voix.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject())]); index = i; voix = v; return true; } catch { return false; } finally { demande = null; } })();
}
export function joue(k, { apres = 0, force = 1, ton = 0 } = {}) { if (!ac || !buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = 2 ** (ton / 12); g.gain.value = VOL[k] * force; s.connect(g); g.connect(fond); s.start(ac.currentTime + apres); }
/** La musique, une à la fois. Elle se fait discrète dès que Tante Hortense parle. */
export function musique(nom) {
  if (!ac || morceau?.nom === nom) return; const t = ac.currentTime;
  if (morceau) { const m = morceau; clearTimeout(m.t); m.g.gain.setTargetAtTime(0, t, .5); setTimeout(() => { try { m.s?.stop(); } catch { } }, 3000); }
  morceau = null; if (!nom) return; const m = morceau = { nom, g: ac.createGain() }; m.g.gain.value = 0; m.g.connect(orchestre);
  // Une seconde de rab de chaque côté du fichier, pour que la boucle ne s'entende pas
  const part = () => { if (morceau !== m) return; const b = buf['m_' + nom]; if (!b) { m.t = setTimeout(part, 400); return; } const s = m.s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 1; s.loopEnd = b.duration - 1; s.connect(m.g); s.start(0, 1); m.g.gain.setTargetAtTime(VOL['m_' + nom], ac.currentTime, .8); }; part();
}
const baisse = v => orchestre?.gain.setTargetAtTime(v ? .3 : 1, ac.currentTime, v ? .15 : .7);
export const sait = cle => !!index?.[cle];
export function tais() { if (parole) { const p = parole; parole = null; try { p.s.onended = null; p.s.stop(); } catch { } baisse(false); p.ok(); } }
/** Force de la voix à cet instant, de 0 à 1 : c'est elle qui ouvre la bouche du portrait. */
export function niveau() { if (!parole || !oreille) return 0; oreille.getByteTimeDomainData(onde); let m = 0; for (const v of onde) m += (v - 128) ** 2; return Math.min(1, Math.sqrt(m / onde.length) / 26); }
/** Dit une réplique et répond quand elle est finie, ou coupée. phrase(i) prévient au début de chaque phrase. Une réplique sans voix échoue. */
export async function dit(cle, phrase) {
  const e = index?.[cle]; if (!ac || !e) throw new Error('pas de voix : ' + cle);
  const b = await decode(voix.slice(e[0], e[0] + e[1])); tais(); baisse(true);
  return new Promise(ok => {
    const s = ac.createBufferSource(), g = ac.createGain(), moi = parole = { s, ok }, debut = ac.currentTime, fins = e[4] || []; let i = 0;
    g.gain.value = 1.900; s.buffer = b; s.connect(g); g.connect(oreille); s.start(); phrase?.(0);
    const suis = () => { if (parole !== moi) return; while (i < fins.length && ac.currentTime - debut >= fins[i] - .1) phrase?.(++i); setTimeout(suis, 60); }; suis();
    s.onended = () => { if (parole !== moi) return; parole = null; baisse(false); ok(); };
  });
}
