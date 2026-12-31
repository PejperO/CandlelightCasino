/*
 * Znak na posadzce. Tli się, co jakiś czas przebiega po nim światło, a gdy ktoś patrzy na stół, żarzy się od jego strony.
 * Dotknięty zapala po kolei pięć zimnych płomieni na końcach ramion.
 */
import { COLD } from '../art/crypt.js';
import { drawFlame } from '../art/props.js';
import { dither } from '../gfx/surface.js';

const HEAT = [null, 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'g5'], TAU = Math.PI * 2, TIPS = 5;
const corner = (i) => -Math.PI / 2 + (i * TAU) / TIPS;
/** Jak daleko za czołem światła jest punkt u, gdy czoło jest w head: 1 na czole, 0 za ogonem. */
const tail = (u, head, long) => { const behind = head - u; return behind < 0 || behind > long ? 0 : 1 - behind / long; };

export class Sigil {
  /** tall: większe płomienie, tam, gdzie znak widać z bliska. */
  constructor({ tall = false } = {}) { Object.assign(this, { tall, time: 0, power: 1, drawn: 1, pull: 0, side: 0, goal: null, blaze: 0, flames: 0, sweep: null, next: 2.5, sparks: [], tips: [] }); }

  resize(cx, cy, rx, ry) {
    const marks = new Map(), at = (a, k = 1) => [Math.round(cx + Math.cos(a) * rx * k), Math.round(cy + Math.sin(a) * ry * k)];
    const add = ([x, y], more) => { const key = `${x},${y}`; if (!marks.has(key)) marks.set(key, { x, y, a: Math.atan2((y - cy) / ry, (x - cx) / rx), ...more }); };
    // gwiazda jednym pociągnięciem: 0, 2, 4, 1, 3 i z powrotem
    for (let i = 0; i < TIPS; i++) {
      const [x0, y0] = at(corner(i * 2)), [x1, y1] = at(corner(i * 2 + 2)), n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) add([Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n)], { star: true, u: (i + k / n) / TIPS });
    }
    for (const [k, dim] of [[1, 0], [1.14, 0.9]]) for (let i = 0; i < 720; i++) add(at(-Math.PI / 2 + (i * TAU) / 720, k), { star: false, u: i / 720, dim });
    // kreski między okręgami, jak na tarczy zegara
    for (let i = 0; i < 30; i++) if (i % 6) add(at(-Math.PI / 2 + (i * TAU) / 30, 1.07), { star: false, u: i / 30, dim: i % 3 ? 0.9 : 0 });
    Object.assign(this, { cx, cy, rx, ry, marks: [...marks.values()], tips: Array.from({ length: TIPS }, (_, i) => at(corner(i))) });
  }

  /** W którą stronę ma się żarzyć: punkt, na który ktoś patrzy, albo null. */
  face(point) {
    this.goal = point ? 1 : 0;
    if (point) this.side = Math.atan2((point[1] - this.cy) / this.ry, (point[0] - this.cx) / this.rx);
  }

  /** Światło obiega krąg, rysuje gwiazdę albo cały znak bierze oddech. */
  shimmer(kind = ['ring', 'star', 'breath'][Math.floor(Math.random() * 3)]) { this.sweep = { kind, u: 0, long: { ring: 2.4, star: 3.2, breath: 2.6 }[kind] }; }

  /** Znak rysuje się od zera. */
  ignite() { this.drawn = 0; }

  flare(power = 1) { this.blaze = Math.max(this.blaze, power); this.throw(Math.round(16 * power)); }

  /** Kolejny płomień. Oddaje true, gdy pali się już całe pięć. */
  light() {
    this.flames = (this.flames % TIPS) + 1;
    this.left = 7;
    this.flare(this.flames === TIPS ? 1 : 0.35);
    return this.flames === TIPS;
  }

  /** Tyle płomieni pali się, dopóki ktoś tego nie zmieni. */
  hold(n) { this.flames = n; this.left = Infinity; }

  /** Dopalają się jeszcze przez chwilę. */
  fade() { this.left = 1.6; }

  /** Gaśnie ostatni, a zostaje po nim dym. */
  snuff() {
    const [x, y] = this.tips[--this.flames];
    for (let i = 0; i < 7; i++) this.sparks.push({ x: x + Math.random() * 4 - 2, y: y - 3, vx: (Math.random() - 0.5) * 10, vy: -10 - Math.random() * 16, life: 0.6 + Math.random() * 0.7, smoke: true });
  }

  throw(n) { for (let i = 0; i < n; i++) { const { x, y } = this.marks[Math.floor(Math.random() * this.marks.length)]; this.sparks.push({ x, y, vx: (Math.random() - 0.5) * 8, vy: -8 - Math.random() * 22, life: 0.7 + Math.random() * 0.9 }); } }

  update(dt) {
    this.time += dt;
    this.drawn = Math.min(1, this.drawn + dt / 1.5);
    this.pull += Math.max(-dt * 4, Math.min(dt * 4, (this.goal || 0) - this.pull));
    this.blaze = Math.max(0, this.blaze - dt * 0.8);
    if (this.flames && (this.left -= dt) < 0) this.flames = 0;
    if (this.sweep) { this.sweep.u += dt / this.sweep.long; if (this.sweep.u >= 1) this.sweep = null; } else if ((this.next -= dt) < 0) { this.next = 4 + Math.random() * 6; this.shimmer(); }
    if (this.pull > 0.5 && Math.random() < dt * 5) this.throw(1);
    for (const spark of this.sparks) { spark.x += spark.vx * dt; spark.y += spark.vy * dt; spark.life -= dt; }
    this.sparks = this.sparks.filter(({ life }) => life > 0);
  }

  /** Jak gorący jest punkt, w stopniach skali HEAT. */
  heat({ star, u, a, dim = 0 }) {
    const { sweep, pull, blaze, time } = this;
    let hot = 2.15 + Math.sin(time * 0.9) * 0.3 - dim;
    if (sweep?.kind === 'breath') hot += Math.sin(sweep.u * Math.PI) * 2;
    else if (sweep && star === (sweep.kind === 'star')) hot += tail(u, sweep.u * 1.5, 0.5) * 4.6;
    if (pull) hot += pull * (Math.max(0, Math.cos(a - this.side)) ** 2 * (2.9 + Math.sin(time * 6 - u * 40) * 0.6) - 0.35);
    return hot + blaze * 3.4;
  }

  draw(s, power = 1) {
    const { drawn, marks, tips, flames, time } = this;
    for (const mark of marks) {
      if (mark.u > drawn) continue;
      const hot = Math.max(0, Math.min(HEAT.length - 1, this.heat(mark) * power + (drawn < 1 ? tail(mark.u, drawn, 0.2) * 4 : 0))), low = Math.floor(hot), color = HEAT[low + (dither(mark.x, mark.y, hot - low) ? 1 : 0)];
      if (color) s.set(mark.x, mark.y, color);
    }
    for (const { x, y, life, smoke } of this.sparks) s.set(Math.round(x), Math.round(y), smoke ? (life > 0.6 ? 'n5' : 'n3') : life > 0.9 ? 'g5' : life > 0.45 ? 'r5' : 'r3');
    for (let i = 0; i < flames; i++) drawFlame(s, tips[i][0], tips[i][1], time, i * 2, this.tall, COLD);
  }
}
