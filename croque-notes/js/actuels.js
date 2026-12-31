// Les morceaux metal et pop, tous originaux. Même écriture que js/morceaux.js, en doubles croches (16 par mesure).
// plan : la section de chaque mesure. sections : ce que joue le groupe, un signe par double croche.
//   g guitares : x étouffé, O accord ouvert, 1 à 9 accord ouvert plus haut d'autant de demi-tons. b basse : x fondamentale, o octave (sans b, elle suit la guitare).
//   k grosse caisse, s caisse claire (t et T : toms), h cymbales : x fermée, o ouverte, c crash, n chine. a arpège de synthé (0 à 3 : note de l'accord). c : accords de synthé brefs. n : nappe tenue.
// voix : les instruments que joue le joueur. Dans une section « seul », il joue lui-même les accords de guitare.
const j = (...a) => a.join(' | '), rep = (s, n) => Array(n).fill(s).join(' | '), plan = s => s.replace(/([A-Z])(\d+)/g, (_, l, n) => l.repeat(+n));
const R = '----------------', ROULE = '----x---x-xxtTtT';

/* ---------- le dancing ---------- */
const POP = [['synthe', 1], ['piano', .55]];
const SUCRE_V = 'e5:4 g5:4 g5:2 a5:2 g5:4 | e5:4 c5:4 e5:8 | f5:4 a5:4 a5:2 g5:2 f5:4 | g5:8 d5:8 | e5:4 g5:4 g5:2 a5:2 c6:4 | a5:4 e5:4 c5:8 | f5:4 e5:4 f5:2 a5:2 g5:4 | g5:12 -:4', cSucreV = rep('C | Am | F | G', 2);
const SUCRE_R = 'a5:6 a5:2 c6:4 a5:4 | b5:6 g5:2 d5:8 | g5:6 g5:2 b5:4 g5:4 | a5:6 e5:2 c5:8 | a5:4 a5:2 g5:2 f5:4 a5:4 | b5:4 b5:2 a5:2 g5:4 b5:4 | c6:8 g5:4 e5:4 | c6:12 -:4', cSucreR = 'F | G | Em | Am | F | G | C | C';
const SUCRE_P = 'c6:4 b5:4 a5:8 | a5:4 g5:4 f5:8 | f5:4 a5:4 d6:8 | b5:8 d6:4 b5:4';
const MINUIT_V = 'a5:2 a5:2 -:2 e5:2 a5:2 b5:2 c6:4 | a5:6 f5:2 c5:8 | g5:2 g5:2 -:2 e5:2 g5:2 a5:2 g5:4 | d5:6 e5:2 g5:8 | a5:2 a5:2 -:2 e5:2 a5:2 b5:2 c6:4 | c6:6 a5:2 f5:8 | e5:2 g5:2 c6:4 b5:4 g5:4 | b5:12 -:4';
const MINUIT_R = 'c6:4 a5:2 c6:4 a5:2 c6:4 | d6:4 b5:2 d6:4 b5:2 g5:4 | e6:6 d6:2 c6:4 a5:4 | g5:6 e5:2 g5:8 | c6:4 a5:2 c6:4 a5:2 c6:4 | d6:4 b5:2 g5:4 b5:2 d6:4 | e6:6 d6:2 c6:4 b5:4 | a5:12 -:4', MINUIT_P = 'f5:2 a5:2 d6:4 a5:8 | g5:2 b5:2 e6:4 b5:8 | a5:2 c6:2 f6:4 c6:8 | b5:2 d6:2 g6:4 d6:8';
const FONDANT_V = 'b5:3 a5:3 g5:2 e5:4 g5:4 | e5:3 g5:3 c6:2 b5:8 | b5:3 a5:3 g5:2 d5:4 g5:4 | a5:3 f#5:3 d5:2 a5:8 | b5:3 a5:3 g5:2 e5:4 b5:4 | c6:3 b5:3 g5:2 e5:8 | d5:3 g5:3 b5:2 d6:4 b5:4 | a5:12 -:4';
const FONDANT_R = 'e6:3 d6:3 c6:2 g5:4 c6:4 | d6:3 c6:3 a5:2 f#5:8 | g5:3 b5:3 e6:2 d6:4 b5:4 | d6:6 b5:2 g5:8 | e6:3 d6:3 c6:2 g5:4 c6:4 | d6:3 c6:3 a5:2 d6:4 a5:4 | b5:3 a5:3 g5:2 d5:4 b5:4 | g5:12 -:4', cFondantR = 'C | D | Em | G | C | D | G | G';
const NEON_V = 'd5:2 f5:2 a5:2 d6:4 a5:2 f5:4 | d5:2 f5:2 bb5:2 d6:4 bb5:2 f5:4 | c5:2 f5:2 a5:2 c6:4 a5:2 f5:4 | e5:2 g5:2 c6:2 e6:4 c6:2 g5:4 | d5:2 f5:2 a5:2 d6:4 a5:2 f5:4 | d5:2 f5:2 bb5:2 d6:4 bb5:2 f5:4 | c6:4 a5:4 f5:2 g5:2 a5:4 | g5:12 -:4';
const NEON_R = 'd6:2 d6:2 -:2 a5:2 d6:2 e6:2 f6:4 | d6:2 d6:2 -:2 bb5:2 d6:2 e6:2 f6:4 | c6:2 c6:2 -:2 a5:2 c6:2 d6:2 f6:4 | e6:4 d6:4 c6:4 g5:4 | d6:2 d6:2 -:2 a5:2 d6:2 e6:2 f6:4 | d6:2 d6:2 -:2 bb5:2 d6:2 e6:2 f6:4 | c6:2 a5:2 c6:2 e6:4 d6:2 c6:4 | d6:12 -:4', NEON_P = 'bb5:8 d6:8 | f6:8 d6:8 | c6:8 a5:8 | g5:4 c6:4 e6:4 g6:4';
const pop = (v, r, p) => ({ V: { n: 1, k: 'x-------x-------', s: '----c-------c---', h: '--x---x---x---x-', b: 'x-----x-x-------', c: 'x-----x---------', ...v }, R: { n: 1, k: 'x---x---x---x---', s: '----c-------c---', h: '--o---o---o---o-', b: 'x-xox-xox-xox-xo', a: '0-2-1-3-0-2-1-3-', c: '--x---x---x---x-', ...r }, P: { n: 1, k: 'x---------------', s: R, h: 'x---x---x---x---', b: 'x---------------', a: '0-1-2-3-2-1-0-1-', c: 'x-------x-------', ...p } });

