// Les règles, sans rien dessiner : monde physique, tirs, dégâts. Sert au jeu et à tools/verifier.mjs.
// Unités : mètres et secondes, y vers le haut, le sol à y = 0, la fronde à x = 0.
import { World, Edge, Box, Circle, Polygon, Vec2 } from '../vendor/planck.min.js';

export const DT = 1 / 60, G = 9.5, SLING = { x: 0, y: 2.15 }, PULL = 1.65, SPEED = 9.2;   // SPEED : m/s par mètre d'élastique
export const CHEESE = {
  camembert: { nom: 'Camembert', r: .42, d: 2.6, dit: 'Tire-le en arrière, vise, lâche.' },
  chevre: { nom: 'Chèvre', r: .38, d: 2.6, dit: 'Touche l’écran en plein vol : il se coupe en trois.' },
  brie: { nom: 'Brie', r: .4, d: 3, bois: 3, dit: 'Touche l’écran en plein vol : il fonce et transperce le bois.' },
  bleu: { nom: 'Bleu', r: .42, d: 2.6, dit: 'Touche l’écran quand tu veux : il explose.' },
  meule: { nom: 'Meule', r: .62, d: 3.4, dit: 'Touche l’écran en plein vol : elle tombe à pic et broie la pierre.' },
};
// hp : quantité de mouvement encaissée avant de casser
export const MAT = { bois: { d: .9, hp: 7.5, f: .6 }, pierre: { d: 1.9, hp: 24, f: .7 }, verre: { d: .8, hp: 1.7, f: .35 }, poudre: { d: 1, hp: 2.2, f: .6 } };
export const RAT = { rat: { r: .42, hp: 1.15 }, garde: { r: .45, hp: 5.4 }, cardinal: { r: .72, hp: 13 } };

