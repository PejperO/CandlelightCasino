/* Wzory ze sklepiku: sukna, rewersy kart, futra kotki i stroje Bolca. Nowa rzecz to wzór tutaj, cena w game/wardrobe.js oraz nazwa i kwestia w i18n. */
import { C, DARKER, remap } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { FINE_BACKS, FINE_FUR, FINE_HATS } from './luxury.js';

/** Kolejne stopnie jednej rampy dostają podane kolory: dye({ e: 'n0 n1 n2 n3 n4 n5' }). */
const dye = (ramps) => remap(Object.fromEntries(Object.entries(ramps).flatMap(([ramp, colors]) => colors.split(' ').map((name, i) => [ramp + i, name]))));

/** Sukno: podmiana szmaragdowej rampy. */
export const CLOTHS = {
  emerald: null,
  burgundy: dye({ e: 'r0 r0 r1 r2 r3 r4' }),
  leather: dye({ e: 'w0 w1 w2 w3 w4 w5' }),
  navy: dye({ e: 'n0 b0 b1 b2 b3 b4' }),
  plum: dye({ e: 'n0 n1 n2 n3 n4 n5' }),
  // z górnej półki; wzór wetkany w sukno jest w luxury.js
  damask: dye({ e: 'n0 r0 r0 r1 r2 r3' }),
  brocade: dye({ e: 'n0 n0 n0 n1 n2 n3' }),
  cosmos: dye({ e: 'n0 n0 b0 b0 b1 b2' }),
};

/** Sukna na wieżę. Pierwsze, królewski granat, leży tam od początku. */
export const LOFTS = {
  royal: dye({ e: 'n0 b0 b0 b1 b2 b3' }),
  lilies: dye({ e: 'n0 n1 n1 n2 n3 n4' }),
  marble: dye({ e: 'n0 n0 n0 n1 n1 n2' }),
  dawn: dye({ e: 'n0 n0 b0 b1 b2 b3' }),
};

/** Sukna, o których Bolec mówi, że ich nie zamawiał. Pierwsze jest koloru zakrzepłej krwi. */
export const VAULTS = {
  gloom: dye({ e: 'n0 n0 r0 r1 r2 r3' }),
  webs: dye({ e: 'n0 n0 n0 n1 n1 n2' }),
  embers: dye({ e: 'n0 n0 n0 n0 n1 n1' }),
  runes: dye({ e: 'n0 n0 n0 b0 b0 b1' }),
};

/** Wszystkie sukna naraz, bo na stół kładzie się je tak samo. */
export const DYES = { ...CLOTHS, ...LOFTS, ...VAULTS };
/** Kolor nadruku tam, gdzie zwykły zginąłby na wzorze. */
export const INKS = { royal: 'g2', lilies: 'i2', marble: 'n5', dawn: 'i2', gloom: 'r3', webs: 'n5', embers: 'r4', runes: 'b4' };
/** To, co narysowane na suknie: linie i pola. Na najciemniejszych suknach same by zginęły, więc biorą kolor nadruku. */
export const LINES = Object.fromEntries(Object.entries(INKS).map(([id, ink]) => [id, id === 'royal' || id === 'gloom' ? DYES[id] : DYES[id].map((to, from) => (from === C.e5 ? C[ink] : from === C.e4 ? DARKER[C[ink]] : to))]));

/* ---------- rewersy ---------- */

const PAW = ['..#.#..', '#.#.#.#', '#.....#', '..###..', '.#####.', '.##.##.'];
const MOON = ['..####.', '.###...', '###....', '###....', '###....', '.###..#', '..####.'];
/** Stempluje mały wzorek w podanych miejscach. */
const stamp = (s, rows, places, color) => { const art = Surface.from(rows, { '#': color }); for (const [x, y, flipX] of places) s.blit(art, x, y, { flipX, clip: [5, 5, 34, 52] }); };
/** Skośna krata: tło, linia, skrzyżowanie i kropka w środku oczka. */
const lattice = (base, line, knot, dot) => (x, y) => {
  const u = (x + y + 1) % 8, v = (x - y + 80) % 8;
  return u === 0 && v === 0 ? knot : u === 0 || v === 0 ? line : u === 4 && v === 4 ? dot : base;
};

