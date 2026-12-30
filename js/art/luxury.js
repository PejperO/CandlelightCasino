/*
 * Górna półka: rzeczy, na które zbiera się tygodniami. Rewersy są obrazami i ruszają się, sukna mają wzór wetkany w materiał,
 * a futro i strój świecą własnymi gwiazdami.
 */
import { C } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';

/** Kolor z listy dla t od 0 do 1, z rastrem na przejściach. */
const ramp = (colors, t, x, y) => { const at = Math.max(0, Math.min(colors.length - 1, t * (colors.length - 1))), i = Math.floor(at); return colors[dither(x, y, at - i) ? i + 1 : i]; };
/** Stała losowość punktu, od 0 do 1. */
const speck = (x, y, seed = 0) => { let h = Math.imul(x + 101 + seed * 977, 374761393) ^ Math.imul(y + 57, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Obraz na rewersie leży w tym prostokącie. */
const X0 = 5, X1 = 38, Y0 = 5, Y1 = 56, inside = (x, y) => x >= X0 && x <= X1 && y >= Y0 && y <= Y1;
const put = (s, x, y, c) => { if (inside(x, y)) s.set(x, y, c); };
/** Znak ">_" bez ramki, wykuty w czymś: ink to kolor, cursor to mrugająca kreska. */
const prompt = (s, x, y, ink, cursor) => { for (const [dx, dy] of [[0, 0], [1, 1], [2, 2], [3, 3], [2, 4], [1, 5], [0, 6], [0, 1], [1, 2], [2, 3], [1, 4], [0, 5]]) s.set(x + dx, y + dy, ink); if (cursor) s.rect(x + 5, y + 5, 5, 2, ink); };
/** Świerk z podstawą w (x, y). */
const spruce = (s, x, y, h, color) => { for (let i = 0; i < h; i++) { const half = Math.round(((i % 4) + i * 0.55) * 0.42); for (let dx = -half; dx <= half; dx++) put(s, x + dx, y - h + i, color); } };

/* ---------- rewersy ---------- */

/** Ile klatek ma obraz i ile ich leci na sekundę. */
const FILM = { frames: 12, rate: 5 };

/** Pawie pióra: łuski z okiem, rząd zachodzi na rząd. */
function peacock(s) {
  for (let row = 8; row > -2; row--) for (let col = -1; col < 5; col++) {
    const cx = X0 + 4 + col * 9 + (row & 1 ? 4.5 : 0), cy = Y0 + 1 + row * 7;
    for (let y = -7; y < 8; y++) for (let x = -5; x < 6; x++) {
      const px = Math.round(cx + x), py = Math.round(cy + y), d = Math.hypot(x / 5, y / 7.4);
      if (d > 1 || !inside(px, py)) continue;
      const eye = Math.hypot(x / 2.9, (y - 2.2) / 3.4), core = Math.hypot(x / 1.5, (y - 2.7) / 1.8);
      s.set(px, py, core < 1 ? 'b0' : eye < 0.62 ? 'b3' : eye < 0.86 ? 'e4' : eye < 1.12 ? 'g3' : d > 0.86 ? 'e0' : Math.abs(x) < 0.6 ? 'g2' : (x + y * 2 + 60) % 3 === 0 ? 'e3' : 'e2');
    }
  }
}

/** Witraż: rozeta z ośmiu płatków, a światło przechodzi po szkle z góry na dół. */
function stained(s, frame) {
  const cx = 21.5, cy = 30.5, gleam = -14 + (frame / FILM.frames) * 90;
  const glass = { r: ['r2', 'r3', 'r4', 'r5'], b: ['b1', 'b2', 'b3', 'b4'], g: ['g2', 'g3', 'g4', 'g5'], e: ['e2', 'e3', 'e4', 'e5'], n: ['n2', 'n3', 'n4', 'n5'] };
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), turn = ((Math.atan2(dy, dx) / (Math.PI * 2)) * 8 + 8.5) % 8, slot = Math.floor(turn), off = turn - slot;
    let pane, edge;
    if (d < 16.5) { pane = d < 13 ? 'rb'[slot % 2] : 'ge'[slot % 2]; edge = Math.min(off, 1 - off) * d * 0.78 < 0.55 || Math.abs(d - 13) < 0.55 || Math.abs(d - 16.5) < 0.8; } else {
      const far = Math.abs(dx), wing = far > 6, top = (wing ? Math.abs(far - 11.5) : far) * 0.9, w = dy < 0 ? y - Y0 : Y1 - y;
      pane = w < 4 + top ? 'g' : wing ? 'b' : 'r'; edge = Math.abs(far - 6) < 0.6 || Math.abs(w - 4 - top) < 0.6;
    }
    if (edge) { s.set(x, y, 'n0'); continue; }
    const shine = 1 - Math.min(1, Math.abs(x * 0.5 + y - gleam) / 9), base = 0.3 + speck(x >> 1, y >> 1, 3) * 0.28 + (d < 16.5 ? (1 - Math.abs(d - 9) / 14) * 0.2 : 0);
    s.set(x, y, ramp(glass[pane], Math.min(1, base + shine * 0.55), x, y));
  }
}

