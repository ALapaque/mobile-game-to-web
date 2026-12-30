// Lit tools/familles.txt.
import { readFileSync } from 'node:fs';
export const key = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').split(/[ ’-]/).map(x => x.length > 3 ? x.replace(/[sx]$/, '') : x).join(' ');
const list = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
export const FAMILLES = readFileSync(new URL('familles.txt', import.meta.url), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => {
  const [name, hard, tags, words, also] = l.split('|'), w = [...new Map(list(words).map(x => [key(x), x])).values()];
  return { name, hard: +hard, tags: list(tags), words: w, fits: new Set([...w, ...list(also)].map(key)) };
});
