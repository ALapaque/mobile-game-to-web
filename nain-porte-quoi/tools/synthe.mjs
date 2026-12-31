// Joue des partitions avec une banque de sons SoundFont et les écrit en brut (mono, 44,1 kHz, f32). Appelé par tools/sons.py.
//   node tools/synthe.mjs spessasynth_core/dist/index.js GeneralUser.sf2 partitions.json dossier
import * as fs from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [lib, sf2, json, out] = process.argv.slice(2), { SoundBankLoader, SpessaSynthProcessor } = await import(pathToFileURL(resolve(lib)).href), SR = 44100, STEP = 64;
const sf = fs.readFileSync(sf2), bank = SoundBankLoader.fromArrayBuffer(sf.buffer.slice(sf.byteOffset, sf.byteOffset + sf.length));
for (const [name, { dur, parts }] of Object.entries(JSON.parse(fs.readFileSync(json)))) {
  const s = new SpessaSynthProcessor(SR, { eventsEnabled: false }); s.soundBankManager.addSoundBank(bank, 'main'); await s.ready; s.setSystemParameter?.('autoAllocateVoices', true);
  const ev = []; let ch = 0;
  for (const p of parts) {
    const c = p.drum ? 9 : ch === 9 ? ++ch : ch; if (!p.drum) { ch++; s.controllerChange(c, 0, p.bank || 0); s.programChange(c, p.prog); } s.controllerChange(c, 7, p.vol ?? 100); s.controllerChange(c, 91, p.rev ?? 40); s.controllerChange(c, 93, p.cho ?? 0);
    for (const [t, d, m, v] of p.notes) ev.push([t, 1, c, m, v], [t + d, 0, c, m, 0]);
  }
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const n = Math.ceil(dur * SR / STEP) * STEP, L = new Float32Array(n), R = new Float32Array(n); let i = 0;
  for (let at = 0; at < n; at += STEP) { while (i < ev.length && ev[i][0] * SR <= at) { const [, on, c, m, v] = ev[i++]; on ? s.noteOn(c, m, v) : s.noteOff(c, m); } s.process(L, R, at, STEP); }
  for (let k = 0; k < n; k++) L[k] = (L[k] + R[k]) / 2; fs.writeFileSync(`${out}/${name}.f32`, new Uint8Array(L.buffer)); console.log(name, dur.toFixed(2), 's');
}
