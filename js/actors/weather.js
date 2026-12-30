/*
 * Pogoda za oknem i przed bramą: zimą śnieg, wiosną płatki, latem świetliki, jesienią liście, a w sylwestra fajerwerki.
 * Płatek nie ma własnego życia, jego miejsce wynika z zegara, więc nic się nie rozjeżdża po dłuższej przerwie.
 */
import { feast } from '../art/look.js';
import { glow, random } from '../art/room.js';
import { Surface } from '../gfx/surface.js';

const art = (rows, legend) => rows.map((text) => Surface.from(text.split('/'), legend));
const FLAKES = art(['.L./LLL/.L.', 'LL/LL', 'L', 'b'], { L: 'i4', b: 'b4' });
const PETALS = art(['pp./sps/.pp', '.pp/sp.', 'sp/pp', 'ps./.pp'], { p: 'r5', s: 's3' });
/** Liść w obrocie: na płask, z ukosa, na kancie i z drugiego ukosa. */
const LEAF = ['..R./.RRr/RRr./.r..', '.RR/RRr/rr.', 'R./Rr/Rr/.r', 'RR./rRR/.rr'], LEAVES = [['g2', 'g3'], ['r3', 'r4'], ['g3', 'g4'], ['w4', 'w5']].map(([r, R]) => art(LEAF, { r, R }));
const HEART = Surface.from(['q.q', 'qqq', '.q.'], { q: 'r5' });

/** Co leci z góry: ile pikseli okna przypada na jeden płatek, prędkość w dół, wiatr i kołysanie. */
const FALLS = { winter: { room: 300, speed: 15, wind: 3, sway: 3 }, spring: { room: 640, speed: 9, wind: 9, sway: 6 }, autumn: { room: 900, speed: 13, wind: 6, sway: 8 } };
/** Kolory fajerwerków, od rozbłysku do zgaśnięcia. */
const BURSTS = [['i4', 'g5', 'g4', 'g3', 'g2'], ['i4', 'r5', 'r4', 'r3', 'r2'], ['i4', 'b4', 'b4', 'b3', 'b2'], ['i4', 'e5', 'e5', 'e4', 'e3']];

export class Weather {
  constructor() { this.time = 0; this.sparks = []; this.rockets = []; this.blasts = []; this.next = 0.8; }

  /**
   * box: okno na ekranie, pane(x, y): czy ten punkt okna to szyba, sky: wysokości w oknie, na których coś widać, [[od, do], ...].
   * air(x, y): gdzie jeszcze coś leci z góry, bo na dworze pada też przed murami, dense: ile razy gęściej niż zwykle, seed: inne okno, inne płatki.
   */
  resize(box, pane, sky, { air = pane, dense = 1, seed = 17 } = {}) {
    const rnd = random(seed), [, , w, h] = box;
    Object.assign(this, { box, pane, sky, air, dense, sparks: [], rockets: [], blasts: [] });
    this.bits = Array.from({ length: Math.ceil(((w * h) / FALLS.winter.room) * dense) }, () => ({ x: rnd() * w, y: rnd() * h, near: rnd(), phase: rnd() * 6.3 }));
  }

  /** Fajerwerki lecą szybko, więc potrzebują pełnych klatek. */
  get busy() { return this.sparks.length + this.rockets.length > 0; }

  update(dt) {
    this.time += dt;
    if (!feast.newyear) return;
    const { box: [, , w, h], sky } = this;
    if ((this.next -= dt) < 0) {
      const [from, to] = sky[Math.floor(Math.random() * sky.length)];
      this.next = Math.random() < 0.35 ? 0.2 : 0.6 + Math.random() * 1.1;
      this.rockets.push({ x: w * (0.16 + Math.random() * 0.68), y: h, top: from + Math.random() * (to - from), color: Math.floor(Math.random() * BURSTS.length) });
    }
    for (const rocket of this.rockets) { rocket.y -= 190 * dt; if (rocket.y <= rocket.top) this.burst(rocket); }
    for (const blast of this.blasts) blast.age += dt;
    this.blasts = this.blasts.filter(({ age }) => age < 0.22);
    this.rockets = this.rockets.filter(({ y, top }) => y > top);
    for (const spark of this.sparks) {
      const drag = Math.exp(-dt * 1.7);
      Object.assign(spark, { age: spark.age + dt, x: spark.x + spark.vx * dt, y: spark.y + spark.vy * dt, vx: spark.vx * drag, vy: spark.vy * drag + 26 * dt });
    }
    this.sparks = this.sparks.filter(({ age, life }) => age < life);
  }

