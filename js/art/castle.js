/*
 * Zamek od środka: kamienne ściany, chorągwie, pochodnie i komnata za stołem. Kamień jest śliwkowy jak cała noc w tej grze,
 * a ciepła dodaje mu dopiero światło.
 */
import { DARKER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { random } from './room.js';
import { emblem } from './suits.js';

/**
 * Ściana z ciosów, każdy trochę inny. tone: stopień rampy większości kamieni, block: typowy rozmiar,
 * keep: funkcja (x, y), która mówi, gdzie w ogóle jest ściana.
 */
export function stones(s, x0, y0, w, h, { seed = 4, block = [23, 12], tone = 2, moss = 0, keep = null } = {}) {
  const rnd = random(seed), [bw, bh] = block, ink = (n) => `n${Math.max(0, Math.min(5, n))}`;
  const art = new Surface(w, h, 'n0');
  for (let row = 0; row * bh < h; row++) {
    for (let x = -Math.floor(rnd() * bw) - (row & 1 ? bw >> 1 : 0); x < w;) {
      const wide = bw - 5 + Math.floor(rnd() * 11), y = row * bh, at = rnd() < 0.3 ? tone - 1 : tone, green = rnd() < moss;
      art.rect(x, y, wide - 1, bh - 1, ink(at)).rect(x, y, wide - 1, 1, ink(at + 1)).rect(x, y + 1, 1, bh - 3, ink(at + 1)).rect(x + 1, y + bh - 2, wide - 2, 1, ink(at - 1));
      // wyszczerbienia, a tu i ówdzie mech
      for (let i = 0; i < 3; i++) art.set(x + 2 + rnd() * (wide - 5), y + 2 + rnd() * (bh - 5), ink(at - 1));
      if (green) for (let i = 0; i < 7; i++) art.set(x + rnd() * wide * 0.7, y + bh - 2 - rnd() * 3, rnd() < 0.5 ? 'e3' : 'e2');
      x += wide;
    }
  }
  if (keep) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!keep(x0 + x, y0 + y)) art.set(x, y, 0);
  return s.blit(art, x0, y0);
}

/* ---------- chorągwie ---------- */