/** Pełnia nad jeziorem. Księżyc nosi znak domu, a jego odbicie drży na wodzie. */
function lake(s, frame) {
  const shore = 37, mx = 21.5, my = 18.5, beat = (frame / FILM.frames) * Math.PI * 2;
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    if (y < shore) {
      const d = Math.hypot(x - mx, y - my);
      let c = ramp(['b0', 'b0', 'b1', 'b2'], (y - Y0) / (shore - Y0), x, y);
      if (d < 17 && dither(x, y, (17 - d) / 9)) c = d < 13 ? 'b2' : 'b1';
      else if (speck(x, y, 1) > 0.965) c = speck(x, y, 1) > 0.985 ? ((frame + x) % 6 < 4 ? 'i4' : 'b4') : 'b3';
      s.set(x, y, c);
    } else {
      const deep = (y - shore) / (Y1 - shore), wave = Math.sin(y * 2.1 + beat) * (1 + deep * 1.6), wide = 6.4 - deep * 2.4 + Math.sin(y * 1.7 - beat) * 1.6, d = Math.abs(x - mx - wave);
      s.set(x, y, d < wide * 0.5 && (y + frame) % 3 !== 1 ? 'i4' : d < wide && dither(x, y, 0.72) ? 'g4' : (y * 3 + x + Math.floor(frame / 2)) % 17 < 3 && y % 2 ? 'b2' : dither(x, y, 0.5 - deep * 0.7) ? 'b1' : 'b0');
    }
  }
  // góry na drugim brzegu, ze śniegiem na szczytach
  for (const [px, top, slope] of [[9, 27, 0.8], [35, 25, 0.75], [27, 31, 0.6], [16, 32, 0.6]]) for (let x = X0; x <= X1; x++) for (let y = Math.round(top + Math.abs(x - px) * slope + (speck(x, px) - 0.5)); y < shore; y++) put(s, x, y, y < top + 3 + (x & 1) ? 'b4' : x < px ? 'n3' : 'n2');
  s.rect(X0, shore, X1 - X0 + 1, 1, 'n1');
  s.ellipse(mx, my, 11, 11, 'g4').ellipse(mx - 0.5, my - 0.5, 10.2, 10.2, 'g5').ellipse(mx - 1.5, my - 1.5, 8.4, 8.4, 'i4');
  for (const [x, y, r] of [[28, 13, 1.7], [15, 26, 1.3], [27, 25, 2], [13, 14, 1]]) s.ellipse(x, y, r, r, 'g4');
  // sitowie i świerki na naszym brzegu
  for (const [x, y, h] of [[6, 57, 23], [11, 57, 13], [37, 57, 19], [33, 57, 9]]) spruce(s, x, y, h, 'n0');
}

