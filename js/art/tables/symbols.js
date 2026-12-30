/* Znaki na bębnach jednorękiego bandyty: osiem obrazków w ramach 22x20 i ich mniejsze wersje na ściągę i paragon. */
import { Surface } from '../../gfx/surface.js';

const L = {
  k: 'n0', K: 'n1', n: 'n2', m: 'n3', M: 'n4', o: 'n5', r: 'r2', R: 'r3', q: 'r4', p: 'r5', g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5',
  i: 'i0', d: 'i1', l: 'i2', I: 'i3', L: 'i4', e: 'e3', E: 'e4', F: 'e5', b: 'b1', B: 'b2', C: 'b3', D: 'b4', w: 'w2', x: 'w3', X: 'w4', z: 'w5', s: 's1', S: 's2', T: 's3',
};
const sprite = (rows) => Surface.from(rows, L);
export const SYMBOL_W = 22, SYMBOL_H = 20;

const ART = {
  bolec: sprite(`
.......kkk............
.....kkqRRkk....kkk...
....kqRRRRRRk.kkDCCkk.
...kqRRRRRRRRkDDCCCCCk
..kqRRRkkRRRRRDCCCkCCk
..kRRk..kRRRRRCCCk.kBk
.kRRk...kRRRRRCCBk.kBk
kkRk....kYWYWYWYWk.kkk
kOWk...kYWOWYWYWYGkOWk
kWGk..kkGYYGYYGYYkkWGk
.kk...kzWWWzWWzzWWk.kk
......kWWSSTTTTSSWk...
......kWSTTTTTTTTWk...
......kzTkTTTTkTTzk...
......kWTkTTTTkTTWk...
......kSqTTsTTTqSk....
.......kSTRLLRTSk.....
........kSTRRTSk......
......kkkkssskkkkk....
.....kqRRkYWYkCCCDk...`),
  crown: sprite(`
..........kk..........
.........kOWk.........
..kk.....kqRk.....kk..
.kOWk...kkRrkk...kOWk.
.kWGk...kOWYGk...kWGk.
..kkk..kkWYYGkk..kkk..
.kOWk..kOWYYYGk..kWGk.
.kWYWk.kWYYYYGk.kWYGk.
.kWYYWkOWYYYYYGkWYYGk.
.kWYYYWWYYYYYYYYYYYGk.
.kOYYYYYYYYYYYYYYYYGk.
.kWYYYYYYYYYYYYYYYGGk.
.kWYRqYYYYDCYYYYqRGGk.
.kWYrRYYYYCBYYYYRrGGk.
.kWYYYYYYYYYYYYYYGGGk.
.kGGGGGGGGGGGGGGGGGgk.
.kOWWWWWWWWWWWWWWYYGk.
.kWYYYYYYYYYYYYYYGGgk.
..kkkkkkkkkkkkkkkkkk..`),
  bell: sprite(`
.........kkkk.........
........kOWYGk........
........kWkkGk........
........kkkkkk........
.......kOWYYGGk.......
......kOWYYYYGGk......
.....kOWYYYYYYGGk.....
.....kWWYYYYYYGGk.....
....kOWYYYYYYYGGgk....
....kOWYYYYYYYYGGk....
....kWWYYYYYYYYGGk....
....kWYYYYYYYYYGGk....
...kOWYYYYYYYYYGGgk...
...kWWYYYYYYYYYYGGk...
..kGGGGGGGGGGGGGGggk..
.kOWWWWYYYYYYYYYYGGgk.
.kWYYYYYYYYYYYYYYGGgk.
..kkkkkkkWWGgkkkkkkk..
........kWYGgk........
.........kkkk.........`),
  goblet: sprite(`
....kkkkkkkkkkkkkk....
...kOWWWWWWWWWWYYGk...
...kWkrRRRRRRRRrkGk...
...kWkRqqRRRRRRRkGk...
...kWWkkkkkkkkkkGGk...
...kWYYYYYYYYYYYGGk...
...kWYYYqRYYYDCYGGk...
....kWYYRrYYYCBGGk....
....kWYYYYYYYYYGGk....
.....kWYYYYYYYGGk.....
......kWYYYYYGGk......
.......kkWYYGkk.......
.........kWGk.........
........kOWYGk........
.........kWGk.........
.........kWGk.........
........kWYYGk........
......kkWYYYYGkk......
.....kOWYYYYYYGGk.....
.....kkkkkkkkkkkk.....`),
  web: (() => {
    const s = new Surface(SYMBOL_W, SYMBOL_H), cx = 11, cy = 9, tips = [[1, 3], [9, 0], [20, 2], [21, 11], [15, 18], [5, 18], [0, 11]];
    for (const [x, y] of tips) s.line(cx, cy, x, y, 'i1');
    for (const k of [0.45, 0.85]) tips.forEach(([x, y], i) => {
      const [u, v] = tips[(i + 1) % tips.length], at = (px, py, f) => [cx + (px - cx) * f, cy + (py - cy) * f], mid = at((x + u) / 2, (y + v) / 2, k * 0.8);
      s.line(...at(x, y, k), ...mid, 'i1').line(...mid, ...at(u, v, k), 'i1');
    });
    // pająk na nitce
    return s.rect(16, 9, 1, 4, 'i1').rect(15, 13, 3, 3, 'n0').set(14, 12, 'n0').set(18, 12, 'n0').set(14, 14, 'n0').set(18, 14, 'n0').set(14, 16, 'n0').set(18, 16, 'n0').set(16, 14, 'r4');
  })(),
};