/** Małe koło ruletki na chorągiew. */
const wheelMark = (size, { ink, light, dark }) => {
  const s = new Surface(size, size), mid = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - mid, y - mid) / mid, turn = ((Math.atan2(y - mid, x - mid) / Math.PI) * 4 + 8.5) % 1;
      if (d > 1.06) continue;
      const rim = d > 0.72, spoke = d < 0.72 && Math.abs(turn - 0.5) < 0.17 / Math.max(0.25, d);
      if (rim || spoke || d < 0.24) s.set(x, y, x + y < mid * 1.3 ? light : x + y > mid * 2.8 ? dark : ink);
    }
  }
  return s;
};
/** Podkowa ramionami do góry. */
const shoeMark = (size, { ink, light, dark }) => {
  const s = new Surface(size, size), mid = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - mid, low = y - size * 0.52, d = Math.hypot(dx, low > 0 ? low : low * 0.35) / mid;
      if (d < 1.04 && d > 0.5 && !(y < 2 && Math.abs(dx) < mid * 0.62)) s.set(x, y, x + y < mid * 1.5 ? light : x + y > mid * 2.7 ? dark : ink);
    }
  }
  return s;
};
/** Czterolistna koniczyna. */
const cloverMark = (size, { ink, light, dark }) => {
  const s = new Surface(size, size), mid = (size - 1) / 2, r = size * 0.235, leaf = size * 0.225;
  for (const [i, [sx, sy]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) s.ellipse(mid + sx * leaf, mid - size * 0.06 + sy * leaf, r, r, [light, ink, ink, dark][i]);
  return s.line(mid, mid, mid + size * 0.1, size - 1, dark);
};
/** Dwie kostki, jedna za drugą. */
const diceMark = (size, { ink, light, dark }) => {
  const s = new Surface(size, size), side = Math.round(size * 0.62), far = size - side;
  const cube = (x, y, pips) => { s.panel(x, y, side, side, dark, 1).panel(x, y, side - 1, side - 1, light, 1).panel(x + 1, y + 1, side - 2, side - 2, ink, 0); for (const [px, py] of pips) s.rect(x + Math.round((side - 2) * px), y + Math.round((side - 2) * py), size > 20 ? 3 : size > 11 ? 2 : 1, size > 20 ? 3 : size > 11 ? 2 : 1, dark); };
  cube(far, 0, [[0.8, 0.2]]);
  s.rect(0, far - 1, side + 1, 1, 0).rect(side, far - 1, 1, size - far, 0);
  cube(0, far, [[0.2, 0.2], [0.5, 0.5], [0.8, 0.8]]);
  return s;
};
/** Kryształowa kula na podstawce. */
const orbMark = (size, { ink, light, dark }) => {
  const s = new Surface(size, size), mid = (size - 1) / 2, r = size * 0.4;
  s.ellipse(mid, r, r, r, ink).ellipse(mid - r * 0.3, r * 0.65, r * 0.35, r * 0.28, light);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const d = Math.hypot(x - mid, y - r); if (d <= r && d > r - 1.4 && x + y > mid + r) s.set(x, y, dark); }
  return s.rect(Math.round(size * 0.2), size - Math.round(size * 0.14) - 1, Math.round(size * 0.6), Math.max(1, Math.round(size * 0.14)), ink).rect(Math.round(size * 0.12), size - 1, size - 2 * Math.round(size * 0.12), 1, dark);
};
const MARKS = { orb: orbMark, dice: diceMark, wheel: (...args) => wheelMark(...args), shoe: shoeMark, clover: cloverMark };
const GOLD = { ink: 'g3', light: 'g5', dark: 'g2' };
/** Złoty znak gry: kolor karciany, koło, podkowa albo koniczyna. */
export const crestMark = (crest, size = 13, ink = GOLD) => (MARKS[crest]?.(size, ink) ?? emblem(crest, size, ink));

/** Kolor chorągwi każdego stołu. Po nich poznaje się stoły także z daleka, w sali. */
export const COLORS = { spade: 'r', wheel: 'g', diamond: 'b', club: 'n', shoe: 'w', clover: 'e', dice: 'r', orb: 'b' };

/** Chorągiew z drążkiem i ząbkami u dołu. */
export function banner(crest, w = 25, h = 44, { mark = Math.min(w - 10, 15) } = {}) {
  const ramp = COLORS[crest], gold = ramp === 'g', s = new Surface(w + 4, h + 3), [dark, base, light] = gold ? ['w1', 'w2', 'w3'] : ramp === 'n' ? ['n1', 'n2', 'n3'] : [`${ramp}1`, `${ramp}2`, `${ramp}3`];
  const cloth = new Surface(w, h);
  for (let x = 0; x < w; x++) {
    const wave = Math.sin((x / w) * Math.PI * 3.2 + 0.7), end = h - 8 + Math.round(Math.abs(((x / (w - 1)) * 2) % 2 - 1) * -7 + 7);
    for (let y = 0; y < end; y++) cloth.set(x, y, x === 0 || x === w - 1 ? dark : wave > 0.55 ? light : wave < -0.6 ? dark : base);
    cloth.set(x, end - 1, 'g2').set(x, end - 2, 'g3');
  }
  cloth.rect(2, 3, w - 4, 1, 'g2');
  s.blit(cloth.outlined('n0'), 1, 1).rect(0, 0, w + 4, 4, 'n0').rect(1, 1, w + 2, 2, 'g2').rect(1, 1, w + 2, 1, 'g4').rect(0, 1, 1, 2, 'g3').rect(w + 3, 1, 1, 2, 'g1');
  const art = crestMark(crest, mark);
  return s.shadow(art, Math.round((w + 4 - mark) / 2) + 1, 10, { table: DARKER }).blit(art, Math.round((w + 4 - mark) / 2), 9);
}

