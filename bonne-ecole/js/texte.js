// Le texte des leçons. Une écriture courte, transformée en HTML :
//   **gras**   *italique*   ==surligné==   [[mot étranger]] (se touche pour l'entendre)   $formule$   ligne vide = nouveau paragraphe
// Les formules suivent l'écriture de LaTeX pour ce qui sert de la 6ème à la terminale, et deviennent du MathML, que le téléphone dessine seul.
const ech = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Espaces insécables du français, et vrai signe moins devant un nombre. */
const typo = s => s.replace(/ ([!?;:»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(^|[\s(=])-(?=\d)/g, '$1−').replace(/(^|[\s*=])-(?=[a-z])/g, '$1-\u2060').replace(/(\d) (?=\d{3}\b)/g, '$1\u202f');
const SYM = { times: '×', div: '÷', cdot: '⋅', leq: '≤', geq: '≥', neq: '≠', approx: '≈', pm: '±', infty: '∞', in: '∈', notin: '∉', subset: '⊂', cup: '∪', cap: '∩', to: '→', rightarrow: '→', Rightarrow: '⇒', Leftrightarrow: '⇔', rightleftharpoons: '⇌', perp: '⊥', parallel: '∥', int: '∫', sum: '∑', prod: '∏', degree: '°', prime: '′', forall: '∀', exists: '∃', ldots: '…', quad: '\u2003', emptyset: '∅', sim: '∼', equiv: '≡' };
const GREC = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', varphi: 'φ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Delta: 'Δ', Omega: 'Ω', Sigma: 'Σ', Phi: 'Φ', Gamma: 'Γ', R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', D: '𝔻' };
const NOMS = ['cos', 'sin', 'tan', 'ln', 'log', 'exp', 'lim', 'min', 'max', 'arccos', 'arcsin', 'arctan'];
export function formule(src) {
  const T = src.match(/\\[A-Za-z]+|\\.|\d+(?:[  ]\d{3})*(?:,\d+)?|\s+|./gu) || []; let i = 0;
  const saute = () => { while (/^\s+$/.test(T[i] || '')) i++; };
  const groupe = () => { saute(); if (T[i] !== '{') return atome(); i++; const r = suite('}'); i++; return r; };
  const brut = () => { saute(); if (T[i] !== '{') return T[i++] || ''; let s = ''; for (i++; i < T.length && T[i] !== '}'; i++) s += T[i]; i++; return s; };
  const chimie = s => s.replace(/([A-Z][a-z]?|\))(\d*)(?:\^(\d*[+-]))?|(\d+)|(.)/g, (_, a, n, c, d, x) => a ? (n && c ? `<msubsup><mi mathvariant="normal">${a}</mi><mn>${n}</mn><mtext>${c.replace('-', '−')}</mtext></msubsup>` : n ? `<msub><mi mathvariant="normal">${a}</mi><mn>${n}</mn></msub>` : c ? `<msup><mi mathvariant="normal">${a}</mi><mtext>${c.replace('-', '−')}</mtext></msup>` : `<mi mathvariant="normal">${a}</mi>`) : d ? `<mn>${d}</mn>` : x === '(' ? '<mo stretchy="false">(</mo>' : x.trim() ? `<mo>${x}</mo>` : '');
  function atome() {
    saute(); const t = T[i++]; if (t == null) return '';
    if (t === '{') { const r = suite('}'); i++; return r; }
    if (/^\d/.test(t)) return `<mn>${t.replace(/[  ]/g, '\u202f')}</mn>`;
    if (/^\\[A-Za-z]/.test(t)) {
      const k = t.slice(1);
      if (k === 'frac') { const a = groupe(); return `<mfrac>${a}${groupe()}</mfrac>`; }
      if (k === 'sqrt') return `<msqrt>${groupe()}</msqrt>`;
      if (k === 'vec') return `<mover accent="true">${groupe()}<mo stretchy="true">→</mo></mover>`;
      if (k === 'overline' || k === 'bar') return `<mover accent="true">${groupe()}<mo stretchy="true">¯</mo></mover>`;
      if (k === 'widehat' || k === 'hat') return `<mover accent="true">${groupe()}<mo stretchy="true">^</mo></mover>`;
      if (k === 'text' || k === 'mathrm') return `<mtext>${ech(brut())}</mtext>`;
      if (k === 'ch') return `<mrow>${chimie(brut())}</mrow>`;
      if (k === 'left' || k === 'right') { const c = T[i++]; return c === '.' ? '' : `<mo stretchy="true">${ech(c.replace('\\', ''))}</mo>`; }
      if (NOMS.includes(k)) return `<mi>${k}</mi><mo>\u2061</mo>`;
      if (GREC[k]) return `<mi>${GREC[k]}</mi>`;
      if (SYM[k]) return k === 'quad' ? '<mspace width="1em"/>' : `<mo>${SYM[k]}</mo>`;
      return `<mtext>${ech(t)}</mtext>`;
    }
    if (/^\\/.test(t)) return t === '\\,' || t === '\\ ' ? '<mspace width=".25em"/>' : `<mo>${ech(t[1])}</mo>`;
    if (/\p{L}/u.test(t)) return `<mi>${t}</mi>`;
    return `<mo${/[()[\]|]/.test(t) ? ' stretchy="false"' : ''}>${t === '-' ? '−' : t === "'" ? '′' : ech(t)}</mo>`;
  }
  function suite(fin) {
    const r = [];
    for (saute(); i < T.length && T[i] !== fin; saute()) {
      const grand = /^\\(sum|prod|lim)$/.test(T[i]); let a = atome(), bas, haut;
      for (saute(); T[i] === '_' || T[i] === '^'; saute()) { if (T[i++] === '_') bas = groupe(); else haut = groupe(); }
      if (bas || haut) { a = a.replace(/<mo>\u2061<\/mo>$/, ''); const [b, h] = grand ? ['under', 'over'] : ['sub', 'sup']; a = bas && haut ? `<m${b}${h}>${un(a)}${bas}${haut}</m${b}${h}>` : bas ? `<m${b}>${un(a)}${bas}</m${b}>` : `<m${h}>${un(a)}${haut}</m${h}>`; }
      if (/^<mo>[−+±]<\/mo>$/.test(a) && (!r.length || /^<mo[^>]*>[^)\]|!′]<\/mo>$/.test(r.at(-1)))) a = a.replace('<mo>', '<mo form="prefix">');   // le signe d'un nombre reste collé à lui
      if (a.startsWith('<mtext>') && /<\/mn>$/.test(r.at(-1) || '')) a = '<mspace width=".25em"/>' + a;   // 49 N : une espace avant l'unité
      r.push(a);
    }
    return `<mrow>${r.join('')}</mrow>`;
  }
  const un = a => `<mrow>${a}</mrow>`;
  return `<math>${suite()}</math>`;
}
/** langue : celle des mots entre doubles crochets. */
export function riche(s, langue = 'en') {
  const F = []; s = String(s).replace(/\$([^$]+)\$/g, (_, f) => `\u0001${F.push(formule(f)) - 1}\u0002`);
  const ligne = t => typo(ech(t)).replace(/\[\[(.+?)\]\]/g, (_, m) => `<span role="button" tabindex="0" class="mot" lang="${langue}">${m}</span>`).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  return s.split(/\n\s*\n/).map(p => ligne(p.trim()).replace(/^\u0001(\d+)\u0002$/, (_, n) => F[n].replace('<math>', '<math class="seule">'))).join('</p><p>').replace(/\u0001(\d+)\u0002/g, (_, n) => F[n]);
}
export const paragraphes = (s, langue) => `<p>${riche(s, langue)}</p>`;
/** Le même texte sans mise en forme, pour la voix et pour le résumé envoyé au parent. */
export const nu = s => String(s).replace(/\[\[(.+?)\]\]/g, '$1').replace(/\*\*|==|\*/g, '').replace(/\$([^$]+)\$/g, (_, f) => f.replace(/\\frac\{(.+?)\}\{(.+?)\}/g, '$1/$2').replace(/\\times/g, '×').replace(/\\(?:text|ch|mathrm)\{(.+?)\}/g, '$1').replace(/[\\{}]/g, '').replace(/-/g, '−')).replace(/\{([^|{}]+)(\|[^{}]*)?\}/g, '…').replace(/\s+/g, ' ').trim();
