// La voix de Monsieur Malemort, enregistrée d'avance (voix/), les nappes et les bruits de la maison. Même principe que le conteur d'Entre Chien et Loup.
const VOL = { surgit: .95, cri: 1, part: .5, de: .6, pas: .5, porte: .6, trouve: .5, clochette: .7, rampe: .7, grogne: .7, tic: .4, vaisselle: .5, coin: .8, touche: .3, coup: .8, coeur: .9, gagne: .7,
  ongles: .6, haleine: .8, lourds: .7, grince: .5, coups: .6, murmures: .6, eteint: .6, m_menuet: .4, m_couloir: .46, m_panique: .5 };
let ac, fond, orchestre, oreille, piece, onde, morceau, on = true, index, voix, parole; const buf = {};
export const bruits = v => { on = v; if (fond) fond.gain.value = v ? 1 : 0; };
export const enMarche = () => ac?.state === 'running';
const decode = d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(ko); });
/** À appeler pendant un toucher : iOS n'ouvre le son qu'à ce moment. */
export function reveille() {
  try {
    if (!ac) {
      // Sans cette ligne, le bouton silencieux de l'iPhone coupe la voix
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
      ac = new (window.AudioContext || window.webkitAudioContext)(); // Un limiteur : le cri tombe sur tout le reste sans saturer
      const sortie = ac.createDynamicsCompressor(); sortie.threshold.value = -5; sortie.knee.value = 4; sortie.ratio.value = 14; sortie.attack.value = .002; sortie.release.value = .12; sortie.connect(ac.destination);
      fond = ac.createGain(); fond.gain.value = on ? 1 : 0; fond.connect(sortie); orchestre = ac.createGain(); orchestre.connect(fond);
      oreille = ac.createAnalyser(); oreille.fftSize = 512; onde = new Uint8Array(512); oreille.connect(sortie);
      // Sa voix résonne dans une pièce vide
      piece = ac.createConvolver(); const n = ac.sampleRate * 2 | 0, imp = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); let p = 0; for (let i = 0; i < n; i++) { p += ((Math.random() * 2 - 1) - p) * .35; d[i] = p * Math.exp(-i / n * 6); } } piece.buffer = imp; const retour = ac.createGain(); retour.gain.value = .5; piece.connect(retour); retour.connect(sortie);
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
export function joue(k, { apres = 0, force = 1, ton = 0, cote = 0 } = {}) { if (!ac || !buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = 2 ** (ton / 12); g.gain.value = VOL[k] * force; s.connect(g); ou(g, cote).connect(fond); s.start(ac.currentTime + apres); }
/** À gauche (-1) ou à droite (1). */
function ou(g, cote) { if (!cote || !ac.createStereoPanner) return g; const p = ac.createStereoPanner(); p.pan.value = cote; g.connect(p); return p; }
/** La musique, une à la fois. Elle se fait discrète dès qu'il parle. */
export function musique(nom) {
  if (!ac || morceau?.nom === nom) return; const t = ac.currentTime;
  if (morceau) { const m = morceau; clearTimeout(m.t); m.g.gain.setTargetAtTime(0, t, .5); setTimeout(() => { try { m.s?.stop(); } catch { } }, 3000); }
  morceau = null; if (!nom) return; const m = morceau = { nom, g: ac.createGain() }; m.g.gain.value = 0; m.g.connect(orchestre);
  // Une seconde de rab de chaque côté du fichier, pour que la boucle ne s'entende pas
  const part = () => { if (morceau !== m) return; const b = buf['m_' + nom]; if (!b) { m.t = setTimeout(part, 400); return; } const s = m.s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 1; s.loopEnd = b.duration - 1; s.connect(m.g); s.start(0, 1); m.g.gain.setTargetAtTime(VOL['m_' + nom], ac.currentTime, .8); }; part();
}
let coupee = false;
const baisse = v => orchestre?.gain.setTargetAtTime(coupee ? 0 : v ? .35 : 1, ac.currentTime, v || coupee ? .15 : .7);
/** Coupe net la musique : le silence d'avant. */
export function silence(v) { coupee = v; baisse(!!parole); }
/** Un prénom soufflé quelque part dans la maison, sans rien interrompre. */
export async function murmure(cle) {
  const e = index?.[cle]; if (!ac || !e || parole || !on) return; const b = await decode(voix.slice(e[0], e[0] + e[1])).catch(() => null); if (!b || parole) return;
  const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = b; s.playbackRate.value = .84; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .5; g.gain.value = .5; s.connect(f); f.connect(g); ou(g, Math.random() < .5 ? -.9 : .9).connect(fond); g.connect(piece); s.start();
}
export const sait = cle => !!index?.[cle];
export function tais() { if (parole) { const p = parole; parole = null; try { p.s.onended = null; p.s.stop(); } catch { } baisse(false); p.ok(); } }
/** Force de la voix à cet instant, de 0 à 1 : c'est elle qui ouvre sa bouche. */
export function niveau() { if (!parole || !oreille) return 0; oreille.getByteTimeDomainData(onde); let m = 0; for (const v of onde) m += (v - 128) ** 2; return Math.min(1, Math.sqrt(m / onde.length) / 26); }
/** Dit une réplique et répond quand elle est finie, ou coupée. phrase(i) prévient au début de chaque phrase. Une réplique sans voix échoue. */
export async function dit(cle, phrase) {
  const e = index?.[cle]; if (!ac || !e) throw new Error('pas de voix : ' + cle);
  const b = await decode(voix.slice(e[0], e[0] + e[1])); tais(); baisse(true);
  return new Promise(ok => {
    const s = ac.createBufferSource(), g = ac.createGain(), moi = parole = { s, ok }, debut = ac.currentTime, fins = e[4] || []; let i = 0;
    g.gain.value = 1.900; s.buffer = b; s.connect(g); g.connect(oreille); g.connect(piece); s.start(); phrase?.(0);
    const suis = () => { if (parole !== moi) return; while (i < fins.length && ac.currentTime - debut >= fins[i] - .1) phrase?.(++i); setTimeout(suis, 60); }; suis();
    s.onended = () => { if (parole !== moi) return; parole = null; baisse(false); ok(); };
  });
}
