// Joue des centaines de parties avec des joueurs moyens (ils oublient) pour régler la durée : node mauvais-quart-dheure/tools/simuler.mjs [secondes par tour]
import * as R from '../js/regles.js';
const TOUR = +process.argv[2] || 11, VISITE = 14, t = {};
for (const min of R.DUREES) for (let n = 2; n <= 8; n++) {
  let g = 0, tours = 0, visites = 0, reste = 0; const N = 300;
  for (let e = 0; e < N; e++) {
    const p = R.creer(n, min), mem = Array.from({ length: n }, () => ({})); R.intervient(p, 'confidence'); let pro = R.delai(p);
    const passe = s => { p.reste -= s; pro -= s; p.noir -= s; if (p.ferme != null && (p.fermeture -= s) <= 0) p.ferme = null; };
    const visite = () => { const v = R.intervient(p); visites++; p.reste -= VISITE; if (v.sorte === 'menage') mem.forEach((m, i) => { mem[i] = {}; }); if (['epreuve', 'ordre', 'vite', 'delation'].includes(v.sorte) && Math.random() < .6) R.auCoin(p, R.pris([...p.pions.keys()])); if (v.sorte !== 'chien' && Math.random() < .5) R.roule(p); pro = R.delai(p); };
    while (p.reste > 0 && p.phase === 'jeu') {
      const i = p.tour; tours++; passe(TOUR); if (pro <= 0) visite(); const d = R.pris(R.DE); if (!d) { visite(); R.suivant(p); continue; }
      const l = R.portee(p, i, d), ici = Object.keys(l).map(Number); if (!ici.length) { R.suivant(p); continue; }
      const buts = R.pret(p, i) ? [R.ENTREE] : [...new Set(Object.values(mem[i]))]; let r = ici.find(x => buts.includes(x));
      if (r == null) { const pas = R.pret(p, i) ? R.portee(p, i, 6)[R.ENTREE] : null; r = pas ? ici.find(x => x === pas[Math.min(d, pas.length) - 1]) : null; const vus = mem[i].vus ||= []; r ??= R.pris(ici.filter(x => !vus.includes(x) && x !== R.TABLE && x !== R.ENTREE && x !== p.barnabe).concat([]).length ? ici.filter(x => !vus.includes(x) && x !== R.TABLE && x !== R.ENTREE && x !== p.barnabe) : ici); }
      const f = R.fouille(p, i, r); (mem[i].vus ||= []).push(r); if (mem[i].vus.length > 5) mem[i].vus.shift(); delete mem[i].vus[-1];
      for (const o of f.reste) if (Math.random() < .5) mem[o.q]['o' + o.a] = r; for (const o of f.pris) delete mem[i]['o' + o.a]; for (const k in mem[i]) if (mem[i][k] === r) delete mem[i][k];
      if (r === p.barnabe) R.mord(p, i); if (r === R.ENTREE && R.pret(p, i)) R.entree(p, i, Math.random() < .65); if (p.phase === 'jeu') R.suivant(p);
    }
    if (p.phase === 'fin') { g++; reste += p.reste; }
  }
  t[`${min} min, ${n} joueurs`] = { 'gagnées %': Math.round(g / N * 100), 'tours': Math.round(tours / N), 'visites': Math.round(visites / N), 'minutes restantes': +(reste / g / 60).toFixed(1) };
}
console.table(t);
