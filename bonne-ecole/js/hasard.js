// De quoi fabriquer un exercice différent à chaque fois : exos: [h => { const a = h.entier(2, 9); return { ... }; }]
export const des = (r = Math.random) => {
  const entier = (a, b) => a + Math.floor(r() * (b - a + 1)), melange = l => { const m = [...l]; for (let i = m.length - 1; i > 0; i--) { const j = entier(0, i); [m[i], m[j]] = [m[j], m[i]]; } return m; };
  return { entier, melange, un: l => l[entier(0, l.length - 1)], signe: () => r() < .5 ? -1 : 1 };
};
/** Un tirage que l'on peut refaire à l'identique, pour les vérifications. */
export const suite = g => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