ART.swords = (() => {
  const one = new Surface(SYMBOL_W, SYMBOL_H);
  // ostrze od lewego dołu do prawego góry, jelec i głowica
  for (let i = 0; i < 13; i++) one.set(7 + i, 13 - i, 'i4').set(8 + i, 13 - i, 'i3').set(7 + i, 14 - i, 'n5');
  one.line(3, 11, 9, 17, 'g3').line(4, 11, 9, 16, 'g4').line(3, 12, 8, 17, 'g2').line(5, 15, 3, 17, 'r3').line(4, 15, 2, 17, 'r2').rect(1, 17, 2, 2, 'g4').set(2, 18, 'g2');
  const edge = one.outlined('n0').crop(1, 1, SYMBOL_W, SYMBOL_H);
  return new Surface(SYMBOL_W, SYMBOL_H).blit(edge, 0, 0).blit(edge, 0, 0, { flipX: true });
})();

ART.shield = (() => {
  const s = new Surface(SYMBOL_W, SYMBOL_H), shape = [[3, 1], [19, 1], [19, 9], [17, 14], [11, 19], [5, 14], [3, 9]];
  s.poly(shape, 'g3');
  const inner = new Surface(SYMBOL_W, SYMBOL_H).poly([[5, 3], [17, 3], [17, 9], [15, 13], [11, 16.5], [7, 13], [5, 9]], 'b2');
  for (let y = 0; y < SYMBOL_H; y++) for (let x = 0; x < SYMBOL_W; x++) if (inner.get(x, y)) s.set(x, y, (x < 11) === (y < 9) ? (x + y < 11 ? 'b4' : 'b3') : x + y > 24 ? 'r2' : 'r3');
  // złota belka na krzyż
  for (let y = 3; y < 17; y++) if (inner.get(11, y)) s.set(10, y, 'g5').set(11, y, 'g3');
  for (let x = 5; x < 17; x++) s.set(x, 8, 'g4').set(x, 9, 'g2');
  s.line(3, 1, 18, 1, 'g5').line(3, 1, 3, 9, 'g4').line(18, 2, 18, 9, 'g2').line(17, 14, 11, 18, 'g1');
  return s.outlined('n0').crop(1, 1, SYMBOL_W, SYMBOL_H);
})();

ART.shoe = (() => {
  const s = new Surface(SYMBOL_W, SYMBOL_H);
  // podkowa ramionami do góry, żeby szczęście się nie wylało
  for (let y = 0; y < SYMBOL_H; y++) for (let x = 0; x < SYMBOL_W; x++) {
    const dx = x + 0.5 - 11, dy = y + 0.5 - 10, d = Math.hypot(dx / 8.6, (dy < 0 ? dy * 0.55 : dy) / 8.6), inside = Math.hypot(dx / 4.4, (dy < 0 ? dy * 0.62 : dy) / 4.6);
    if (d < 1 && inside > 1 && !(y < 4 && Math.abs(dx) < 4.6)) s.set(x, y, inside < 1.18 ? 'n2' : dx + dy < -3 ? 'n5' : dx + dy < 6 ? 'n4' : 'n3');
  }
  for (const [x, y] of [[4, 5], [4, 9], [6, 13], [10, 16], [15, 13], [17, 9], [17, 5]]) s.set(x, y, 'n0').set(x, y - 1, 'g4');
  return s.outlined('n0').crop(1, 1, SYMBOL_W, SYMBOL_H);
})();

/** Zamiast Bolca tam, gdzie go nie ma. */
ART.skull = (() => {
  const s = new Surface(SYMBOL_W, SYMBOL_H).ellipse(11, 8, 9, 7.6, 'i2').ellipse(10.4, 7.4, 8.2, 6.8, 'i3').ellipse(8, 4.6, 4, 2.4, 'i4').rect(6, 13, 10, 5, 'i2').rect(6, 13, 9, 4, 'i3');
  s.ellipse(7, 9, 2.9, 2.7, 'n0').ellipse(14.6, 9, 2.9, 2.7, 'n0').rect(6, 9, 2, 2, 'g4').rect(14, 9, 2, 2, 'g4').poly([[11, 11], [12.6, 14], [9.4, 14]], 'n0');
  for (const x of [8, 11, 14]) s.rect(x, 15, 1, 3, 'n2');
  return s.outlined('n0').crop(1, 1, SYMBOL_W, SYMBOL_H);
})();

export const SYMBOLS = ART;
export const symbol = (name) => ART[name];

/** Pół rozmiaru, 11x10, na ściągę i paragon: z każdych czterech pikseli zostaje ten najczęstszy, a kontur ustępuje kolorom. */
const small = new Map();
export function mini(name) {
  if (small.has(name)) return small.get(name);
  const src = ART[name], s = new Surface(11, 10);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 11; x++) {
    const four = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => src.get(x * 2 + i, y * 2 + j)), solid = four.filter(Boolean), ink = solid.filter((c) => c !== 1);
    if (solid.length < 2) continue;
    const from = ink.length > 1 ? ink : solid;
    s.px[y * 11 + x] = from.sort((a, b) => from.filter((c) => c === b).length - from.filter((c) => c === a).length)[0];
  }
  small.set(name, s);
  return s;
}
