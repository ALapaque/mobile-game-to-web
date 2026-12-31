// Le rideau : l'affiche touchée s'ouvre en grand, puis reste affichée pendant que le jeu se charge.
// Ce fichier sert des deux côtés. L'accueil appelle Rideau.ouvre(affiche, dessin) ; chaque jeu le charge en tête de page et le rideau se lève quand il est prêt.
(() => {
  const KEY = 'salle-de-jeux.rideau', SAUT = 620, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CSS = `:host{all:initial;position:fixed;inset:0;z-index:2147483000;display:block;touch-action:none}
.r{position:absolute;inset:0 0 -70px;clip-path:polygon(0 0,100% 0,100% calc(100% - 70px),0 100%);background:var(--fond);will-change:transform}
.m{position:absolute;inset:0 0 70px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}
.d{height:min(20vh,150px);display:flex;align-items:flex-end;transform-origin:50% 100%;animation:saut ${SAUT}ms infinite}
.d>*{display:block;height:100%;width:auto;max-width:70vw;object-fit:contain;overflow:visible}
.t{display:block;max-width:86vw}
@keyframes saut{0%,100%{transform:scale(1.1,.88);animation-timing-function:cubic-bezier(.2,.7,.4,1)}14%{transform:none;animation-timing-function:cubic-bezier(.2,.7,.4,1)}50%{transform:translateY(-34px) scale(.97,1.04);animation-timing-function:cubic-bezier(.6,0,.8,.3)}88%{transform:none}}
@media (prefers-reduced-motion:reduce){.d{animation:none}}`;
  let host;
  function pose({ fond, dessin, titre, large }) {
    ote();
    host = document.createElement('div'); host.setAttribute('role', 'status'); host.setAttribute('aria-label', 'Chargement du jeu');
    const s = host.attachShadow({ mode: 'open' });
    // Le saut suit l'horloge, donc il continue au même point quand on passe de l'accueil au jeu
    s.innerHTML = `<style>${CSS}</style><div class="r"><div class="m"><div class="d" style="animation-delay:${-(Date.now() % SAUT)}ms">${dessin || ''}</div>${titre ? `<img class="t" alt="" decoding="sync" width="${large}" src="${titre}">` : ''}</div></div>`;
    s.querySelector('.r').style.setProperty('--fond', fond);
    // Hors du body : les règles de mise en page des jeux ne le touchent pas
    document.documentElement.append(host);
    return s.querySelector('.r');
  }
  function ote() { host?.remove(); host = null; }
  function leve() {
    const h = host; if (!h || h.dataset.leve) return; h.dataset.leve = 1; h.style.pointerEvents = 'none';
    const a = h.shadowRoot.querySelector('.r').animate(calme ? { opacity: [1, 0] } : { transform: ['none', 'translateY(-101%)'] }, { duration: calme ? 200 : 460, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
    a.onfinish = () => { h.remove(); if (host === h) host = null; };
  }

  // Le titre devient une image : le jeu l'affiche tout de suite, sans attendre la police de l'affiche
  function titre(h2) {
    const c = getComputedStyle(h2), size = parseFloat(c.fontSize), font = `${c.fontWeight} ${size}px ${c.fontFamily}`, d = Math.min(3, devicePixelRatio || 1);
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); g.font = font;
    // Deux lignes équilibrées si le titre est trop long ; « ! » reste collé à son mot
    const mots = h2.textContent.trim().replace(/ ([!?])/g, '\u00a0$1').split(' '), l = t => g.measureText(t).width; let lines = [mots.join(' ')];
    if (l(lines[0]) > innerWidth * .8) lines = mots.slice(1).map((_, i) => [mots.slice(0, i + 1).join(' '), mots.slice(i + 1).join(' ')]).sort((p, q) => Math.max(...p.map(l)) - Math.max(...q.map(l)))[0] || lines;
    const large = Math.ceil(Math.max(...lines.map(l)) + size * .3), lh = size * 1.08;
    cv.width = large * d; cv.height = (lh * lines.length + size * .4) * d; g.scale(d, d); g.font = font; g.fillStyle = c.color; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((t, i) => g.fillText(t, large / 2, size * .2 + lh * (i + .5)));
    return { titre: cv.toDataURL(), large };
  }
  let parti;
  async function ouvre(a, art) {
    if (parti) return; parti = true;
    const box = a.getBoundingClientRect(), fond = a.dataset.fond || getComputedStyle(a).backgroundColor, pan = Math.min(70, Math.max(34, innerWidth * .11));
    const vue = { fond, ...titre(a.querySelector('h2')) };
    try { vue.dessin = await Promise.race([art, new Promise(ok => setTimeout(ok, 120, ''))]); } catch { }
    const r = pose(vue), W = innerWidth, H = innerHeight, poly = (...p) => `polygon(${p.map(([x, y]) => `${x}px ${y}px`).join(',')})`;
    const t = r.animate(calme ? { opacity: [0, 1] } : { clipPath: [poly([0, box.top + pan], [W, box.top], [W, box.bottom - pan], [0, box.bottom]), poly([0, 0], [W, 0], [W, H + 70], [0, H + 70])], opacity: [0, 1, 1] }, { duration: calme ? 120 : 260, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
    try { sessionStorage.setItem(KEY, JSON.stringify({ ...vue, vers: new URL(a.href).pathname, a: Date.now() })); } catch { }
    await Promise.race([t.finished, new Promise(ok => setTimeout(ok, 400))]);
    location.href = a.href;
    // Si la page ne part pas (réseau coupé), on rend l'accueil
    setTimeout(() => { if (parti) { leve(); parti = false; } }, 12000);
  }
  addEventListener('pageshow', e => { if (e.persisted) { ote(); parti = false; } });
  globalThis.Rideau = { ouvre };

  // Une sauvegarde vient d'être remise (js/sauvegarde.js) alors que cette page dormait : elle repart de zéro, sans réécrire son ancienne partie
  const REMIS = 'salle-de-jeux.remis', lu = () => { try { return localStorage.getItem(REMIS); } catch { return null; } }, connu = lu();
  const relit = () => { if (lu() === connu) return; Storage.prototype.setItem = () => { }; location.reload(); };
  addEventListener('pageshow', e => { if (e.persisted) relit(); });
  addEventListener('storage', e => { if (e.key === REMIS) relit(); });

  // Côté jeu : seulement quand on arrive de l'accueil
  let vue; try { vue = JSON.parse(sessionStorage.getItem(KEY)); } catch { }
  if (!vue || vue.vers !== location.pathname) return;
  sessionStorage.removeItem(KEY);
  if (Date.now() - vue.a > 20000) return;
  pose(vue);
  // « load » arrive après l'exécution des modules ; deux images plus tard, le jeu est dessiné dessous
  // Un jeu qui prépare encore sa scène garde un élément #load dans la page, et le retire une fois prêt
  const pret = () => document.getElementById('load') ? setTimeout(pret, 60) : requestAnimationFrame(() => requestAnimationFrame(leve));
  if (document.readyState === 'complete') pret(); else addEventListener('load', pret);
  setTimeout(leve, 10000);
})();