/** Zorza nad śniegiem. Znak domu to gwiazdozbiór. */
function aurora(s, frame, cursor) {
  const beat = (frame / FILM.frames) * Math.PI * 2, ground = (x) => Math.round(50.5 + Math.sin(x * 0.17 + 0.6) * 1.7);
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    s.set(x, y, speck(x, y, 5) > 0.975 ? (speck(x, y, 5) > 0.99 && (frame + y) % 7 < 5 ? 'i4' : 'b3') : ramp(['n0', 'b0', 'b0', 'b1', 'b2'], (y - Y0) / 46, x, y));
  }
  // zasłony ze światła: jasny rąbek, zieleń, a wyżej fiolet, który gaśnie; promienie mają różną wysokość
  for (const [low, high, amp, tempo, at] of [[30, 15, 2, 0.21, 2.4], [42, 25, 3.2, 0.17, 0]]) for (let x = X0; x <= X1; x++) {
    const hem = Math.round(low + Math.sin(x * tempo + at + beat) * amp + Math.sin(x * 0.39 - beat + at) * 1.1), ray = 0.74 + 0.26 * Math.sin(x * 0.9 + at + Math.sin(beat + x * 0.16) * 1.5), tall = high * ray;
    for (let i = 0; i < tall; i++) {
      const up = i / high, y = hem - i;
      if (up > ray - 0.12 && !dither(x, y, (ray - up) * 6)) continue;
      put(s, x, y, i === 0 ? 'e4' : up < 0.13 ? 'e5' : ramp(['e4', 'e4', 'e3', 'e3', 'n4', 'n3', 'n3'], (up - 0.13) / 0.87, x, y));
    }
  }
  for (let x = X0; x <= X1; x++) for (let y = ground(x); y <= Y1; y++) s.set(x, y, y === ground(x) ? 'i4' : ramp(['i3', 'b4', 'b4', 'b3'], (y - ground(x)) / 6, x, y));
  // świerki z czapami śniegu i ich cienie
  for (const [x, h] of [[34, 9], [29, 7], [13, 9], [7, 17], [37, 20]]) {
    const foot = ground(Math.min(X1, x)) + 2;
    spruce(s, x, foot, h, 'n0');
    for (let i = 1; i < h - 1; i += 4) { put(s, x, foot - h + i, 'b4'); put(s, x - 1, foot - h + i + 1, 'b4'); }
  }
  // gwiazdozbiór: ">" z pięciu gwiazd, a kursor to jeszcze dwie
  const stars = [[15, 8], [18, 11], [21, 14], [18, 17], [15, 20]], line = (a, b) => s.line(...a, ...b, 'b3');
  stars.slice(1).forEach((star, i) => line(stars[i], star));
  if (cursor) { line([24, 20], [30, 20]); stars.push([24, 20], [30, 20]); }
  stars.forEach(([x, y], i) => { const big = (frame + i * 5) % 12 < 3; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(s, x + dx, y + dy, big ? 'g5' : 'g3'); s.set(x, y, 'i4'); });
}

/** Rewersy z górnej półki. film: rusza się. seal: gdzie i jak siedzi znak domu, gdy nie na zwykłej płytce. */
export const FINE_BACKS = {
  peacock: { extra: peacock, plate: ['e1', 'e0'] },
  stained: { extra: stained, plate: ['n1', 'n0'], film: FILM, seal: (s, frame, cursor) => { s.ellipse(21.5, 30.5, 9.2, 9.2, 'n0').ellipse(21.5, 30.5, 8.2, 8.2, 'g2').ellipse(21.5, 30.5, 7.4, 7.4, 'n1'); prompt(s, 17, 27, 'g4', cursor); } },
  lake: { extra: lake, plate: ['b1', 'n0'], film: FILM, seal: (s, frame, cursor) => prompt(s, 17, 15, 'g2', cursor) },
  aurora: { extra: aurora, plate: ['b1', 'n0'], film: FILM, seal: () => {} },
};

/* ---------- sukna ---------- */

const FLOWER = Surface.from(`
...........#...........
..........###..........
.........#####.........
.........##.##.........
....##...##.##...##....
...####..#####..####...
..##..##..###..##..##..
..##...##.###.##...##..
...##..#########..##...
....#..###.#.###..#....
.....####.###.####.....
...######.###.######...
..##...###.#.###...##..
.##..#..#######..#..##.
.##.###..#####..###.##.
..####....###....####..
...##.....###.....##...
.....##...###...##.....
....####.#####.####....
....#..###.#.###..#....
.....#...#####...#.....
..........###..........
...........#...........`, { '#': 'n0' });
/** Kwiat adamaszku w szachownicę. */
const flower = (x, y, dx = 34, dy = 32) => { const row = Math.floor(y / dy), u = (((x + (row & 1 ? dx / 2 : 0)) % dx) + dx) % dx, v = ((y % dy) + dy) % dy; return FLOWER.get(u - 5, v - 4) > 0; };
const GOLD = ['g0', 'g0', 'g1', 'g2', 'g3', 'g4'], WINE = ['r0', 'r1', 'r2', 'r3', 'r4', 'r5'];

/**
 * Wzór wetkany w sukno: (x, y, stopień światła od 0 do 5, odcień migotania) -> kolor albo nic, gdy zostaje samo tło.
 * Światło jest już policzone, więc nitka ciemnieje razem z suknem.
 */
