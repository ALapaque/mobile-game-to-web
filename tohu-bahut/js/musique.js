// Les partitions. Une boucle par objet et par ambiance ; tout est écrit sur les mêmes accords, donc tout se marie.
// Percussions : un caractère par pas (X fort, x moyen, o doux, H autre frappe). Notes : « hauteur durée », durée en pas, + pour un accord, - pour un silence.
export const FAMILLES = ['Rythme', 'Fond', 'Mélodie', 'Voix'];
export const OBJETS = ['valise', 'seau', 'reveil', 'livre', 'bonbonne', 'machine', 'radio', 'lampe', 'theiere', 'arrosoir', 'gramophone', 'boule', 'poupee', 'portrait', 'nain', 'coucou'];
export const NOMS = ['Valise', 'Seau', 'Réveil', 'Livre', 'Bonbonne', 'Machine à écrire', 'Radio', 'Lampe', 'Théière', 'Arrosoir', 'Gramophone', 'Boule à neige', 'Poupée russe', 'Portrait', 'Nain de jardin', 'Coucou'];

const MATIN = {
  nom: 'Matin', bpm: 106, pas: 16, temps: 4, mesures: 4, swing: .1, accords: ['C E G A', 'A C E G', 'F A C D', 'G B D A'],
  valise: ['X......xx.x.....', 'X......xx.x.....', 'X......xx.x.....', 'X......xx.x..x..'],
  seau: ['....X......o.X..', '....X..o....X...', '....X......o.X..', '....X..o....X.xx'],
  reveil: ['x.o.x.o.x.o.x.H.', 'x.o.x.oox.o.x.o.', 'x.o.x.o.x.o.x.H.', 'x.o.x.oox.oox.H.'],
  livre: ['......x...x.....', '......x...x...x.', '......x...x.....', '......x...x.x.x.'],
  bonbonne: 'c3 3 - 3 g2 2 - 2 a2 2 g2 2 e2 2 | a2 3 - 3 e2 2 - 2 g2 2 a2 2 b2 2 | f2 3 - 3 c3 2 - 2 d3 2 c3 2 a2 2 | g2 3 - 3 d3 2 - 2 g2 2 a2 2 b2 2',
  machine: 'c4 1 - 1 e4 1 g4 1 - 1 e4 1 c5 1 - 1 g4 1 - 1 e4 1 g4 1 - 1 e4 1 a4 1 g4 1 | a3 1 - 1 c4 1 e4 1 - 1 c4 1 a4 1 - 1 e4 1 - 1 c4 1 e4 1 - 1 c4 1 g4 1 e4 1 | f4 1 - 1 a4 1 c5 1 - 1 a4 1 c5 1 - 1 a4 1 - 1 f4 1 a4 1 - 1 f4 1 a4 1 c5 1 | g4 1 - 1 b4 1 d5 1 - 1 b4 1 d5 1 - 1 b4 1 - 1 g4 1 b4 1 - 1 g4 1 a4 1 b4 1',
  radio: '- 2 e4+g4+c5 2 - 2 e4+g4+c5 1 - 3 e4+g4+c5 2 - 2 e4+g4+a4 1 - 1 | - 2 e4+a4+c5 2 - 2 e4+a4+c5 1 - 3 e4+a4+c5 2 - 2 e4+g4+c5 1 - 1 | - 2 f4+a4+c5 2 - 2 f4+a4+c5 1 - 3 f4+a4+c5 2 - 2 f4+a4+d5 1 - 1 | - 2 d4+g4+b4 2 - 2 d4+g4+b4 1 - 3 d4+g4+b4 2 - 2 d4+a4+b4 1 - 1',
  lampe: 'c4 1 e4 1 g4 1 c5 1 e5 1 g5 1 c6 4 - 6 | a3 1 c4 1 e4 1 a4 1 c5 1 e5 1 a5 4 - 6 | f4 1 a4 1 c5 1 f5 1 a5 1 c6 1 a5 4 - 6 | g4 1 b4 1 d5 1 g5 1 b5 1 d6 1 b5 4 g5 2 d5 2 b4 2',
  theiere: 'g5 2 e5 2 - 2 c5 2 e5 4 - 4 | e5 2 c5 2 - 2 a4 2 c5 4 - 4 | a5 3 g5 1 f5 2 a5 2 c6 4 - 4 | b5 2 a5 2 g5 2 d5 2 g5 5 - 3',
  arrosoir: '- 10 g4 1 a4 1 c5 1 - 1 e5 2 | - 10 e4 1 g4 1 a4 1 - 1 c5 2 | - 10 a4 1 c5 1 d5 1 - 1 c5 2 | - 8 d5 2 - 1 d5 1 d5 1 - 1 g4 2',
  gramophone: 'e4 6 g4 2 a4 2 g4 6 | c4 6 e4 2 g4 2 e4 6 | c4 6 a3 2 c4 2 d4 6 | d4 6 b3 2 d4 2 g4 4 f4 2',
  boule: '- 8 e6 1 - 1 g6 1 - 1 e6 1 - 1 c6 2 | - 8 c6 1 - 1 e6 1 - 1 c6 1 - 1 a5 2 | - 8 a5 1 - 1 c6 1 - 1 f6 1 - 1 a6 2 | - 8 g6 1 - 1 d6 1 - 1 b5 1 - 1 d6 2',
  poupee: 'c5 1 - 1 c5 1 g4 2 - 1 a4 1 c5 2 - 7 | a4 1 - 1 a4 1 e4 2 - 1 g4 1 a4 2 - 7 | c5 1 - 1 c5 1 a4 2 - 1 c5 1 f5 2 - 7 | d5 1 - 1 d5 1 b4 2 - 1 a4 1 g4 2 - 3 g4 1 a4 1 b4 2',
  portrait: 'e4+g4+c5 15 - 1 | e4+a4+c5 15 - 1 | f4+a4+c5 15 - 1 | d4+g4+b4 15 - 1',
  nain: 'c3 2 - 2 g3 2 - 2 c3 2 - 2 g3 2 - 2 | a2 2 - 2 e3 2 - 2 a2 2 - 2 e3 2 - 2 | f3 2 - 2 c3 2 - 2 f3 2 - 2 c3 2 - 2 | g3 2 - 2 d3 2 - 2 g3 2 - 2 b2 2 - 2',
  coucou: '- 4 g5 2 e5 3 - 7 | - 4 e5 2 c5 3 - 7 | - 4 c6 2 a5 3 - 7 | - 4 d6 2 b5 3 - 1 d6 2 b5 3 - 1',
};
const BAL = {
  nom: 'Bal', bpm: 176, pas: 6, temps: 2, mesures: 8, swing: 0, accords: ['D F A', 'D F A', 'G A# D', 'G A# D', 'A C# E G', 'A C# E G', 'D F A', 'A C# E G'],
  valise: ['X.....', 'X.....', 'X.....', 'X....o', 'X.....', 'X.....', 'X.....', 'X..x.x'],
  seau: ['..x.x.', '..x.x.', '..x.x.', '..x.xo', '..x.x.', '..x.x.', '..x.x.', '..xoXX'],
  reveil: ['o.x.x.', 'o.x.xo', 'o.x.x.', 'o.x.xo', 'o.x.x.', 'o.x.xo', 'o.x.x.', 'o.x.H.'],
  livre: ['......', '..X.X.', '......', '..X.X.', '......', '..X.X.', '......', 'X.X.X.'],
  bonbonne: 'd3 3 - 3 | a2 3 - 3 | g2 3 - 3 | d3 3 - 3 | a2 3 - 3 | e3 3 - 3 | d3 3 - 3 | a2 2 e2 2 c#3 2',
  machine: 'd4 1 f4 1 a4 1 d5 1 a4 1 f4 1 | d4 1 f4 1 a4 1 f5 1 d5 1 a4 1 | d4 1 g4 1 a#4 1 d5 1 a#4 1 g4 1 | d4 1 g4 1 a#4 1 g5 1 d5 1 a#4 1 | e4 1 a4 1 c#5 1 e5 1 c#5 1 a4 1 | e4 1 a4 1 c#5 1 g5 1 e5 1 c#5 1 | f4 1 a4 1 d5 1 f5 1 d5 1 a4 1 | e4 1 a4 1 c#5 1 e5 1 c#5 1 a4 1',
  radio: '- 2 f4+a4+d5 1 - 1 f4+a4+d5 1 - 1 | - 2 f4+a4+d5 1 - 1 f4+a4+d5 1 - 1 | - 2 g4+a#4+d5 1 - 1 g4+a#4+d5 1 - 1 | - 2 g4+a#4+d5 1 - 1 g4+a#4+d5 1 - 1 | - 2 g4+a4+c#5 1 - 1 g4+a4+c#5 1 - 1 | - 2 g4+a4+c#5 1 - 1 g4+a4+c#5 1 - 1 | - 2 f4+a4+d5 1 - 1 f4+a4+d5 1 - 1 | - 2 e4+a4+c#5 1 - 1 e4+a4+c#5 1 - 1',
  lampe: 'd4 1 a4 1 d5 1 f5 1 a5 2 | - 6 | g4 1 a#4 1 d5 1 g5 1 a#5 2 | - 6 | a4 1 c#5 1 e5 1 g5 1 a5 2 | - 6 | d6 1 a5 1 f5 1 d5 1 a4 1 f4 1 | e4 2 a4 2 c#5 2',
  theiere: 'a5 2 f5 2 d5 2 | a5 1 g5 1 f5 2 d5 2 | a#5 2 g5 2 d5 2 | a#5 1 a5 1 g5 2 d5 2 | c#5 2 e5 2 g5 2 | a5 1 g5 1 e5 2 c#5 2 | d5 1 e5 1 f5 2 a5 2 | a5 4 - 2',
  arrosoir: 'd4 4 - 2 | - 3 a4 1 d5 1 f5 1 | d5 4 - 2 | - 3 g4 1 a#4 1 d5 1 | c#5 4 - 2 | - 3 e4 1 a4 1 c#5 1 | d5 2 a4 2 d5 2 | e5 2 c#5 2 a4 2',
  gramophone: 'f4 6 | a4 4 f4 2 | g4 6 | a#4 4 g4 2 | g4 6 | e4 4 c#4 2 | d4 6 | e4 6',
  boule: '- 4 d6 1 f6 1 | a6 2 - 4 | - 4 d6 1 g6 1 | a#6 2 - 4 | - 4 c#6 1 e6 1 | g6 2 - 4 | f6 1 a6 1 f6 1 d6 1 f6 1 a6 1 | e6 2 c#6 2 a5 2',
  poupee: 'd5 1 - 1 a4 1 - 1 a4 1 - 1 | d5 1 e5 1 f5 1 - 1 d5 1 - 1 | d5 1 - 1 a#4 1 - 1 a#4 1 - 1 | d5 1 e5 1 g5 1 - 1 d5 1 - 1 | e5 1 - 1 c#5 1 - 1 c#5 1 - 1 | e5 1 f5 1 g5 1 - 1 e5 1 - 1 | f5 1 e5 1 d5 1 - 1 a4 1 - 1 | c#5 2 - 4',
  portrait: 'f4+a4+d5 11 - 1 | | g4+a#4+d5 11 - 1 | | g4+a4+c#5 11 - 1 | | f4+a4+d5 5 - 1 | e4+a4+c#5 5 - 1',
  nain: 'd3 2 - 4 | a2 2 - 4 | g3 2 - 4 | d3 2 - 4 | a2 2 - 4 | e3 2 - 4 | d3 2 - 4 | a2 2 a2 2 a2 2',
  coucou: '- 6 | - 2 d6 1 - 1 a5 2 | - 6 | - 2 d6 1 - 1 a#5 2 | - 6 | - 2 e6 1 - 1 c#6 2 | - 6 | e6 1 - 1 c#6 1 - 1 a5 2',
};
const MINUIT = {
  nom: 'Minuit', bpm: 82, pas: 16, temps: 4, mesures: 4, swing: .22, accords: ['A C E G', 'F A C E', 'D F A C', 'E G# B D'],
  valise: ['X.....o...x.....', 'X.....o...x.....', 'X.....o...x.....', 'X.....o...x..o..'],
  seau: ['....x.......x...', '....x.......x..o', '....x.......x...', '....x..o....x.oo'],
  reveil: ['x.ooo.x.x.ooo.H.', 'x.ooo.x.x.o.o.x.', 'x.ooo.x.x.ooo.H.', 'x.ooo.x.x.oooox.'],
  livre: ['............x...', '....x.......x...', '............x...', '....x.......x.x.'],
  bonbonne: 'a2 5 - 1 a2 1 - 1 e3 3 - 1 g2 2 a2 2 | f2 5 - 1 f2 1 - 1 c3 3 - 1 e2 2 f2 2 | d3 5 - 1 d3 1 - 1 a2 3 - 1 c3 2 d3 2 | e2 5 - 1 e2 1 - 1 b2 3 - 1 g#2 2 b2 2',
  machine: 'a3 2 e4 1 - 1 c4 2 e4 2 g4 2 e4 1 - 1 c4 2 e4 2 | a3 2 e4 1 - 1 c4 2 e4 2 a4 2 e4 1 - 1 c4 2 e4 2 | a3 2 f4 1 - 1 d4 2 f4 2 a4 2 f4 1 - 1 d4 2 f4 2 | g#3 2 e4 1 - 1 b3 2 e4 2 g#4 2 e4 1 - 1 b3 2 e4 2',
  radio: '- 4 g4+c5+e5 6 - 6 | - 4 a4+c5+e5 6 - 6 | - 4 f4+a4+c5 6 - 6 | - 4 g#4+b4+d5 6 - 6',
  lampe: 'a3 1 e4 1 a4 1 c5 1 e5 6 - 6 | c4 1 a4 1 c5 1 e5 1 a5 6 - 6 | d4 1 a4 1 d5 1 f5 1 a5 6 - 6 | e4 1 g#4 1 b4 1 e5 1 g#5 6 e5 2 b4 2 g#4 2',
  theiere: 'e5 6 d5 2 c5 4 - 4 | c5 3 d5 1 e5 4 a4 4 - 4 | f5 6 e5 2 d5 4 - 4 | b4 4 d5 4 g#4 4 - 4',
  arrosoir: '- 12 a4 1 c5 1 e5 2 | - 12 c5 1 a4 1 e4 2 | - 12 a4 1 d5 1 f5 2 | - 12 e5 1 d5 1 b4 2',
  gramophone: 'c4 4 e4 2 g4 6 e4 4 | a4 6 g4 2 e4 8 | f4 4 a4 2 c5 6 a4 4 | g#4 6 b4 2 e4 8',
  boule: '- 6 e6 2 g6 2 e6 6 | - 6 c6 2 e6 2 a6 6 | - 6 a5 2 d6 2 f6 6 | - 6 b5 2 d6 2 e6 6',
  poupee: '- 2 e5 1 e5 1 - 2 c5 2 a4 2 - 6 | - 2 e5 1 e5 1 - 2 c5 2 a4 2 - 6 | - 2 f5 1 f5 1 - 2 d5 2 a4 2 - 6 | - 2 e5 1 e5 1 - 2 d5 2 b4 2 - 2 g#4 2 b4 2',
  portrait: 'c4+e4+a4 15 - 1 | c4+e4+a4 15 - 1 | d4+f4+a4 15 - 1 | d4+g#4+b4 15 - 1',
  nain: 'a2 3 - 5 e3 3 - 5 | f3 3 - 5 c3 3 - 5 | d3 3 - 5 a2 3 - 5 | e3 3 - 5 b2 3 - 5',
  coucou: '- 8 c6 2 a5 4 - 2 | - 8 c6 2 a5 4 - 2 | - 8 d6 2 a5 4 - 2 | - 8 d6 2 b5 4 - 2',
};

