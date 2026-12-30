/* Efekty: cząsteczki, promienie i litery wygranej. */
import { LIGHTER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { COIN } from './chips.js';
import { gilded } from './logo.js';
import { SUITS } from '../game/deck.js';
import { pip } from './suits.js';

const SPARK = [
  ['..O..', '..O..', 'OOLOO', '..O..', '..O..'],
  ['.....', '..W..', '.WOW.', '..W..', '.....'],
  ['.....', '.....', '..Y..', '.....', '.....'],
].map((rows) => Surface.from(rows, { O: 'g5', L: 'i4', W: 'g4', Y: 'g3' }));
const HEART = Surface.from(['.k.k.', 'kqkqk', 'kqRRk', '.kRk.', '..k..'], { k: 'n0', q: 'r5', R: 'r4' });
const PUFF = [
  Surface.from(['.II.', 'IIII', 'IIII', '.II.'], { I: 'i2' }),
  Surface.from(['.ii.', 'i..i', 'i..i', '.ii.'], { i: 'e5' }),
];
const FOIL = [Surface.from(['YW', 'GY'], { Y: 'g3', W: 'g5', G: 'g2' }), Surface.from(['WY.', '.YG'], { Y: 'g3', W: 'g4', G: 'g1' })];
const CONFETTI = SUITS.map((suit, i) => pip(suit, ['b4', 'r4', 'g4', 'e5'][i]));

export class Particles {
  constructor() { this.list = []; }

  get busy() { return this.list.length > 0; }

  add(kind, x, y, { vx = 0, vy = 0, gravity = 0, life = 1, delay = 0, floor = Infinity } = {}) {
    if (this.list.length < 400) this.list.push({ kind, x, y, vx, vy, gravity, life, age: -delay, floor, seed: Math.random() * 10 });
  }

  /** Fontanna monet, które odbijają się od podłogi. */
  coins(x, y, count, floor) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5, v = 120 + Math.random() * 150;
      this.add('coin', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, gravity: 420, life: 1.5 + Math.random() * 0.5, delay: i * 0.018, floor });
    }
  }

  confetti(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 150;
      this.add('suit', x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, gravity: 170, life: 1.3 + Math.random() * 0.8 });
    }
  }

  sparks(x, y, w, h, count, spread = 0.7) {
    for (let i = 0; i < count; i++) this.add('spark', x + Math.random() * w, y + Math.random() * h, { life: 0.45, delay: Math.random() * spread });
  }

  puff(x, y, w) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) this.add('puff', x + (side > 0 ? w : 0), y - i * 3, { vx: side * (14 + i * 9), vy: -5, life: 0.28 + i * 0.04 });
    }
  }

  hearts(x, y) {
    for (let i = 0; i < 4; i++) this.add('heart', x + (Math.random() - 0.5) * 22, y, { vx: (Math.random() - 0.5) * 10, vy: -22 - Math.random() * 12, life: 1.1, delay: i * 0.16 });
  }

  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      if (p.age < 0) continue;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.45; p.vx *= 0.7; }
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }

  draw(s) {
    for (const p of this.list) {
      if (p.age < 0) continue;
      const t = p.age / p.life;
      if (t > 0.75 && p.kind !== 'spark' && Math.floor(p.age * 30) % 2) continue; // znika migocząc, bo nie ma przezroczystości
      const art = p.kind === 'coin' ? COIN[Math.floor(p.age * 14 + p.seed) % 4]
        : p.kind === 'suit' ? CONFETTI[Math.floor(p.seed) % 4]
          : p.kind === 'heart' ? HEART
            : p.kind === 'puff' ? PUFF[t < 0.5 ? 0 : 1]
              : p.kind === 'foil' ? FOIL[Math.floor(p.age * 12 + p.seed) % 2]
              : SPARK[[2, 1, 0, 1, 2][Math.min(4, Math.floor(t * 5))]];
      s.blit(art, p.x - art.w / 2, p.y - art.h / 2);
    }
  }
}

/** Obracające się promienie: rozjaśniają to, co pod spodem, najniżej do bottom. */
export function rays(s, cx, cy, angle, radius, { count = 9, inner = 12, table = LIGHTER, bottom = s.h } = {}) {
  const k = count / (Math.PI * 2), r2 = radius * radius;
  for (let y = Math.max(0, Math.floor(cy - radius)); y < Math.min(bottom, cy + radius); y++) {
    for (let x = Math.max(0, Math.floor(cx - radius)); x < Math.min(s.w, cx + radius); x++) {
      const dx = x - cx, dy = y - cy, d = dx * dx + dy * dy;
      if (d > r2 || d < inner * inner) continue;
      if (d > r2 * 0.72 && (x + y) & 1) continue;
      const turn = (Math.atan2(dy, dx) + angle) * k;
      if (turn - Math.floor(turn) < 0.5) s.px[y * s.w + x] = table[s.px[y * s.w + x]];
    }
  }
}

const words = new Map();
/** Litery napisu z rozstawieniem, gotowe do osobnego ruszania. */
function word(text, scale) {
  const key = `${scale}|${text}`;
  if (!words.has(key)) {
    const list = [];
    let x = 0;
    for (const ch of text) {
      if (ch === ' ') { x += 5 * scale; continue; }
      const art = gilded(ch, { scale, depth: scale + 1, margin: 3 });
      list.push({ art, x });
      x += art.w - 4 + scale;
    }
    words.set(key, { list, w: x + 4 - scale, h: 10 * scale + scale + 5 });
  }
  return words.get(key);
}

/** Największa skala, przy której wszystkie wiersze mieszczą się w szerokości. */
function bannerScale(lines, width, top = 3) {
  return [6, 3, 2].find((scale) => scale <= top && lines.every((line) => word(line, scale).w <= width)) || 1;
}

/**
 * Złoty napis na środku ekranu: litery wskakują po kolei, falują, a po chwili spadają.
 * age i hold w sekundach, map zmienia kolor. Zwraca fałsz, gdy już po wszystkim.
 */
export function drawBanner(s, lines, cx, cy, age, { width = s.w - 6, top = 3, map = null, hold = Infinity } = {}) {
  const scale = bannerScale(lines, width, top), rows = lines.map((line) => word(line, scale)), gap = scale > 1 ? -scale : 1;
  let y = Math.round(cy - (rows.reduce((sum, row) => sum + row.h + gap, 0) - gap) / 2), n = 0, alive = false;
  for (const { list, w, h } of rows) {
    for (const { art, x } of list) {
      const t = age - n * 0.045, out = age - hold - n * 0.025;
      n++;
      if (t < 0) { alive = true; continue; }
      const jump = t < 0.42 ? Math.round((1 - t / 0.42) ** 2 * 46 * Math.cos(t * 13)) : Math.round(Math.sin(age * 5 - n * 0.6) * 1.4);
      const drop = out > 0 ? Math.round(-90 * out + 700 * out * out) : 0;
      if (y + drop > s.h) continue;
      alive = true;
      s.blit(art, Math.round(cx - w / 2) + x, y - 3 * scale + jump + drop, { map });
    }
    y += h + gap;
  }
  return alive;
}