/* ---------- la fonderie ---------- */
const METAL = [['solo', 1.15]];
const FER_V = 'e5:4 e5:4 g5:2 f#5:2 e5:4 | b4:4 e5:4 e5:8 | g5:4 g5:4 b5:2 a5:2 g5:4 | a5:4 e5:4 c5:8 | e5:4 e5:4 g5:2 f#5:2 e5:4 | b5:4 g5:4 e5:8 | c6:4 b5:4 g5:4 e5:4 | d#5:4 f#5:4 b5:8', cFerV = 'Em | Em | G | Am | Em | Em | C | B';
const FER_R = 'e6:6 d6:2 c6:4 g5:4 | d6:6 c6:2 a5:4 f#5:4 | g5:4 b5:4 e6:8 | b5:4 a5:2 g5:2 e5:8 | e6:6 d6:2 c6:4 g5:4 | d6:4 f#6:4 a5:8 | b5:4 d#6:4 f#6:4 d#6:4 | e6:12 -:4', cFerR = 'C | D | Em | Em | C | D | B | Em';
const FER_S = 'e5:4 -:4 e5:4 -:4 | e5:2 e5:2 g5:4 a5:4 g5:4 | e5:4 -:4 e5:4 -:4 | bb5:4 a5:4 g5:4 e5:4';
const PILON_V = 'a5:2 a5:2 a5:4 c6:2 b5:2 a5:4 | e5:2 e5:2 a5:4 e5:8 | f5:2 f5:2 a5:4 c6:2 a5:2 f5:4 | g#5:4 b5:4 e5:8 | a5:2 a5:2 a5:4 c6:2 b5:2 a5:4 | e5:2 a5:2 c6:4 e6:8 | d6:4 c6:4 a5:4 f5:4 | e5:4 g#5:4 b5:8', cPilonV = 'Am | Am | F | E | Am | Am | F | E';
const PILON_R = 'e6:8 c6:4 a5:4 | f6:6 e6:2 c6:8 | e6:6 d6:2 c6:4 g5:4 | b5:4 d6:4 g5:8 | e6:8 c6:4 a5:4 | f6:4 e6:4 c6:4 a5:4 | b5:4 g#5:4 b5:4 e6:4 | a5:12 -:4', cPilonR = 'Am | F | C | G | Am | F | E | Am';
const PILON_S = 'a4:2 -:2 a4:2 -:2 c5:4 a4:4 | a4:2 a4:2 -:4 bb4:4 a4:4 | a4:2 -:2 a4:2 -:2 c5:4 d5:4 | d#5:4 d5:4 c5:4 a4:4';
const SERRE_V = 'f#5:2 b5:2 d6:4 c#6:2 b5:2 f#5:4 | d5:2 f#5:2 b5:4 a5:2 f#5:2 d5:4 | g5:2 b5:2 d6:4 b5:2 a5:2 g5:4 | a5:4 c#6:4 e6:4 c#6:4 | f#5:2 b5:2 d6:4 c#6:2 b5:2 f#5:4 | b5:2 d6:2 f#6:4 e6:2 d6:2 b5:4 | g5:4 b5:4 d6:4 g6:4 | f#6:4 c#6:4 a#5:8', cSerreV = 'Bm | Bm | G | A | Bm | Bm | G | F#';
const SERRE_R = 'b5:4 d6:8 b5:4 | c#6:4 e6:8 c#6:4 | d6:4 f#6:8 e6:4 | d6:6 a5:2 f#5:8 | b5:4 d6:4 g6:4 f#6:4 | e6:4 c#6:4 a5:4 c#6:4 | a#5:4 c#6:4 f#6:4 e6:4 | d6:4 c#6:4 b5:8', cSerreR = 'G | A | Bm | D | G | A | F# | Bm';
const SERRE_S = 'b4:6 b4:2 -:4 b4:4 | b4:3 b4:3 b4:2 c5:4 b4:4 | b4:6 b4:2 -:4 d5:4 | b4:3 b4:3 b4:2 f5:4 e5:4 | b4:6 b4:2 -:4 b4:4 | b4:3 b4:3 b4:2 c5:4 b4:4 | d5:4 c#5:4 c5:4 b4:4 | b4:12 -:4';
const RAGE_V = 'e5:2 g5:2 b5:2 e6:2 d6:2 b5:2 g5:4 | e5:2 g5:2 b5:2 g5:2 f#5:4 e5:4 | c5:2 e5:2 g5:2 c6:2 b5:2 g5:2 e5:4 | d5:2 f#5:2 a5:2 d6:2 c6:4 a5:4 | e5:2 g5:2 b5:2 e6:2 d6:2 b5:2 g5:4 | e6:2 d6:2 b5:2 g5:2 a5:4 b5:4 | c6:4 e6:4 g6:4 e6:4 | f#6:4 d#6:4 b5:8', cRageV = 'Em | Em | C | D | Em | Em | C | B';
const RAGE_R = 'g5:4 c6:4 e6:8 | d6:6 b5:2 g5:8 | a5:4 d6:4 f#6:8 | g6:4 f#6:4 e6:8 | e6:4 c6:4 g5:4 e6:4 | d6:4 b5:4 g5:4 b5:4 | d#6:4 f#6:4 b5:4 d#6:4 | e6:12 -:4', cRageR = 'C | G | D | Em | C | G | B | Em';
const RAGE_S = 'e5:8 -:4 e5:4 | f5:4 e5:4 -:8 | e5:8 -:4 e5:4 | g5:4 f5:4 e5:8 | e5:6 e5:6 e5:4 | f5:4 e5:4 -:4 e5:4 | bb5:4 a5:4 g5:4 f5:4 | e5:12 -:4';
const MARCHE = { k: 'x---x---x---x---', s: '----x-------x---', h: '--x---x---x---x-' }, REFRAIN = { g: 'O-------O---O---', k: 'x---x-x-x---x-x-', s: '----x-------x---', h: 'o---o---o---o---', n: 1, a: '0---2---1---2---' }, SEUL = { seul: 1, n: 1, k: 'x-----x---x-----', s: '--------x-------', h: 'n---n---n---n---' };

