// Les morceaux classiques ; ceux d'aujourd'hui sont dans js/actuels.js. Une note : nom, octave, puis « : » et sa durée en unités (1 par défaut). « - » est un silence, « ~ » prolonge la note d'avant, « | » sépare les mesures.
// unit : unités par temps. bar : unités par mesure. gap : écart minimal entre deux touches, en unités ; les notes plus rapprochées sont jouées par la touche d'avant.
// duo : une double touche toutes les n mesures. rush : le tempo est multiplié par ce nombre d'ici la fin. swing : croches inégales.
import { ACTUELS } from './actuels.js';
const up = s => s.replace(/([a-g][#b]?)(\d)/g, (_, n, o) => n + (+o + 1));   // une octave plus haut
const j = (...a) => a.join(' | ');

const LUNE = 'c5:2 c5:2 c5:2 d5:2 | e5:4 d5:4 | c5:2 e5:2 d5:2 d5:2 | c5:8', LUNE_B = 'd5:2 d5:2 d5:2 d5:2 | a4:4 a4:4 | d5:2 c5:2 b4:2 a4:2 | g4:8';
const LUNE2 = 'c5 e5 c5 e5 c5 e5 d5 f5 | e5:2 g5:2 d5:2 f5:2 | c5 e5 e5 g5 d5 f5 b4 d5 | c5:4 g5:4';
const cLune = 'C C C G7 | C G7 | C C G7 G7 | C', cLuneB = 'G | D7 | G D7 | G7';

const PONT = 'g4:2 g4:2 g4:4 | a4:2 a4:2 a4:4 | b4:2 c5:2 d5:2 g4:2 | f#4:2 g4:2 a4:2 d4:2 | g4:2 g4:2 g4:4 | a4:2 a4:2 a4:4 | b4:2 c5:2 d5:2 g4:2 | a4:2 f#4:2 g4:4', cPont = 'G | D7 | G | D7 | G | D7 | G | D7 G';
const JACQUES = 'g4:2 a4:2 b4:2 g4:2 | g4:2 a4:2 b4:2 g4:2 | b4:2 c5:2 d5:4 | b4:2 c5:2 d5:4 | d5 e5 d5 c5 b4:2 g4:2 | d5 e5 d5 c5 b4:2 g4:2 | g4:2 d4:2 g4:4 | g4:2 d4:2 g4:4', cJacques = 'G D7 G G | G D7 G G | G D7 G G | G D7 G G | G | G | G D7 G G | G D7 G G';

const GALOP = 'c5:4 | d5 f5 e5 d5 | g5:2 g5:2 | g5 a5 e5 f5 | d5:2 d5:2 | d5 f5 e5 d5 | c5 c6 b5 a5 | g5 f5 e5 d5 | c5:4 | d5 f5 e5 d5 | g5:2 g5:2 | g5 a5 e5 f5 | d5:2 d5:2 | d5 f5 e5 d5 | c5 g5 d5 e5 | c5:4';
const cGalop = 'C | G7 | C | C | G7 | G7 | C | G7 | C | G7 | C | C | G7 | G7 | C G7 | C';
const GALOP_B = 'e5:2 g5:2 | c6:4 | b5:2 a5:2 | g5:4 | e5:2 g5:2 | b5:4 | a5:2 f#5:2 | g5:4', cGalopB = 'C | C | D7 | G | Em | Em | D7 | G7';

const VALSE = 'a5:4 e5:2 | c5:2 e5:2 a5:2 | g#5:4 e5:2 | b4:2 e5:2 g#5:2 | g5:4 e5:2 | c#5:2 e5:2 g5:2 | f5:6 | -:2 d5:2 f5:2 | a5:4 f5:2 | d5:2 f5:2 a5:2 | e5:4 c5:2 | a4:2 c5:2 e5:2 | d#5:2 e5:2 f#5:2 | e5:2 d5:2 b4:2 | a4:6 | -:6';
const cValse = 'Am | Am | E7 | E7 | A7 | A7 | Dm | Dm | Dm | Dm | Am | Am | B7 | E7 | Am | Am';
const VALSE_B = 'e5:2 c#5:2 e5:2 | a5:6 | b5:2 a5:2 f#5:2 | e5:6 | e5:2 d5:2 e5:2 | b5:6 | a5:2 g#5:2 f#5:2 | e5:6 | e5:2 c#5:2 e5:2 | a5:6 | c#6:2 b5:2 a5:2 | f#5:6 | f#5:2 a5:2 d6:2 | c#6:4 a5:2 | b5:2 c#6:2 b5:2 | a5:6', cValseB = 'A | A | D | A | E7 | E7 | E7 | A | A | A7 | A7 | D | D | A | E7 | A';

const SAINTS = '-:2 c5:2 e5:2 f5:2 | g5:8 | -:2 c5:2 e5:2 f5:2 | g5:8 | -:2 c5:2 e5:2 f5:2 | g5:4 e5:4 | c5:4 e5:4 | d5:8 | -:2 e5:2 e5:2 d5:2 | c5:6 c5:2 | e5:4 g5:2 g5:2 | f5:8 | -:4 e5:2 f5:2 | g5:4 e5:4 | c5:4 d5:4 | c5:8';
const SAINTS2 = '-:2 c5:2 e5:2 f5:2 | g5:3 a5 g5:2 e5:2 | c5:2 c5:2 e5:2 f5:2 | g5:3 a5 bb5:2 g5:2 | c6:2 c5:2 e5:2 f5:2 | g5:3 a5 e5:4 | c5:3 d5 e5:4 | d5:2 f5:2 a5:2 b5:2 | -:2 e5:2 e5:2 d5:2 | c5:3 e5 g5:2 c5:2 | e5:4 g5:2 g5:2 | f5:3 a5 c6:4 | -:4 e5:2 f5:2 | g5:3 a5 e5:4 | c5:3 e5 d5:4 | c5:4 c6:4';
const cSaints = 'C | C | C | C | C | C | C | G7 | G7 | C | C7 | F | Fm | C | C G7 | C';

const LUCIOLES = 'd5:3 e5 g5:4 | f#5:3 e5 d5:4 | e5:3 f#5 a5:2 g5:2 | d5:8 | c5:3 d5 e5:2 g5:2 | b4:3 d5 g5:4 | a4:2 c5:2 e5:2 d5:2 | d5:8 | d5:3 e5 g5:4 | f#5:3 e5 d5:4 | e5:3 f#5 a5:2 g5:2 | b5:4 a5:2 g5:2 | e5:3 g5 c6:2 b5:2 | g5:2 d5:2 b4:4 | a5:3 g5 f#5:4 | g5:8';
const cLucioles = 'G | Bm | C | G | C | Em | Am | D7 | G | Bm | C | Em | C | G | D7 | G';

const RAG_1 = 'e5 c6:2 e5 c6:2 e5 c6 | ~:5 c6 d6 d#6 | e6 c6 d6 e6:2 b5 d6:2';
const RAG = j(RAG_1, 'c6:6 d5 d#5', 'e5 c6:2 e5 c6:2 e5 c6 | ~:6 a5 g5 | f#5 a5 c6 e6:2 d6 c6 a5 | d6:6 d5 d#5', RAG_1, 'c6:6 c6 d6 | e6 c6 d6 e6:2 c6 d6 c6 | e6 c6 d6 e6:2 c6 d6 c6 | e6 c6 d6 e6:2 b5 d6:2');
const cRag = 'C C7 | F | C G7 | C | C C7 | F | D7 | G7 | C C7 | F | C G7 | C | C | C | C G7';
const RAG_B = 'c6:4 e5 f5 g5:2 | a5 g5 e5:2 c5:4 | a5 b5 c6 a5:2 g5 e5:2 | d5:4 g5:4 | e5 f5 g5 a5:2 g5 e5:2 | a5 c6 a5 f5:2 a5 c6:2 | g5 e5 c5 e5:2 d5 b4:2 | c5:6 d5 d#5', cRagB = 'C | C | F C | G7 | C C7 | F | C G7 | C';

const BOOGIE = 'c5 e5 g5 a5 bb5 a5 g5 e5 | c5 e5 g5 a5 c6:4 | c5 e5 g5 a5 bb5 a5 g5 e5 | g5:2 e5:2 c5:4 | f5 a5 c6 d6 eb6 d6 c6 a5 | f5 a5 c6:2 a5:4 | c5 e5 g5 a5 bb5 a5 g5 e5 | g5:2 e5:2 c5:4 | g5 b5 d6 e6 f6 e6 d6 b5 | f5 a5 c6 d6 c6 a5 f5:2 | c6:2 a5 g5 e5:2 c5:2';
const BOOGIE_B = 'c6:2 c6 bb5 g5:4 | -:2 eb5 e5 g5:4 | c6:2 c6 bb5 g5:2 e5:2 | c5:8 | c6:2 c6 d6 a5:4 | -:2 g#5 a5 c6:4 | g5:2 g5 a5 e5:4 | c5:2 eb5 e5 g5:4 | d6:2 b5 g5 b5:2 d6:2 | c6:2 a5 f5 a5:2 c6:2 | e5 g5 a5 g5 e5:2 d5:2 | c5:4 g4:4';
const cBlues = 'C | C | C | C7 | F | F | C | C | G7 | F | C';

const ODE = 'e5:2 e5:2 f5:2 g5:2 | g5:2 f5:2 e5:2 d5:2 | c5:2 c5:2 d5:2 e5:2', ODE_A = j(ODE, 'e5:3 d5 d5:4'), ODE_Z = j(ODE, 'd5:3 c5 c5:4');
const ODE_B = 'd5:2 d5:2 e5:2 c5:2 | d5:2 e5 f5 e5:2 c5:2 | d5:2 e5 f5 e5:2 d5:2 | c5:2 d5:2 g4:4', cOde = 'C | G7 | C | C G7', cOdeZ = 'C | G7 | C | G7 C', cOdeB = 'G7 C | G7 C | G7 E7 | Am D7 G G';

const NUIT = 'g5:2 - d5 g5:2 - d5 | g5 d5 g5 b5 d6:4 | c6:2 - a5 c6:2 - a5 | c6 a5 f#5 a5 d5:4 | g5:2 g5:3 b5 a5 g5 | g5 f#5 f#5:3 a5 c6 f#5 | a5 g5 g5:3 b5 a5 g5 | g5 f#5 f#5:3 a5 c6 f#5 | g5 g5 f#5 g5 a5 a5 g5 a5 | b5:2 g5:2 d5:4', cNuit = 'G | G | D7 | D7 | G | D7 | G | D7 | G D7 | G';
const NUIT_B = 'b5:4 a5:2 g5:2 | f#5:3 g5 a5:4 | c6:4 b5:2 a5:2 | g5:3 a5 b5:4 | e5:2 g5:2 c6:2 b5:2 | a5:2 f#5:2 d5:4 | e5 f#5 g5 a5 b5 a5 g5 f#5 | d6:4 d5:4', cNuitB = 'G | D | Am D7 | G | C | D | C D7 | D7';

const ELISE_1 = 'e5 d#5 e5 b4 d5 c5 | a4:2 - c4 e4 a4 | b4:2 - e4 g#4 b4 | c5:2 - e4 e5 d#5 | e5 d#5 e5 b4 d5 c5 | a4:2 - c4 e4 a4 | b4:2 - e4 c5 b4', cElise = 'N | Am | E7 | Am | N | Am | E7 | Am';
const ELISE_B = 'e5:3 g4 f5 e5 | d5:3 f4 e5 d5 | c5:3 e4 d5 c5 | b4:2 - e4 e5:2 | - d#5 e5 d#5 e5 d#5', cEliseB = 'C | G | Am | E7 | N';

const TURC = 'c5:2 -:2 d5 c5 b4 c5 | e5:2 -:2 f5 e5 d#5 e5 | b5 a5 g#5 a5 b5 a5 g#5 a5', TURC_A = j(TURC, 'c6:4 a5:2 c6:2 | b5:2 a5:2 g5:2 a5:2 | b5:2 a5:2 g5:2 a5:2 | b5:2 a5:2 g5:2 f#5:2'), cTurc = 'Am | Am | Am | Am | Em | Em | Em B7 | Em';
const TURC_B = 'g5:2 g5:2 a5 g5 f5 e5 | d5:4 e5:2 f5:2 | g5:2 g5:2 a5 g5 f5 e5 | d5:4 c5:2 d5:2 | e5:2 e5:2 f5 e5 d5 c5 | b4:4 c5:2 d5:2 | e5:2 e5:2 f5 e5 d5 c5 | b4:4 b4 a4 g#4 a4', cTurcB = 'C | G | C | G | Am | E | Am | E';
const TURC_Z = j(TURC, 'c6:4 a5:2 b5:2 | c6:2 b5:2 a5:2 g#5:2 | a5:2 e5:2 f5:2 d5:2 | c5:4 b4:4 | a4:4 a5:2 b5:2'), cTurcZ = 'Am | Am | Am | F | Am E | Am Dm | Am E | Am';
const TURC_M = 'c#6:4 a5:2 b5:2 | c#6:2 b5:2 a5:2 g#5:2 | f#5:2 g#5:2 a5:2 b5:2 | g#5:2 e5:2 a5:2 b5:2 | c#6:4 a5:2 b5:2 | c#6:2 b5:2 a5:2 g#5:2 | f#5:2 b5:2 g#5:2 e5:2', cTurcM = 'A | A | D | E | A | A | Bm E | A';

const CANON = 'f#5:8 | e5:8 | d5:8 | c#5:8 | b4:8 | a4:8 | b4:8 | c#5:8 | d5:4 f#5:4 | a5:4 g5:4 | f#5:4 d5:4 | f#5:4 e5:4 | d5:4 b4:4 | d5:4 a5:4 | g5:4 b5:4 | a5:4 g5:4';
const CANON_R = 'a5:2 f#5 g5 a5:2 f#5 g5 | a5 a4 b4 c#5 d5 e5 f#5 g5 | f#5:2 d5 e5 f#5:2 f#4 g4 | a4 b4 a4 g4 a4 f#4 g4 a4 | g4:2 b4 a4 g4:2 f#4 e4 | f#4 e4 d4 e4 f#4 g4 a4 b4 | g4:2 b4 a4 b4:2 c#5 d5 | a4 b4 c#5 d5 e5 f#5 g5 a5', cCanon = 'D | A | Bm | F#m | G | D | G | A';

const CYGNE = 'f#5:4 b4 c#5 d5 e5 | f#5:3 d5 f#5:3 d5 | f#5:3 b4 d5 b4 g4 d5 | b4:5 e5 d5 c#5', cCygne = 'Bm | Bm | Bm G | Bm F#7';
const CYGNE_B = 'd5:4 c#5 d5 e5 c#5 | d5:3 b4 f#5:4 | g5:4 f#5 e5 d5 e5 | c#5:4 f#4:4 | b4:4 d5 e5 f#5 g5 | f#5:3 d5 b5:4 | a5 g5 f#5 e5 d5:2 e5:2 | c#5:4 f#5:4', cCygneB = 'Bm F#7 | Bm | Em | F#7 | Bm | Bm | G Em | F#7';

const PRINT = 'g#5:2 g#5:2 g#5:2 f#5 e5 | b5:6 b5 a5 | g#5:2 g#5:2 g#5:2 f#5 e5 | b5:6 b5 a5 | g#5:2 a5 b5 a5:2 g#5:2 | f#5:2 d#5:2 b4:2 e5:2', cPrint = 'E | E | E | E | E B | B';
const PRINT_B = 'b5:2 a5 g#5 a5:2 b5:2 | c#6:2 b5:4 e5:2 | b5:2 a5 g#5 a5:2 b5:2 | c#6:2 b5:4 e5:2 | c#6:2 b5:2 a5:2 g#5:2 | f#5:4 e5:2', cPrintB = 'E | A E E E | E | A E E E | A E | B E';
const OISEAUX = 'b5 c#6 b5 c#6 b5:2 e5:2 | g#5 a5 g#5 a5 g#5:2 e5:2 | b5 c#6 b5 c#6 e6:2 b5:2 | g#5:2 f#5:2 e5:2 b4:2 | e5 f#5 g#5 a5 b5:2 g#5:2 | a5 g#5 f#5 g#5 a5:2 f#5:2 | g#5 f#5 e5 f#5 g#5 a5 b5 c#6 | b5:4 b4:2 e5:2', cOiseaux = 'E | E | E | B E | E | B | E | B';

const ROI = 'b4 c#5 d5 e5 f#5 d5 f#5:2 | f5 c#5 f5:2 e5 c5 e5:2 | b4 c#5 d5 e5 f#5 d5 f#5 b5 | a5 f#5 d5 f#5 a5:4', cRoi = 'Bm | C# C | Bm | D';
const ROI_B = 'f#5 g#5 a#5 b5 c#6 a#5 c#6:2 | d6 a#5 d6:2 c#6 a#5 c#6:2 | f#5 g#5 a#5 b5 c#6 a#5 c#6:2 | d6 a#5 d6:2 c#6:4', cRoiB = 'F# | F# | F# | F#', bas = s => s.replace(/([a-g][#b]?)(\d)/g, (_, n, o) => n + (o - 1));

// Dans l'ordre de la boîte, quatre morceaux par lieu
export const SCENES = ['dancing', 'fonderie', 'kiosque', 'bayou', 'opera', 'montagne'];
export const MORCEAUX = [
  ...ACTUELS,

  { id: 'lune', name: 'Au clair de la lune', by: 'Air traditionnel', bpm: 112, unit: 2, bar: 8, gap: 2, style: 'marche', notes: j(LUNE, LUNE, LUNE_B, LUNE, LUNE2, LUNE_B, LUNE), chords: j(cLune, cLune, cLuneB, cLune, cLune, cLuneB, cLune) },
  { id: 'pont', name: 'Frère Jacques sur le pont', by: 'Airs traditionnels', bpm: 126, unit: 2, bar: 8, gap: 2, style: 'marche', notes: j(PONT, JACQUES, PONT), chords: j(cPont, cJacques, cPont) },
  { id: 'galop', name: 'Le galop du cancan', by: 'd’après Offenbach', bpm: 138, unit: 2, bar: 4, gap: 2, style: 'polka', notes: j(GALOP, GALOP, GALOP_B, GALOP), chords: j(cGalop, cGalop, cGalopB, cGalop) },
  { id: 'valse', name: 'La valse des mâchoires', by: 'Morceau maison', bpm: 164, unit: 2, bar: 6, gap: 2, style: 'valse', notes: j(VALSE, VALSE_B, VALSE), chords: j(cValse, cValseB, cValse) },

  { id: 'saints', name: 'Oh When the Saints', by: 'Air traditionnel', bpm: 144, unit: 2, bar: 8, gap: 2, swing: .3, style: 'jazz', notes: j(SAINTS, SAINTS2), chords: j(cSaints, cSaints) },
  { id: 'lucioles', name: 'Les lucioles', by: 'Morceau maison', bpm: 96, unit: 2, bar: 8, gap: 1, style: 'arpege', notes: j(LUCIOLES), chords: cLucioles },
  { id: 'rag', name: 'The Entertainer', by: 'd’après Scott Joplin', bpm: 76, unit: 4, bar: 8, gap: 2, duo: 4, style: 'polka', notes: j('-:6 d5 d#5', RAG, 'c6:4 c5:4', RAG_B, RAG, 'c6:6 -:2'), chords: j('N', cRag, 'C', cRagB, cRag, 'C') },
  { id: 'boogie', name: 'Boogie du bayou', by: 'Morceau maison', bpm: 146, unit: 2, bar: 8, gap: 2, duo: 4, swing: .3, style: 'boogie', notes: j(BOOGIE, 'g4:2 b4:2 d5:2 f5:2', BOOGIE_B, BOOGIE, 'c5:2 g5:2 c6:4'), chords: j(cBlues, 'G7', cBlues, 'C G7', cBlues, 'C') },

  { id: 'ode', name: 'Ode à la joie', by: 'd’après Beethoven', bpm: 138, unit: 2, bar: 8, gap: 1, duo: 2, style: 'marche', notes: j(ODE_A, ODE_Z, ODE_B, ODE_Z, up(ODE_B), up(ODE_Z)), chords: j(cOde, cOdeZ, cOdeB, cOdeZ, cOdeB, cOdeZ) },
  { id: 'nuit', name: 'Petite musique de nuit', by: 'd’après Mozart', bpm: 128, unit: 2, bar: 8, gap: 1, duo: 4, style: 'marche', notes: j(NUIT, NUIT_B, NUIT), chords: j(cNuit, cNuitB, cNuit) },
  { id: 'elise', name: 'La lettre à Élise', by: 'd’après Beethoven', bpm: 122, unit: 2, bar: 6, gap: 1, style: 'elise', notes: j('-:4 e5 d#5', ELISE_1, 'a4:4 e5 d#5', ELISE_1, 'a4:2 - b4 c5 d5', ELISE_B, ELISE_1, 'a4:2 - b4 c5 d5', ELISE_B, ELISE_1, 'a4:6'), chords: j('N', cElise, cElise, cEliseB, cElise, cEliseB, cElise) },
  { id: 'turque', name: 'La marche turque', by: 'd’après Mozart', bpm: 104, unit: 4, bar: 8, gap: 2, duo: 4, style: 'polka', notes: j('-:4 b4 a4 g#4 a4', TURC_A, 'e5:4 e5:2 f5:2', TURC_B, TURC_Z, TURC_M, 'a5:4 a5:2 b5:2', TURC_M, 'a5:8'), chords: j('N', cTurc, cTurcB, cTurcZ, cTurcM, cTurcM) },

  { id: 'canon', name: 'Le canon', by: 'd’après Pachelbel', bpm: 72, unit: 4, bar: 8, gap: 1, style: 'arpege', notes: j(CANON, CANON_R, CANON_R, 'd5:8'), chords: j(cCanon, cCanon, cCanon, cCanon, 'D') },
  { id: 'cygnes', name: 'Le lac des cygnes', by: 'd’après Tchaïkovski', bpm: 92, unit: 2, bar: 8, gap: 1, duo: 2, style: 'arpege', notes: j(CYGNE, CYGNE, CYGNE_B, CYGNE, up(CYGNE), 'b5:8'), chords: j(cCygne, cCygne, cCygneB, cCygne, cCygne, 'Bm') },
  { id: 'printemps', name: 'Le printemps', by: 'd’après Vivaldi', bpm: 104, unit: 4, bar: 8, gap: 2, duo: 3, style: 'polka', notes: j('-:6 e5:2', PRINT, PRINT, PRINT_B + ' e5:2', PRINT_B + ' e5:2', OISEAUX, PRINT, PRINT_B + ' -:2'), chords: j('N', cPrint, cPrint, cPrintB, cPrintB, cOiseaux, cPrint, cPrintB) },
  { id: 'roi', name: 'L’antre du roi de la montagne', by: 'd’après Grieg', bpm: 104, unit: 2, bar: 8, gap: 1, duo: 2, rush: 1.6, style: 'pizz', notes: j(bas(ROI), bas(ROI), bas(ROI_B), ROI, ROI, ROI_B, ROI, ROI, 'b5:2 b4:2 b5:4'), chords: j(cRoi, cRoi, cRoiB, cRoi, cRoi, cRoiB, cRoi, cRoi, 'Bm') },
];