  burst({ x, y, color }) {
    const count = 34 + Math.floor(Math.random() * 16), force = 48 + Math.random() * 36, ring = Math.random() < 0.4;
    this.blasts.push({ x, y, age: 0 });
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2, v = force * (ring ? 1 : 0.35 + Math.random() * 0.65);
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.2 + Math.random() * 0.8, color });
    }
  }

  dot(s, x, y, color, where = this.pane) { const [left, top] = this.box, px = Math.floor(x), py = Math.floor(y); if (where(px, py)) s.set(left + px, top + py, color); }

  draw(s) {
    const { box: [left, top, w, h], time, bits, air, dense } = this;
    if (feast.season === 'summer') this.fireflies(s); else {
      const { room, speed, wind, sway } = FALLS[feast.season], count = Math.ceil(((w * h) / room) * dense);
      for (let i = 0; i < count; i++) {
        const { x, y, near, phase } = bits[i], pace = 0.5 + near * 0.8, size = near > 0.9 ? 0 : near > 0.68 ? 1 : near > 0.32 ? 2 : 3;
        const at = [(x + time * wind * pace + Math.sin(time * 0.9 + phase) * sway + w * 9) % w, (y + time * speed * pace) % h].map(Math.floor);
        const flake = feast.season === 'winter' ? (feast.valentine && i % 5 === 0 ? HEART : FLAKES[size]) : (feast.season === 'spring' ? PETALS : LEAVES[i % 4])[Math.floor(time * (1 + near) * 1.6 + phase) % 4];
        if (air(at[0], at[1]) && air(at[0] + flake.w - 1, at[1] + flake.h - 1)) s.blit(flake, left + at[0], top + at[1]);
      }
    }
    for (const { x, y } of this.blasts) glow(s, left + x, top + y, 40, 40, { soft: 0.9, strength: 0.9, clip: [left + 6, top + 6, w - 12, h - 12] });
    for (const { x, y } of this.rockets) for (let i = 0; i < 6; i++) this.dot(s, x, y + i * 2, i < 1 ? 'i4' : i < 3 ? 'g4' : 'g2');
    for (const { x, y, vx, vy, age, life, color } of this.sparks) {
      const fade = age / life, at = Math.min(4, Math.floor(fade * 5)), tones = BURSTS[color];
      if (fade > 0.7 && Math.floor(age * 24) % 2) continue;
      // za iskrą ciągnie się ciemniejsza smuga
      this.dot(s, x - vx * 0.07, y - vy * 0.07, tones[Math.min(4, at + 2)]);
      this.dot(s, x - vx * 0.035, y - vy * 0.035, tones[Math.min(4, at + 1)]);
      this.dot(s, x, y, tones[at]);
      if (fade < 0.6) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) this.dot(s, x + dx, y + dy, tones[at]);
    }
  }

  /** Świetliki krążą nad dachami i zapalają się na zmianę. */
  fireflies(s) {
    const { box: [, , w, h], time, bits, dense, air } = this;
    for (const { x, y, near, phase } of bits.slice(0, Math.ceil(((w * h) / 1000) * dense))) {
      const light = Math.sin(time * (0.8 + near) + phase * 3), px = x + Math.sin(time * 0.31 + phase) * 16 + Math.sin(time * 0.83 + near * 9) * 5, py = h * 0.12 + y * 0.86 + Math.sin(time * 0.47 + phase * 2) * 9;
      if (light < 0) continue;
      this.dot(s, px, py, light > 0.3 ? 'g5' : 'g3', air);
      if (light > 0.3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.dot(s, px + dx, py + dy, light > 0.7 ? 'g4' : 'g2', air);
      if (light > 0.7) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) this.dot(s, px + dx, py + dy, 'g1', air);
    }
  }
}