export const ACTUELS = [
  { id: 'sucre', name: 'Sucre glace', by: 'Pop', bpm: 108, notes: j(SUCRE_V, SUCRE_R, SUCRE_P, SUCRE_R), chords: j(cSucreV, cSucreR, 'Am | F | Dm | G', cSucreR), plan: 'V8R8P4R8', voix: POP, sections: pop({}, { k: 'x-----x-x-------', b: 'x-----x-x-----x-', h: '--x---x---x---x-' }) },
  { id: 'fondant', name: 'Cœur fondant', by: 'Pop', bpm: 98, notes: j(FONDANT_V, FONDANT_R, FONDANT_R), chords: j(rep('Em | C | G | D', 2), cFondantR, cFondantR), plan: 'V8R8R8', voix: POP, sections: pop({ k: 'x-----x---x-----', b: 'x-----x---x-----' }, { k: 'x--x--x---x--x--', b: 'x--x--x---x--x--', h: 'x-x-x-x-x-x-x-x-', a: '0--1--2-3--2--1-' }) },
  { id: 'minuit', name: 'Minuit moins le quart', by: 'Pop', bpm: 118, notes: j(MINUIT_V, MINUIT_R, MINUIT_P, MINUIT_R), chords: j(rep('Am | F | C | G', 2), 'F | G | Am | C | F | G | Am | Am', 'Dm | Em | F | G', 'F | G | Am | C | F | G | Am | Am'), plan: 'V8R8P4R8', voix: POP, sections: pop({ k: 'x---x---x---x---', b: 'x-x-x-x-x-x-x-x-' }, { s: '----x-------x---' }) },
  { id: 'neon', name: 'Néon cacao', by: 'Électro', bpm: 126, duo: 4, notes: j(NEON_V, NEON_R, NEON_P, NEON_R), chords: j(rep('Dm | Bb | F | C', 2), 'Dm | Bb | F | C | Dm | Bb | F C | Dm', 'Gm | Bb | F | C', 'Dm | Bb | F | C | Dm | Bb | F C | Dm'), plan: 'V8R8P4R8', voix: POP, sections: pop({ k: 'x---x---x---x---' }, { b: '--x---x---x---x-', h: 'x-o-x-o-x-o-x-o-' }) },

  { id: 'fer', name: 'Dent de fer', by: 'Metal industriel', bpm: 116, notes: j(FER_V, FER_R, FER_S, FER_R), chords: j(cFerV, cFerR, rep('Em', 4), cFerR), plan: 'V8R8S4R8', voix: METAL, sections: { V: { ...MARCHE, g: 'x-xxO---x-xxO---', n: 1 }, R: { ...REFRAIN, k: MARCHE.k }, S: { ...SEUL, k: 'x---x---x---x---', s: '----x-------x---' } } },
  { id: 'pilon', name: 'Marteau-pilon', by: 'Metal industriel', bpm: 132, duo: 4, notes: j(PILON_V, PILON_R, PILON_V, PILON_S, PILON_R), chords: j(cPilonV, cPilonR, cPilonV, rep('Am', 4), cPilonR), plan: 'V8R8V8S4R8', voix: METAL, sections: { V: { ...MARCHE, g: 'O--xx-xxO--xx-3-', n: 1, a: '0-0-1-0-2-0-1-0-' }, R: REFRAIN, S: { ...SEUL, k: 'x---x---x---x---', s: '----x-------x---' } } },
  { id: 'serree', name: 'Mâchoire serrée', by: 'Metalcore', bpm: 146, duo: 4, notes: j(SERRE_V, SERRE_R, SERRE_V, SERRE_S, SERRE_R), chords: j(cSerreV, cSerreR, cSerreV, rep('Bm', 8), cSerreR), plan: 'V8R8V8S8R8', voix: METAL, sections: { V: { g: 'xx-xx-xxO-xx-xO-', k: 'xx-xx-xxx-xx-xx-', s: '----x-------x---', h: 'o---o---o---o---' }, R: { ...REFRAIN, g: 'O---O---O---O-O-' }, S: { ...SEUL, k: 'x-----x-----x---' } } },
  { id: 'rage', name: 'Rage de dents', by: 'Metalcore', bpm: 164, duo: 4, notes: j(RAGE_V, RAGE_R, RAGE_V, RAGE_S, RAGE_R), chords: j(cRageV, cRageR, cRageV, rep('Em', 8), cRageR), plan: 'V8R8V8S8R8', voix: METAL, sections: { V: { g: 'x-xxx-xxx-xxO-1-', k: 'x-xxx-xxx-xxx-x-', s: '----x-------x---', h: 'o---o---o---o---' }, R: { ...REFRAIN, k: 'x-x-x-x-x-x-x-x-' }, S: SEUL } },
].map(m => ({ unit: 4, bar: 16, gap: 2, roule: ROULE, ...m, style: 'groupe', plan: plan(m.plan) }));
