// Changer l'ordre d'une liste au doigt. Chaque ligne a une poignée ; les flèches haut et bas marchent aussi.
/** Toutes les listes [data-glisse] de la zone. fait(de, vers) est appelé une fois, au lâcher. */
export function glisser(zone, fait, { debut } = {}) {
  let g = null; const lignes = () => [...g.ul.children];
  const place = () => {
    const y = g.y + g.defile.scrollTop - g.haut0, dy = y - g.y0; g.li.style.transform = `translateY(${dy}px) scale(1.02)`; const c = g.top[g.de] + g.h[g.de] / 2 + dy; let v = 0; for (let i = 0; i < g.top.length; i++) if (i !== g.de && c > g.top[i] + g.h[i] / 2) v++;
    if (v !== g.vers) g.vers = v; const pas = g.h[g.de] + g.ecart; lignes().forEach((l, i) => { if (i !== g.de) l.style.transform = i > g.de && i <= g.vers ? `translateY(${-pas}px)` : i < g.de && i >= g.vers ? `translateY(${pas}px)` : ''; });
  };
  const roule = () => { if (!g) return; const r = g.defile.getBoundingClientRect(), v = g.y < r.top + 50 ? g.y - r.top - 50 : g.y > r.bottom - 50 ? g.y - r.bottom + 50 : 0; if (v) { g.defile.scrollTop += v / 5; place(); } g.raf = requestAnimationFrame(roule); };
  zone.addEventListener('pointerdown', e => {
    const p = e.target.closest('.poignee'); if (!p || g || e.button) return; e.preventDefault(); const li = p.closest('li'), ul = li.parentElement, l = [...ul.children], defile = ul.closest('.defile') || ul, r = l.map(x => x.getBoundingClientRect());
    g = { p, li, ul, defile, id: e.pointerId, de: l.indexOf(li), vers: l.indexOf(li), y: e.clientY, y0: e.clientY, haut0: defile.scrollTop, top: r.map(x => x.top), h: r.map(x => x.height), ecart: r[1] ? r[1].top - r[0].bottom : 0 }; document.activeElement?.blur?.(); try { p.setPointerCapture(e.pointerId); } catch { } ul.classList.add('bouge'); li.classList.add('tenue'); debut?.(); roule();
  });
  addEventListener('pointermove', e => { if (g && e.pointerId === g.id) { g.y = e.clientY; place(); } });
  const lache = (e, annule) => { if (!g || e.pointerId !== g.id) return; const { de, vers, ul, li } = g; cancelAnimationFrame(g.raf); lignes().forEach(l => { l.style.transform = ''; }); ul.classList.remove('bouge'); li.classList.remove('tenue'); g = null; fait(de, annule ? de : vers); };
  addEventListener('pointerup', e => lache(e)); addEventListener('pointercancel', e => lache(e, true));
  zone.addEventListener('touchstart', e => { if (e.target.closest('.poignee')) e.preventDefault(); }, { passive: false });
  zone.addEventListener('keydown', e => { const p = e.target.closest?.('.poignee'), s = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!p || !s) return; e.preventDefault(); const l = [...p.closest('ul').children], de = l.indexOf(p.closest('li')), v = de + s; if (v < 0 || v >= l.length) return; fait(de, v); setTimeout(() => zone.querySelectorAll('.poignee')[v]?.focus()); });
  return { actif: () => !!g };
}
export const POIGNEE = '<button class="poignee" aria-label="Déplacer. Glisse, ou utilise les flèches haut et bas"><svg viewBox="0 0 24 24"><path d="M5 8h14M5 12.500h14M5 17h14"/></svg></button>';
/** Le même tableau, avec un élément déplacé. */
export const deplace = (l, de, vers) => { const r = [...l]; r.splice(vers, 0, ...r.splice(de, 1)); return r; };
