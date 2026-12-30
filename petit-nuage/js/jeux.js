// Les trois mini-jeux, dessinés sur un seul canevas, avec le nuage du joueur.
import { sprite, ART } from './dessins.js';
import { play, note, parle } from './audio.js';
const $ = id => document.getElementById(id), TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); a = p(a); b = p(b); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k)))})`; };
const NOMS = { etoile: 120, chardon: 120, coeur: 100, parasol: 220, tremplin: 220, petitnuage: 220, oiseau: 220, soleil: 200, pluie: 200, vent: 200, orage: 200, ballonCadre: 100, cerfvolant: 160 }, im = {};
const ARC = ['#ff5d6c', '#ff9d2e', '#ffd84d', '#4fc27e', '#4ea3f5', '#a06be8'];
const REGLES = { cueille: 'Glisse le doigt pour attraper les étoiles. Évite les chardons.', saute: 'Glisse le doigt pour viser. Rebondis le plus haut possible.', memo: 'Regarde la météo, puis refais‑la dans le même ordre.' };

export function lance(kind, env) {
  const box = $('arcade'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), nu = env.nu; let W, H, D, raf, last, over = false, score = 0, grains = [], toast = [], paused = false;
  const size = () => { W = box.clientWidth; H = box.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; jeu?.mesure?.(); };
  const vies = n => { $('vies').innerHTML = n == null ? '' : [0, 1, 2].map(i => `<i class="${i < n ? '' : 'vide'}">${ART.coeur()}</i>`).join(''); $('vies').ariaLabel = n == null ? '' : `${n} vies`; };
  const points = v => { score = v; $('points').textContent = v; };
  const eclat = (x, y, c, n = 8) => { for (let i = 0; i < n && grains.length < 160; i++) { const a = Math.random() * TAU, v = rnd(50, 210); grains.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 1, r: rnd(3, 7), c }); } };
  const mot = (x, y, t) => toast.push({ x, y, t, l: 1 });
  const img = (k, x, y, w, rot = 0, fx = 1) => { const i = im[k]; if (!i) return; const h = w * i.height / i.width; if (!rot && fx === 1) return g.drawImage(i, x - w / 2, y - h / 2, w, h); g.save(); g.translate(x, y); g.rotate(rot); g.scale(fx, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); };
  const mood = nu.mood; nu.mood = { ...mood, gris: 0, triste: 0, dodo: Math.min(.5, mood.dodo) };
  const neutre = () => { nu.mood = { ...mood, gris: 0, triste: 0, dodo: Math.min(.5, mood.dodo) }; };
  const T = { get W() { return W; }, get H() { return H; }, g, nu, img, eclat, mot, points, vies, get score() { return score; }, perdu, neutre, get D() { return D; } };
  let jeu = null; const pose = () => { over = false; grains = []; toast = []; points(0); neutre(); nu.teint = null; $('bilan').hidden = true; $('regle').textContent = REGLES[kind]; $('regle').style.opacity = 1; setTimeout(() => { $('regle').style.opacity = 0; }, 3200); jeu = ({ cueille, saute, memo })[kind](T); };

  function perdu(gain) { if (over) return; over = true; play('perdu'); const rec = env.fin(score, gain); setTimeout(() => { if (box.hidden) return; const b = $('bilan'); b.querySelector('h2').textContent = rec && score ? 'Record !' : kind === 'saute' ? `${score} mètres` : kind === 'memo' ? `${score} manche${score > 1 ? 's' : ''}` : `${score} étoile${score > 1 ? 's' : ''}`; b.querySelector('p').textContent = `Tu gagnes ${gain} étoile${gain > 1 ? 's' : ''}.` + (rec && score ? ` Nouveau record : ${score}.` : ` Record : ${Math.max(env.best, score)}.`); env.best = Math.max(env.best, score); $('rejoue').textContent = env.peut() ? 'Rejouer' : 'Trop fatigué'; $('rejoue').disabled = !env.peut(); b.hidden = false; if (rec) play('niveau', { vol: .7 }); }, 900); }
  function boucle(now) {
    raf = requestAnimationFrame(boucle); const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; if (paused) return; g.setTransform(D, 0, 0, D, 0, 0); nu.update(dt); jeu.pas(dt, over); jeu.dessine(now / 1000);
    grains = grains.filter(q => (q.t -= dt * 1.7) > 0); for (const q of grains) { q.vy += 260 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.globalAlpha = Math.min(1, q.t * 2); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r * q.t, 0, TAU); g.fill(); }
    toast = toast.filter(q => (q.l -= dt * 1.2) > 0); g.textAlign = 'center'; for (const q of toast) { g.globalAlpha = Math.min(1, q.l * 2); g.font = '800 30px "Baloo 2"'; g.fillStyle = '#fff'; g.fillText(q.t, q.x, q.y - (1 - q.l) * 44); } g.globalAlpha = 1; g.textAlign = 'left';
  }
  const at = e => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); jeu.bas?.(...at(e)); }; cv.onpointermove = e => { if (e.buttons || e.pointerType !== 'mouse' || kind === 'cueille') jeu.bouge?.(...at(e)); }; cv.onpointerup = cv.onpointercancel = () => jeu.haut?.();
  const touches = {}, clef = e => { const d = e.type === 'keydown'; if (e.key === 'Escape' && d) return sort(); touches[e.key] = d; jeu.clavier?.((touches.ArrowRight ? 1 : 0) - (touches.ArrowLeft ? 1 : 0), d && !e.repeat ? e.key : ''); };
  const vis = () => { paused = document.hidden; last = performance.now(); }, ro = new ResizeObserver(size);
  function sort() { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', clef); removeEventListener('keyup', clef); document.removeEventListener('visibilitychange', vis); jeu.stop?.(); if (!over && score) env.fin(score, jeu.gain()); box.hidden = true; nu.mood = mood; env.quitte(); }
  $('sort').onclick = $('rentre').onclick = sort; $('rejoue').onclick = () => { jeu.stop?.(); pose(); };
  box.hidden = false; Promise.all(Object.entries(NOMS).map(([k, w]) => sprite(k, w).then(c => { im[k] = c; }))); size(); pose(); ro.observe(box); addEventListener('keydown', clef); addEventListener('keyup', clef); document.addEventListener('visibilitychange', vis); last = performance.now(); raf = requestAnimationFrame(boucle);
}

/* ---------- Cueillette : des étoiles tombent, l'arc-en-ciel se dresse ---------- */
function cueille(T) {
  const { g, nu } = T; let x = T.W / 2, tx = x, vx = 0, t = 0, next = .4, items = [], vie = 3, suite = 0, dir = 0, arc = 0, mal = 0; T.vies(3); const R = () => Math.min(52, T.W * .13), y = () => T.H - Math.max(96, T.H * .15);
  return {
    gain: () => Math.min(90, T.score), bas(a) { tx = a; }, bouge(a) { tx = a; }, clavier(d) { dir = d; },
    pas(dt, over) {
      t += dt; mal = Math.max(0, mal - dt); if (dir) tx = clamp(tx + dir * 620 * dt, 0, T.W); const r = R(); tx = clamp(tx, r * .8, T.W - r * .8); const old = x; x = lerp(x, tx, 1 - Math.exp(-dt * 16)); vx = lerp(vx, (x - old) / dt, .2); nu.push(0, 0, -vx / 9000, 0); nu.want = [clamp(vx / 300, -1, 1), -.8];
      if (!over && (next -= dt) < 0) { next = Math.max(.27, .78 - t * .007) * rnd(.8, 1.2); const p = Math.random(), k = p < Math.min(.42, .2 + t * .0025) ? 'chardon' : p > .975 && vie < 3 ? 'coeur' : 'etoile', big = k === 'etoile' && Math.random() < .09; items.push({ k, big, x: rnd(30, T.W - 30), y: -40, v: rnd(.85, 1.15) * Math.min(520, 190 + t * 4.2) * (big ? 1.25 : 1), s: rnd(0, 6), r: big ? 34 : 23 }); }
      items = items.filter(q => { q.y += q.v * dt; if (q.y > T.H + 50) { if (q.k === 'etoile') suite = 0; return false; } if (over || Math.hypot(q.x - x, (q.y - y()) * 1.1) > r + q.r * .6) return true;
        if (q.k === 'chardon') { if (mal > 0) return true; vie--; mal = 1.1; suite = 0; T.vies(vie); play('aie'); nu.shake = .5; nu.jolt(1.6); nu.happy = 0; T.eclat(q.x, q.y, '#a06be8', 12); navigator.vibrate?.(40); if (!vie) { nu.mood.triste = 1; T.perdu(Math.min(90, T.score)); } return false; }
        if (q.k === 'coeur') { vie++; T.vies(vie); play('content'); T.eclat(q.x, q.y, '#ff5d7e'); return false; }
        const n = q.big ? 5 : 1; suite++; T.points(T.score + n); note(Math.min(14, suite % 15)); nu.happy = .5; nu.push((q.x - x) / r, -.6, 0, .4); T.eclat(q.x, q.y, '#ffd23f', q.big ? 16 : 7); if (q.big) T.mot(q.x, q.y - 20, '+5'); return false; });
      arc = lerp(arc, Math.min(6, T.score / 8), 1 - Math.exp(-dt * 3));
    },
    dessine(now) {
      const W = T.W, H = T.H; let q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#2f5bea'); q.addColorStop(.75, '#7fb4ff'); q.addColorStop(1, '#bfe2ff'); g.fillStyle = q; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) T.img('petitnuage', ((i * 173 + now * (6 + i * 3)) % (W + 240)) - 120, H * (.12 + i * .13), 90 + i * 14); const w = Math.min(20, W * .04); g.lineCap = 'butt'; for (let i = 0; i < 6; i++) { const k = clamp(arc - i, 0, 1); if (k < .01) continue; g.strokeStyle = ARC[i]; g.lineWidth = w + .6; g.beginPath(); g.arc(W / 2, H * .9, W * .5 - i * w, Math.PI, Math.PI * (1 + k)); g.stroke(); }
      g.fillStyle = '#3fa66b'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * .86); g.quadraticCurveTo(W * .3, H * .79, W * .6, H * .87); g.quadraticCurveTo(W * .85, H * .92, W, H * .85); g.lineTo(W, H); g.fill(); g.fillStyle = '#58bf7d'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * .93); g.quadraticCurveTo(W * .5, H * .85, W, H * .94); g.lineTo(W, H); g.fill();
      g.fillStyle = 'rgba(20,60,50,.25)'; g.beginPath(); g.ellipse(x, y() + R() * 1.05, R() * .8, R() * .13, 0, 0, TAU); g.fill(); for (const q of items) T.img(q.k, q.x, q.y, q.r * 2.3, Math.sin(now * 2 + q.s) * .3); if (mal > 0 && Math.sin(now * 40) > .3) g.globalAlpha = .5; nu.draw(g, x, y(), R(), T.D, { tilt: clamp(vx / 2600, -.3, .3) }); g.globalAlpha = 1;
    },
  };
}

/* ---------- Haut perché : rebondir jusqu'à l'espace ---------- */
function saute(T) {
  const { g, nu } = T, G = 1500, V = 800; let R, x = T.W / 2, tx = x, y = 0, vy = -V, vx = 0, cam = 0, haut = 0, plats = [], stars = [], bonus = 0, x0 = 0, p0 = 0, dir = 0, top = 60, fini = false, lastK = ''; T.vies(null);
  const add = (Y, k, X = rnd(56, T.W - 56)) => plats.push({ k, x: X, y: Y, w: k === 'tremplin' ? 92 : 100, v: k === 'oiseau' ? rnd(60, 110) * (Math.random() < .5 ? -1 : 1) : 0, t: 0 }); add(60, 'petitnuage', T.W / 2);
  const fill = () => { while (top > cam - T.H * .75 - 200) { const m = -top / 10, gap = Math.min(172, 84 + m * .11) * rnd(.86, 1.06); top -= gap; const p = Math.random(), k = p < .07 && lastK !== 'tremplin' ? 'tremplin' : p < .07 + Math.min(.3, m * .0008) ? 'oiseau' : p < .37 + Math.min(.3, m * .0006) ? 'parasol' : 'petitnuage'; lastK = k; add(top, k); if (Math.random() < .42) stars.push({ x: rnd(40, T.W - 40), y: top - rnd(40, 80) }); } }; fill();
  return {
    mesure() { R = Math.min(44, T.W * .11); }, gain: () => Math.min(90, bonus + Math.floor(T.score / 14)), bas(a) { x0 = a; p0 = tx; }, bouge(a) { tx = p0 + (a - x0) * 1.5; }, clavier(d) { dir = d; },
    pas(dt, over) {
      R ||= Math.min(44, T.W * .11); if (dir) tx += dir * 560 * dt; tx = clamp(tx, R * .7, T.W - R * .7); const old = x; x = lerp(x, tx, 1 - Math.exp(-dt * 13)); vx = lerp(vx, (x - old) / dt, .2); vy += G * dt; const py = y; y += vy * dt; nu.want = [clamp(vx / 300, -1, 1), clamp(vy / 700, -1, 1)]; nu.push(0, 0, -vx / 9000, -vy / 60000);
      for (const p of plats) { if (p.v) { p.x += p.v * dt; if (p.x < 50 || p.x > T.W - 50) { p.v *= -1; p.x = clamp(p.x, 50, T.W - 50); } } if (p.t) p.t += dt; const foot = R * .72; if (!over && vy > 0 && !(p.k === 'parasol' && p.t) && Math.abs(p.x - x) < p.w * .5 + R * .35 && py + foot <= p.y + 4 && y + foot >= p.y - 8) { y = p.y - 8 - foot; vy = -V * (p.k === 'tremplin' ? 1.62 : 1); p.t = .001; nu.bounce(p.k === 'tremplin' ? 1.4 : .8); if (p.k === 'tremplin') { nu.happy = 1; play('boing', { rate: 1.2 }); parle(); } else play('pop', { rate: p.k === 'oiseau' ? 1.5 : 1.1 }); T.eclat(x, p.y - cam + T.H * .6, '#fff', 5); break; } }
      stars = stars.filter(s => { if (over || Math.hypot(s.x - x, s.y - y) > R + 18) return s.y < cam + T.H; bonus++; note(bonus % 10); T.eclat(s.x, s.y - cam + T.H * .6, '#ffd23f'); return false; });
      if (!fini) cam = Math.min(cam, y); const m = Math.max(0, Math.floor(-y / 10)); if (m > haut && !over) { haut = m; T.points(m); } plats = plats.filter(p => p.y < cam + T.H * .6 && p.t < .6 || p.y < cam + T.H * .6 && p.k !== 'parasol'); fill(); if (!over && y - cam > T.H * .4 + R) { fini = true; nu.mood.triste = 1; T.perdu(Math.min(90, bonus + Math.floor(T.score / 14))); }
    },
    dessine(now) {
      const W = T.W, H = T.H, m = -cam / 10, S = [[0, '#3a78f2', '#bfe6ff'], [130, '#4f7cf2', '#ffd3e2'], [280, '#4a5fd8', '#ffb98a'], [560, '#3a2f92', '#e8739a'], [900, '#10123f', '#3a2f86'], [1e9, '#0b0d30', '#2a2470']], i = Math.max(1, S.findIndex(s => s[0] > m)), k = i === 5 ? Math.min(1, (m - 900) / 400) : (m - S[i - 1][0]) / (S[i][0] - S[i - 1][0]), q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, mix(S[i - 1][1], S[i][1], k)); q.addColorStop(1, mix(S[i - 1][2], S[i][2], k)); g.fillStyle = q; g.fillRect(0, 0, W, H);
      const nuit = clamp((m - 420) / 400, 0, 1); if (nuit) { g.fillStyle = '#fff'; for (let j = 0; j < 46; j++) { g.globalAlpha = nuit * (.5 + .5 * Math.sin(now * 2 + j)); g.beginPath(); g.arc((j * 97.3) % W, ((j * 61.7 - cam * .12) % H + H) % H, 1 + j % 3 * .6, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      g.globalAlpha = .3 * (1 - nuit * .7); for (let j = 0; j < 4; j++) T.img('petitnuage', (j * 151 + 60) % W, ((j * 260 - cam * .3) % (H + 160) + H + 160) % (H + 160) - 80, 150); g.globalAlpha = 1; if (m < 90) { const b = H * .6 - cam + 110; g.fillStyle = '#3fa66b'; g.beginPath(); g.moveTo(0, H * 2); g.lineTo(0, b); g.quadraticCurveTo(W / 2, b - 50, W, b + 10); g.lineTo(W, H * 2); g.fill(); }
      const oy = H * .6 - cam; for (const p of plats) { const Y = p.y + oy; if (Y < -60) continue; if (p.k === 'parasol') { const c = p.t ? clamp(1 - p.t * 2, 0, 1) : 1; g.save(); g.translate(p.x, Y + 12 + (p.t ? p.t * 260 : 0)); g.globalAlpha = c; const i = im.parasol; if (i) { g.scale(p.t ? .3 + c * .7 : 1, 1); g.drawImage(i, -56, -18, 112, 56); } g.restore(); } else if (p.k === 'oiseau') T.img('oiseau', p.x, Y + 12 + Math.sin(now * 5) * 3, 104, 0, Math.sign(p.v)); else T.img(p.k, p.x, Y + (p.k === 'tremplin' ? 14 : 14) + (p.t && p.t < .3 ? Math.sin(p.t * 10.500) * 9 : 0), p.k === 'tremplin' ? 98 : 108); }
      for (const s of stars) T.img('etoile', s.x, s.y + oy, 38, Math.sin(now * 3 + s.x) * .25); nu.draw(g, x, y + oy, R, T.D, { tilt: clamp(vx / 2400, -.35, .35) });
    },
  };
}

/* ---------- Météo mémo : refaire la météo dans l'ordre ---------- */
function memo(T) {
  const { g, nu } = T, K = [['soleil', '#ffb52e', '#c97a0c', 0], ['pluie', '#3f8fdc', '#22609f', 2], ['vent', '#3fb59a', '#1f7d68', 4], ['orage', '#7a5cd6', '#4c359c', 6]]; let seq = [], phase = 'pause', i = 0, t = 3, on = -1, lit = 0, anim = 0, ciel = 0, gouttes = [], timers = 0; T.vies(null);
  const pas = () => Math.max(.3, .62 - seq.length * .025), box = k => { const W = Math.min(T.W, 460), gap = 12, w = (W - 24 - gap) / 2, h = Math.min(w * .82, T.H * .2), x = (T.W - W) / 2 + 12 + (k % 2) * (w + gap), y = T.H - Math.max(26, T.H * .045) - (2 - (k >> 1)) * (h + gap); return [x, y, w, h]; };
  function montre(k, vif = 1) { on = k; lit = .38 * vif + .1; anim = .8; nu.neutre?.(); note(K[k][3] + 2); if (k === 0) { nu.happy = .7; } if (k === 1) { play('goutte'); } if (k === 2) { play('vent', { vol: .5 }); nu.push(0, 0, 1.6, 0); } if (k === 3) { play('eclair', { vol: .28 }); nu.shake = .3; } }
  const gain = () => Math.min(90, Math.round(T.score * (T.score + 3) / 2.4));
  const neuf = () => { seq.push(Math.floor(Math.random() * 4)); if (seq.length === 1) seq.push(Math.floor(Math.random() * 4)); phase = 'montre'; i = 0; t = .5; };
  return {
    gain, bas(x, y) { if (phase !== 'joue') return; const k = [0, 1, 2, 3].find(k => { const [a, b, w, h] = box(k); return x > a && x < a + w && y > b && y < b + h; }); if (k != null) this.choix(k); }, clavier(_, key) { if (phase === 'joue' && '1234'.includes(key) && key) this.choix(+key - 1); },
    choix(k) { montre(k); navigator.vibrate?.(10); if (k !== seq[i]) { phase = 'fin'; nu.mood.triste = 1; nu.happy = 0; play('aie', { after: .15 }); on = seq[i]; lit = 1.4; return T.perdu(gain()); } if (++i === seq.length) { T.points(T.score + 1); phase = 'pause'; t = 1.15; nu.happy = 1.1; nu.bounce(1); play('content', { after: .25 }); const n = T.score; for (let j = 0; j < 3; j++) T.eclat(T.W / 2 + (j - 1) * 60, T.H * .3, ['#ffd23f', '#ff5d7e', '#4fc27e'][j], 8); if (n % 3 === 0) T.mot(T.W / 2, T.H * .22, 'Bravo !'); } },
    pas(dt) { lit = Math.max(0, lit - dt); anim = Math.max(0, anim - dt); ciel = lerp(ciel, T.score, 1 - Math.exp(-dt * 3)); if (phase === 'pause' && (t -= dt) < 0) neuf(); if (phase === 'montre' && (t -= dt) < 0) { if (i < seq.length) { montre(seq[i++], pas() / .62); t = pas(); } else { phase = 'joue'; i = 0; } }
      if (on === 1 && anim > 0) gouttes.push({ x: rnd(-.8, .8), y: 0 }); gouttes = gouttes.filter(q => (q.y += dt * 2.6) < 1.5); },
    dessine(now) {
      const W = T.W, H = T.H, C = anim > 0 && on >= 0 ? K[on][1] : '#3a6cf0'; this.c = this.c || '#3a6cf0'; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#23398f'); q.addColorStop(.55, '#4d7bf5'); q.addColorStop(1, '#23398f'); g.fillStyle = q; g.fillRect(0, 0, W, H); const [, y0] = box(0), cy = y0 * .6, R = Math.min(W * .24, y0 * .24, 120);
      // Une guirlande de fanions : un par manche réussie
      const n = 9, f = Math.max(74, H * .1); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, f); g.quadraticCurveTo(W / 2, f + 50, W, f); g.stroke(); for (let j = 0; j < n; j++) { const k = clamp(ciel - j, 0, 1), u = (j + .5) / n, Y = f + 100 * u * (1 - u); if (k > .02) { g.fillStyle = ciel - j > 9 ? '#ffd23f' : ARC[j % 6]; g.save(); g.translate(u * W, Y); g.rotate(Math.sin(now * 2 + j) * .1); g.scale(1, k); g.beginPath(); g.moveTo(-W * .042, 0); g.lineTo(W * .042, 0); g.lineTo(0, W * .1); g.fill(); g.restore(); } }
      g.globalAlpha = anim > 0 ? .5 * Math.min(1, anim * 3) : 0; g.fillStyle = C; g.beginPath(); g.arc(W / 2, cy, R * 1.9, 0, TAU); g.fill(); g.globalAlpha = 1; if (on === 0 && anim > 0) { g.fillStyle = '#ffd84d'; g.save(); g.translate(W / 2, cy); g.rotate(now); for (let j = 0; j < 12; j++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(R * 1.2, -R * .1); g.lineTo(R * 1.6, 0); g.lineTo(R * 1.2, R * .1); g.fill(); } g.restore(); }
      g.strokeStyle = '#bfeaff'; g.lineWidth = 4; g.lineCap = 'round'; for (const q of gouttes) { g.beginPath(); g.moveTo(W / 2 + q.x * R, cy + R * .5 + q.y * R); g.lineTo(W / 2 + q.x * R, cy + R * .62 + q.y * R); g.stroke(); } if (on === 2 && anim > 0) { g.strokeStyle = '#fff'; g.lineWidth = 5; for (let j = 0; j < 4; j++) { const a = ((now * 900 + j * 170) % (W + 200)) - 140; g.beginPath(); g.moveTo(a, cy - R * .7 + j * R * .45); g.lineTo(a + 70, cy - R * .7 + j * R * .45); g.stroke(); } }
      nu.draw(g, W / 2 + (on === 2 ? Math.sin(anim * 4) * R * .2 : 0), cy + Math.sin(now * 1.5) * 4, R, T.D); if (on === 3 && anim > .35) { g.fillStyle = '#ffe24d'; for (const s of [-1, 1]) { g.save(); g.translate(W / 2 + s * R * .5, cy + R * .62); g.scale(s * R / 100, R / 100); g.beginPath(); for (const [a, b] of [[6, 0], [-18, 34], [-2, 34], [-14, 68], [18, 24], [3, 24], [16, 0]]) g.lineTo(a, b); g.fill(); g.restore(); } }
      g.textAlign = 'center'; g.font = '700 20px "Baloo 2"'; g.fillStyle = '#fff'; g.fillText(phase === 'joue' ? 'À toi !' : phase === 'montre' ? 'Regarde bien' : '', W / 2, y0 - 16); g.textAlign = 'left';
      K.forEach(([k, c, o], j) => { const [x, y, w, h] = box(j), a = on === j && lit > 0, d = a ? 5 : 0; g.fillStyle = o; g.beginPath(); g.roundRect ? g.roundRect(x, y + 7, w, h, 24) : g.rect(x, y + 7, w, h); g.fill(); g.fillStyle = a ? mix(c, '#ffffff', .5) : c; g.globalAlpha = phase === 'montre' && !a ? .75 : 1; g.beginPath(); g.roundRect ? g.roundRect(x, y + d, w, h, 24) : g.rect(x, y + d, w, h); g.fill(); g.globalAlpha = 1; T.img(k, x + w / 2, y + h / 2 + d, Math.min(w, h) * (a ? .92 : .78)); });
    },
  };
}