/* ---------- pochodnie ---------- */

const T = { k: 'n0', K: 'n1', w: 'w1', W: 'w3', x: 'w4', g: 'g1', G: 'g2', Y: 'g3', O: 'g4', i: 'n3', I: 'n4' };
/** Uchwyt pochodni na ścianie, 11x22. Płomień rysuje się osobno nad środkiem górnej krawędzi. */
export const TORCH = Surface.from(`
.kkkkkkkkk.
kgGYYOYYGgk
kKKKKKKKKKk
.kGYYOYYGk.
..kgGGGgk..
..kkkkkkk..
...kWxwk...
...kWxwk...
.kkkWxwkkk.
kiIIiiiIIik
.kkkWxwkkk.
...kWxwk...
...kWxwk...
...kWxwk...
....kWk....
....kWk....
.....k.....`, T);

const FIRE = [`
......q......
.....qq......
.....qRq.q...
..q.qRRq.....
....qRRRq....
...qRRYRq.q..
..qRRYYRRq...
..qRYYYYRq...
.qRRYWYYRRq..
.qRYYWWYYRq..
.qRYWOOWYRq..
.qRYWOOWYRq..
..qYWOOWYq...
...qYWWYq....`, `
.......q.....
...q..qq.....
......qRq....
.....qRRq....
....qRRRq....
..q.qRYRRq...
...qRYYYRq...
..qRRYYYRq...
..qRYYWYYRq..
.qRYYWWYYRq..
.qRYWOOWYRq..
.qRYWOOWYRq..
..qYWOOWYq...
...qYWWYq....`, `
.....q.......
.....q...q...
....qRq......
....qRRq.....
...qRRRq.....
..qRRYRRq....
..qRYYYRq.q..
.qRRYYYRRq...
.qRYYWYYRq...
.qRYYWWYYRq..
.qRYWOOWYRq..
.qRYWOOWYRq..
..qYWOOWYq...
...qYWWYq....`].map((rows) => Surface.from(rows, { q: 'r3', R: 'r4', Y: 'g3', W: 'g4', O: 'g5' }));

/** Duży płomień: pochodnia, kominek, kosz z ogniem. (x, y): środek dołu ognia, scale: 1 albo 2. */
export function drawFire(s, x, y, t, seed = 0, { map = null } = {}) {
  const art = FIRE[[0, 1, 2, 1, 2, 0][Math.floor(t * 9 + seed * 2.3) % 6]];
  s.blit(art, x - 6, y - art.h + 1, { map, flipX: Math.floor(t * 3 + seed) % 2 === 1 });
}

/** Ściana za stołem: kamień, dwie chorągwie z kolorem gry i belka pod sufitem. */
export function chamber(s, w, h, crest, { cx, dealerTop }) {
  stones(s, 0, 0, w, h, { seed: 14, tone: 3, block: [25, 13] });
  // wnęka za krupierem, żeby jego kontur miał na czym się odcinać
  const half = 33, top = Math.max(0, dealerTop - 8);
  for (let y = top; y < h; y++) {
    for (let x = cx - half; x <= cx + half; x++) {
      const dx = Math.abs(x - cx) / half, dy = Math.max(0, 1 - (y - top) / 22), d = dx * dx + dy * dy;
      if (d <= 1) s.set(x, y, d > 0.86 ? 'n4' : d > 0.76 ? 'n0' : (y - top) % 13 === 12 || (x + ((y - top) / 13 | 0) * 9) % 21 === 0 ? 'n0' : 'n1');
    }
  }
  const flag = banner(crest, 25, 52);
  for (const side of [-1, 1]) {
    const x = Math.round(cx + side * w * 0.33 - flag.w / 2);
    s.shadow(flag, x + 2, -9).blit(flag, x, -12);
  }
  return s;
}
