/* Kolory karciane: małe do rogów kart, duże na środek. */
import { Surface } from '../gfx/surface.js';

/** ink: kolor rangi i znaku; light i dark: światło i cień na dużym znaku. */
export const INK = {
  spade: { ink: 'n2', light: 'n4', dark: 'n0' },
  heart: { ink: 'r3', light: 'r5', dark: 'r2' },
  diamond: { ink: 'r3', light: 'r5', dark: 'r2' },
  club: { ink: 'n2', light: 'n4', dark: 'n0' },
};

const PIPS = {
  spade: `
...#...
..###..
.#####.
#######
#######
...#...
..###..`,
  heart: `
.##.##.
#######
#######
#######
.#####.
..###..
...#...`,
  diamond: `
...#...
..###..
.#####.
#######
.#####.
..###..
...#...`,
  club: `
..###..
..###..
##.#.##
#######
##.#.##
...#...
..###..`,
};

/** Kształty dużych znaków w kwadracie [-1, 1]. */
const disc = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
const heart = (x, y) => disc(x, y, -0.47, -0.42, 0.53) || disc(x, y, 0.47, -0.42, 0.53)
  || (y > -0.42 && Math.abs(x) <= 1.0 * (1 - ((y + 0.42) / 1.42) ** 1.35) + 0.02);
const stem = (x, y) => y > 0.25 && y <= 1 && Math.abs(x) <= 0.09 + 0.34 * Math.max(0, (y - 0.55) / 0.45) ** 1.6;
const SHAPES = {
  heart,
  spade: (x, y) => heart(x, -(y * 1.22 + 0.12)) || stem(x, y),
  diamond: (x, y) => Math.abs(x) * 1.14 + Math.abs(y) - 0.2 * Math.abs(x) * Math.abs(y) <= 1,
  club: (x, y) => disc(x, y, 0, -0.52, 0.45) || disc(x, y, -0.52, 0.18, 0.45) || disc(x, y, 0.52, 0.18, 0.45)
    || (Math.abs(x) < 0.3 && Math.abs(y + 0.05) < 0.35) || stem(x, y),
};

export const pip = (suit, color = INK[suit].ink) => Surface.from(PIPS[suit], { '#': color });

/** Duży znak z refleksem u góry po lewej i cieniem u dołu po prawej. size nieparzysty. */
export function emblem(suit, size, { ink, light, dark } = INK[suit]) {
  const s = new Surface(size, size), half = size / 2;
  const inside = (x, y) => x >= 0 && y >= 0 && x < size && y < size
    && SHAPES[suit]((x + 0.5 - half) / half, (y + 0.5 - half) / half);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x + 1, y) || !inside(x, y + 1) || !inside(x + 1, y + 1);
      const rim = inside(x - 1, y) && inside(x, y - 1) && (!inside(x - 2, y - 1) || !inside(x - 1, y - 2)) && x < half && y < half;
      s.set(x, y, edge ? dark : rim ? light : ink);
    }
  }
  return s;
}