const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const hauteur = s => { const m = /^([a-g])(#?)(\d)$/.exec(s); if (!m) throw Error('note ' + s); return NOTE[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1); };
/** Une ambiance prête à jouer : jeu[objet][pas] = [{ n: hauteurs ou frappe, d: durée en pas, v: force }] */
function lire(a) {
  const total = a.pas * a.mesures;
  const jeu = OBJETS.map((o, k) => {
    const t = Array.from({ length: total }, () => null);
    if (k < 4) a[o].forEach((m, i) => { if (m.length !== a.pas) throw Error(`${a.nom} ${o} mesure ${i}`); [...m].forEach((c, j) => { if (c !== '.') t[i * a.pas + j] = { n: [c === 'H' ? 1 : 0], d: 1, v: { X: 1, x: .75, o: .4, H: .7 }[c] }; }); });
    else {
      const mes = a[o].split('|').map(s => s.trim()); if (mes.length !== a.mesures) throw Error(`${a.nom} ${o}`); let p = 0;
      mes.forEach((m, i) => { const w = m ? m.split(/\s+/) : []; for (let j = 0; j < w.length; j += 2) { const d = +w[j + 1]; if (!(d > 0)) throw Error(m); if (w[j] !== '-') t[p] = { n: w[j].split('+').map(hauteur), d, v: p % a.pas === 0 ? 1 : .88 }; p += d; } if (p < (i + 1) * a.pas && !(mes[i + 1] === '')) throw Error(`${a.nom} ${o} mesure ${i} : ${p}`); });
      if (p !== total) throw Error(`${a.nom} ${o} : ${p}/${total}`);
    }
    return t;
  });
  return { ...a, total, jeu, dt: 60 / a.bpm / a.temps };
}
export const AMBIANCES = [MATIN, BAL, MINUIT].map(lire);