/** Rewers: kolor każdego punktu, potem wzorki, a na końcu płytka pod znakiem domu [płytka, tło znaku]. */
export const BACKS = {
  velvet: { fill: lattice('r2', 'r1', 'g2', 'r3'), plate: ['r1', 'r0'] },
  navy: { fill: lattice('b2', 'b1', 'g2', 'b3'), plate: ['b1', 'b0'] },
  paws: {
    fill: (x, y) => ((x + y) % 2 && y % 4 === 1 ? 'e1' : 'e2'), plate: ['e1', 'e0'],
    extra: (s) => stamp(s, PAW, [[8, 9], [19, 6], [30, 10], [4, 44], [15, 48], [26, 45], [33, 52], [35, 30], [3, 26]], 'i2'),
  },
  harlequin: {
    fill(x, y) {
      const u = x - 22 + (y - 31) / 2 + 200, v = x - 22 - (y - 31) / 2 + 200;
      return u % 10 < 1 || v % 10 < 1 ? 'g2' : Math.floor(u / 10) % 2 ? 'r2' : 'b2';
    },
    plate: ['n1', 'n0'],
  },
  stars: {
    // u góry noc, a niżej coraz jaśniej, jak nad ranem
    fill: (x, y) => ((x * 7 + y * 13) % 53 === 0 ? 'b4' : (x * 11 + y * 5) % 67 === 3 ? 'i3' : dither(x, y, (y - 22) / 40) ? 'b1' : 'b0'), plate: ['b1', 'n0'],
    extra(s) {
      stamp(s, MOON, [[27, 8]], 'g4');
      for (const [x, y] of [[11, 12], [33, 47], [9, 48], [21, 52]]) s.set(x, y, 'g5').set(x - 1, y, 'g3').set(x + 1, y, 'g3').set(x, y - 1, 'g3').set(x, y + 1, 'g3');
    },
  },
  ...FINE_BACKS,
};

/* ---------- kotka ---------- */

const CROWN = Surface.from(['k.k.k', 'YkYkY', 'YYYYY', 'GrGrG'], { k: 'n0', Y: 'g4', G: 'g3', r: 'r4' }).outlined('n0');

/** Futro: kolor punktu, który w rysunku kotki jest rudy. part: a pręga, b futro, c ucho, C brzuszek i pyszczek. */
const fur = (paint) => (art) => {
  const s = art.copy(), parts = { [C.s0]: 'a', [C.s1]: 'b', [C.s2]: 'c', [C.s3]: 'C' };
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const part = parts[s.get(x, y)]; if (part) s.set(x, y, paint(part, x, y)); }
  return s;
};
const near = (x, y, spots) => spots.some(([cx, cy, r]) => Math.hypot(x - cx, (y - cy) * 1.3) <= r);

export const COATS = {
  ginger: (art) => art,
  black: fur((part) => ({ a: 'n2', b: 'n3', c: 'n5', C: 'i3' })[part]), // na samej czerni zginęłaby w mroku sali
  patches: fur((part, x, y) => {
    if (part === 'C') return 'i4';
    if (part === 'c') return 's2';
    if (near(x, y, [[6, 3, 5], [23, 5, 5], [30, 11, 4]])) return part === 'a' ? 's0' : 's1';
    if (near(x, y, [[15, 2, 4], [29, 5, 4], [19, 11, 3]])) return part === 'a' ? 'n1' : 'n2';
    return part === 'a' ? 'i2' : 'i3';
  }),
  siamese: fur((part, x, y) => {
    if (y < 4 || (y > 11 && x > 16)) return part === 'c' ? 'w4' : 'w2';
    if (x < 17 && y > 6 && y < 11 && Math.abs(x - 9.5) < 5) return y === 7 ? 'w3' : 'w2';
    return part === 'C' ? 'i4' : part === 'a' ? 'i2' : y > 9 ? 'i2' : 'i3';
  }),
  queen: fur((part) => ({ a: 'i3', b: 'i4', c: 'r5', C: 'i4' })[part]),
  ...Object.fromEntries(Object.entries(FINE_FUR).map(([id, paint]) => [id, fur(paint)])),
};
/** Co kotka nosi na głowie: [rysunek, x, y] względem niej. */
export const HATS = { queen: [CROWN, 7, -4], ...FINE_HATS };

/* ---------- Bolec ---------- */

/** Strój: czerwień to jedna połowa, granat druga. Twarz, dzwonki i złoto zostają. */
export const SUITS = {
  classic: null,
  forest: dye({ r: 'e0 e1 e2 e3 e4 e5', b: 'w0 w1 w2 w3 w4' }),
  ember: dye({ b: 'g0 g0 g1 g2 g3' }),
  royal: dye({ r: 'n0 n1 n3 n4 n5 n5', b: 'g0 g0 g1 g2 g3' }),
  domino: dye({ r: 'n0 n0 n2 n3 n4 n5', b: 'i0 i1 i2 i3 i4' }),
  sun: dye({ r: 'g0 g1 g2 g3 g4 g5', b: 'i0 i1 i2 i3 i4' }),
  cosmos: dye({ r: 'n0 b0 b1 b2 b3 b3', b: 'n0 n1 n2 n3 n4' }), // i gwiazdy z luxury.js
};