export class Partie {
  /** niveau : { fromages, blocs: [[matière, x, y, l, h, forme]], rats: [[genre, x, y]], rocs: [[x, y, l, h]], vent } ; x, y = milieu du bas */
  constructor(n) {
    this.n = n; this.w = new World({ gravity: Vec2(0, -G), allowSleep: true }); this.t = 0; this.events = []; this.queue = [...n.fromages]; this.shots = []; this.vent = n.vent || 0; this.boom = []; this.still = 0;
    const ground = this.w.createBody(); ground.createFixture(new Edge(Vec2(-60, 0), Vec2(90, 0)), { friction: .8 }); ground.setUserData({ k: 'sol' });
    this.rocs = (n.rocs || []).map(([x, y, l, h]) => { const b = this.w.createBody(Vec2(x, y + h / 2)), o = { k: 'roc', b, l, h }; b.createFixture(new Box(l / 2, h / 2), { friction: .8 }); b.setUserData(o); return o; });
    this.blocs = n.blocs.map(([m, x, y, l, h, f]) => {
      const b = this.w.createBody({ type: 'dynamic', position: Vec2(x, y + h / 2) }), M = MAT[m], opt = { density: M.d, friction: M.f, restitution: .05 };
      b.createFixture(f === 'toit' ? new Polygon([Vec2(-l / 2, -h / 2), Vec2(l / 2, -h / 2), Vec2(0, h / 2)]) : f === 'rond' ? new Circle(l / 2) : new Box(l / 2, h / 2), opt);
      // Une grosse pièce résiste mieux qu'une fine
      const o = { k: 'bloc', m, b, l, h, f, hp: M.hp * (m === 'verre' || m === 'poudre' ? 1 : Math.min(1.8, .7 + l * h * .5)), x0: x }; o.max = o.hp; b.setUserData(o); return o;
    });
    this.rats = n.rats.map(([g, x, y]) => { const R = RAT[g], b = this.w.createBody({ type: 'dynamic', position: Vec2(x, y + R.r), angularDamping: 2.5 }); b.createFixture(new Circle(R.r), { density: .9, friction: .8, restitution: .1 }); const o = { k: 'rat', g, b, r: R.r, hp: R.hp, max: R.hp }; b.setUserData(o); return o; });
    this.total = this.rats.length; for (const o of [...this.blocs, ...this.rats]) o.b.setAwake(false);
    this.w.on('pre-solve', c => { const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData(); if (a.dead || b.dead) c.setEnabled(false); });
    this.w.on('begin-contact', c => this.hit(c));
  }
  hit(c) {
    const A = c.getFixtureA().getBody(), B = c.getFixtureB().getBody(), a = A.getUserData(), b = B.getUserData(); if (a.dead || b.dead) return;
    const m = c.getWorldManifold(null); if (!m) return; const p = m.points[0], va = A.getLinearVelocityFromWorldPoint(p), vb = B.getLinearVelocityFromWorldPoint(p);
    const v = Math.abs((va.x - vb.x) * m.normal.x + (va.y - vb.y) * m.normal.y), ma = A.isDynamic() ? A.getMass() : 1e3, mb = B.isDynamic() ? B.getMass() : 1e3;
    for (const s of [a, b]) if (s.k === 'tir' && !s.touch) { s.touch = true; s.at = this.t; }
    if (v < .9) return; const J = v * ma * mb / (ma + mb);
    if (J > 1) this.events.push({ e: 'choc', x: p.x, y: p.y, J, a: a.k === 'bloc' ? a.m : a.k, b: b.k === 'bloc' ? b.m : b.k });
    const broke = [this.hurt(a, J, b, v), this.hurt(b, J, a, v)];
    // Le fromage traverse ce qu'il casse, en y laissant de l'élan
    for (const [s, B2, o, i] of [[a, A, b, 1], [b, B, a, 0]]) if (s.k === 'tir' && broke[i]) { c.setEnabled(false); const u = B2.getLinearVelocity(), k = o.m === 'verre' ? .93 : o.k === 'rat' ? .85 : s.c === 'brie' ? .88 : .72; this.boom.push(() => B2.setLinearVelocity(Vec2(u.x * k, u.y * k))); }
  }
  hurt(o, J, by, v) {
    if (o.k !== 'bloc' && o.k !== 'rat') return false;
    let d = J; if (by.k === 'tir') { const C = CHEESE[by.c]; if (o.m === 'bois') d *= C.bois || 1; if (o.m === 'pierre' && by.slam) d *= 2.2; if (o.k === 'rat') d *= 1.6; } else if (o.k === 'rat') d = Math.max(0, d - .35); else if (o.k === 'bloc') d *= .55;
    if (o.k === 'bloc' && d < o.max * .12) return false; o.hp -= d; if (o.hp > 0) { if (o.k === 'rat' && d > .3) this.events.push({ e: 'aie', o }); return false; }
    this.kill(o); return true;
  }
  kill(o) { if (o.dead) return; o.dead = true; const p = o.b.getPosition(); this.events.push({ e: o.k === 'rat' ? 'ko' : 'casse', o, x: p.x, y: p.y, a: o.b.getAngle() }); if (o.m === 'poudre') this.boom.push(() => this.blast(p.x, p.y, 2.6, 13)); }
  blast(x, y, R, F) {
    this.events.push({ e: 'boum', x, y, R });
    for (let b = this.w.getBodyList(); b; b = b.getNext()) {
      const o = b.getUserData(); if (!b.isDynamic() || !o || o.dead) continue; const p = b.getPosition(), dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy), s = o.r || Math.min(o.l, o.h) / 2; if (d - s > R) continue;
      const k = 1 - Math.max(0, d - s) / R, J = F * k * Math.min(1, b.getMass() * .9), n = d || 1; b.applyLinearImpulse(Vec2(dx / n * J, (dy / n + .35) * J), p, true); b.applyAngularImpulse((dx > 0 ? -1 : 1) * J * .08, true);
      if (o.k !== 'tir') { o.hp -= F * k * (o.k === 'rat' ? 1 : o.m === 'pierre' ? .8 : 1.1); if (o.hp <= 0) this.kill(o); }
    }
  }
  /** Tire le prochain fromage. px, py : où il est tenu par rapport à la fourche. */
  tire(px, py) {
    const l = Math.hypot(px, py), k = l > PULL ? PULL / l : 1; px *= k; py *= k; const c = this.queue.shift(); if (!c) return null;
    return this.last = this.add(c, SLING.x + px, SLING.y + py, -px * SPEED, -py * SPEED, CHEESE[c].r, { main: true });
  }
  add(c, x, y, vx, vy, r, more) { const b = this.w.createBody({ type: 'dynamic', bullet: true, position: Vec2(x, y), linearVelocity: Vec2(vx, vy), angularVelocity: -2, angularDamping: 1 }); b.createFixture(new Circle(r), { density: CHEESE[c].d, friction: .6, restitution: .22 }); const o = { k: 'tir', c, b, r, t0: this.t, ...more }; b.setUserData(o); this.shots.push(o); this.still = 0; return o; }
  /** Le pouvoir, une fois par fromage. Tous sauf le bleu doivent être encore en l'air. */
  pouvoir() {
    const s = this.last; if (!s || s.used || s.gone || s.c === 'camembert' || (s.touch && s.c !== 'bleu')) return false; s.used = true; const p = s.b.getPosition(), v = s.b.getLinearVelocity(), n = Math.hypot(v.x, v.y) || 1;
    if (s.c === 'chevre') for (const a of [-.2, .2]) { const c = Math.cos(a), q = Math.sin(a); this.add('chevre', p.x - v.y / n * a * 3, p.y + v.x / n * a * 3, v.x * c - v.y * q, v.x * q + v.y * c, s.r, { used: true }); }
    if (s.c === 'brie') { const f = Math.max(17, n * 1.5) / n; s.b.setLinearVelocity(Vec2(v.x * f, v.y * f)); s.b.setAngularVelocity(0); s.dash = true; }
    if (s.c === 'bleu') { s.gone = this.t; this.w.destroyBody(s.b); s.p = Vec2(p.x, p.y); this.blast(p.x, p.y, 2.7, 13); }
    if (s.c === 'meule') { s.b.setLinearVelocity(Vec2(v.x * .12, -17)); s.slam = true; }
    this.events.push({ e: 'pouvoir', c: s.c, x: p.x, y: p.y }); return true;
  }
  step() {
    this.t += DT; const u = this.last; if (u?.c === 'bleu' && u.touch && !u.used && this.t - u.at > 1.7) this.pouvoir();   // le bleu finit toujours par exploser
    if (this.vent) for (const s of this.shots) if (!s.gone && !s.touch) s.b.applyForceToCenter(Vec2(this.vent * s.b.getMass(), 0), true);
    this.w.step(DT, 8, 4); const q = this.boom; this.boom = []; q.forEach(f => f());
    for (const o of [...this.blocs, ...this.rats]) if (o.b && (o.dead || Math.abs(o.b.getPosition().x) > 40)) { if (!o.dead) this.kill(o); const p = o.b.getPosition(); o.p = Vec2(p.x, p.y); this.w.destroyBody(o.b); o.b = null; }
    for (const s of this.shots) if (!s.gone) { const p = s.b.getPosition(), v = s.b.getLinearVelocity(); if (s.touch && v.x * v.x + v.y * v.y < .05) s.rest = (s.rest || 0) + DT; else s.rest = 0; if (p.x > 26 || p.x < -14 || s.rest > .7 || (s.touch && this.t - s.at > 7)) { s.gone = this.t; s.p = Vec2(p.x, p.y); s.a = s.b.getAngle(); this.w.destroyBody(s.b); this.events.push({ e: 'fini', o: s }); } }
    let e = 0; for (const o of [...this.blocs, ...this.rats]) if (o.b?.isAwake()) { const v = o.b.getLinearVelocity(); e = Math.max(e, Math.hypot(v.x, v.y), Math.abs(o.b.getAngularVelocity()) * .3); }
    this.still = e < .12 && this.shots.every(s => s.gone || s.rest > .2) ? this.still + DT : 0;
  }
  get reste() { return this.rats.filter(r => !r.dead).length; }
  /** Le tir précédent est assez avancé pour en charger un autre. */
  get libre() { const s = this.last; return !s || !!s.gone || this.still > .3 || (s.touch && this.t - s.at > 3.2); }
  get calme() { return this.still > .5 || (this.last && this.shots.every(s => s.gone) && this.t - (this.last.at || this.last.t0) > 9); }
}
/** Le début de la trajectoire, pour la visée. */
export function vise(px, py, vent = 0, n = 40, pas = 3) {
  const l = Math.hypot(px, py), k = l > PULL ? PULL / l : 1; px *= k; py *= k; let x = SLING.x + px, y = SLING.y + py, vx = -px * SPEED, vy = -py * SPEED; const out = [];
  for (let i = 0; i < n * pas && y > 0; i++) { vx += vent * DT; vy -= G * DT; x += vx * DT; y += vy * DT; if (i % pas === pas - 1) out.push([x, y]); } return out;
}