export const WEAVES = {
  damask: (x, y, level) => (flower(x, y) ? WINE[level] : null),
  brocade(x, y, level) {
    const u = (((x + y) % 24) + 24) % 24, v = (((x - y) % 24) + 24) % 24, a = Math.min(u, 24 - u), b = Math.min(v, 24 - v);
    if (a === 0 || b === 0) return a + b < 3 ? GOLD[level] : (x & 1) ? GOLD[Math.max(0, level - 1)] : null;
    const mx = Math.abs(12 - u) + Math.abs(12 - v);
    return mx === 6 || mx < 2 || (mx === 4 && u !== 12 && v !== 12) ? GOLD[Math.max(0, level - (mx === 6 ? 0 : 1))] : null;
  },
  cosmos(x, y, level, beat) {
    const star = speck(x, y, 9), across = y - 132 + x * 0.24 + Math.sin(x * 0.045) * 13, band = Math.max(0, 1 - Math.abs(across) / 40) * (0.7 + 0.3 * Math.sin(x * 0.09 + y * 0.13));
    if (star > 0.9965 - band * 0.012) return star > 0.999 ? ['i2', 'i3', 'i4', 'i4'][Math.min(3, Math.max(0, level - 1 + ((x + beat) % 3 ? 1 : 0)))] : ['b2', 'b3', 'b4', 'i4'][Math.min(3, Math.max(0, level - 1))];
    if (level > 0 && dither(x, y, band * 0.95 - 0.1)) return dither(x + 1, y + 2, band * 1.5 - 0.85) ? ['n2', 'n3', 'n4', 'n5', 'n5'][level - 1] : ['n1', 'n2', 'n3', 'n4', 'n4'][level - 1];
    return null;
  },
};

/** Maluje sukno: map to zwykła podmiana rampy, a wzór idzie na wierzch. beat: który to odcień migotania, from: od którego rzędu wzoru zacząć. */
export function weave(room, cloth, map, beat = 0, from = 0) {
  const s = room.recolored(map), paint = WEAVES[cloth];
  if (!paint) return s;
  for (let i = 0; i < s.px.length; i++) { const level = room.px[i] - C.e0; if (level >= 0 && level < 6) { const c = paint(i % s.w, Math.floor(i / s.w) + from, level, beat); if (c) s.px[i] = C[c]; } }
  return s;
}

/* ---------- kotka i Bolec ---------- */

const HALO = Surface.from(['..YYYYY..', 'WY.....YW', '..YYYYY..'], { Y: 'g4', W: 'g5' });
const STAR = Surface.from(['...k...', '..kYk..', 'kkYWYkk', 'kYWWWYk', '.kYWYk.', '.kYkYk.', '..k.k..'], { k: 'n0', Y: 'g4', W: 'g5' });
/** Futra: (część ciała, x, y) -> kolor. '_' to dziura, przez którą widać salę. */
export const FINE_FUR = {
  ghost: (part, x, y) => (y > 8 && !dither(x, y, 1.15 - (y - 8) * 0.13) ? '_' : { a: 'b3', b: 'b4', c: 'i3', C: 'i4' }[part]),
  galaxy: (part, x, y) => (speck(x, y, 2) > 0.94 ? 'i4' : speck(x, y, 4) > 0.94 ? 'b4' : part === 'C' ? 'n5' : part === 'c' ? 'r5' : part === 'a' ? 'b1' : dither(x, y, 0.5 + Math.sin(x * 0.5 + y) * 0.4) ? 'n3' : 'b2'),
};
export const FINE_HATS = { ghost: [HALO, 5, -5], galaxy: [STAR, 6, -5] };

/** Gwiazdy na stroju: świecą tam, gdzie akurat jest materiał, więc czapka rusza się, a niebo stoi. */
export function spangle(s) {
  const cloth = new Set(['b1', 'b2', 'b3', 'n2', 'n3', 'n4'].map((name) => C[name]));
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    if (!cloth.has(s.get(x, y))) continue;
    const star = speck(x, y, 7);
    if (star > 0.982) s.set(x, y, 'i4'); else if (star > 0.95) s.set(x, y, 'b4');
    if (star > 0.9945) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (cloth.has(s.get(x + dx, y + dy))) s.set(x + dx, y + dy, 'g4');
  }
  return s;
}
