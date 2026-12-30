/* Żetony: z góry na tacce i w locie, z boku w stosikach. */
import { Surface } from '../gfx/surface.js';
import { tiny5 } from './font.js';

/**
 * Nominały od najniższego. Wszystkie są wielokrotnością 10, więc wypłata 3:2 zawsze wychodzi w całych monetach.
 * Od tysiąca w górę to już nie krążki, tylko tabliczki, jak w prawdziwych kasynach.
 */
export const CHIPS = [
  { value: 10, edge: 'b2', dark: 'b1', light: 'b3', face: 'b1', spot: 'i3', text: 'i4' },
  { value: 50, edge: 'r3', dark: 'r1', light: 'r4', face: 'r1', spot: 'i3', text: 'i4' },
  { value: 100, edge: 'n3', dark: 'n1', light: 'n4', face: 'n1', spot: 'g4', text: 'g5' },
  { value: 500, edge: 'g3', dark: 'g1', light: 'g4', face: 'r1', spot: 'r2', text: 'g5' },
  ...[
    [1e3, 'i2', 'i0', 'i4', 'i3', 'r2', 'n0'], [5e3, 'r3', 'r1', 'r4', 'r2', 'g4', 'i4'], [1e4, 'b2', 'b0', 'b3', 'b1', 'g4', 'i4'], [5e4, 'e3', 'e1', 'e4', 'e2', 'g4', 'i4'],
    [1e5, 'n3', 'n1', 'n4', 'n0', 'g4', 'g4'], [5e5, 'g3', 'g1', 'g5', 'g2', 'g5', 'n0'], [1e6, 'i3', 'i1', 'i4', 'n1', 'g4', 'i4'], [5e6, 'r4', 'r2', 'r5', 'n0', 'g5', 'r5'],
    [1e7, 'b3', 'b1', 'b4', 'n0', 'g5', 'b4'], [5e7, 'g4', 'g2', 'g5', 'r0', 'g5', 'g5'],
  ].map(([value, edge, dark, light, face, spot, text]) => ({ value, edge, dark, light, face, spot, text, plate: true })),
];
/** Najwyższy zwykły żeton. */
const ROUND = 3;
/** Na nominale jest mało miejsca: 50000 to 50k, a milion to 1M. */
const short = (value) => (value >= 1e6 ? `${value / 1e6}M` : value >= 1e3 ? `${value / 1e3}k` : String(value));

const SIZE = 24;

/** Nominał pośrodku żetonu. */
function price(s, value, y, ink, shade) {
  const label = short(value), x = Math.round(SIZE / 2 - tiny5.measure(label) / 2);
  tiny5.draw(s, label, x, y + 1, shade);
  tiny5.draw(s, label, x, y, ink);
  return s;
}

/** Tabliczka z góry, na takim samym polu co żeton. */
function plateTop({ value, edge, dark, light, face, spot, text }) {
  const s = new Surface(SIZE, SIZE + 2).panel(0, 3, SIZE, 20, 'n0', 3).panel(1, 6, SIZE - 2, 16, dark, 3).panel(1, 4, SIZE - 2, 16, edge, 3);
  s.panel(1, 4, SIZE - 3, 15, light, 3).panel(2, 5, SIZE - 4, 14, edge, 2);
  s.panel(3, 6, SIZE - 6, 12, spot, 1).panel(4, 7, SIZE - 8, 10, face, 1);
  for (const [x, y] of [[4, 7], [19, 7], [4, 16], [19, 16]]) s.set(x, y, spot);
  return price(s, value, 9, text, text === 'n0' ? light : 'n0');
}

/** Żeton z góry, 24x26: dwa dolne piksele to grubość. */
export function chipTop(chip) {
  const { value, edge, dark, light, face, spot, text, plate } = chip;
  if (plate) return plateTop(chip);
  const s = new Surface(SIZE, SIZE + 2), mid = (SIZE - 1) / 2;
  const zone = (x, y) => Math.hypot(x - mid, y - mid);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (zone(x, y) <= 12) s.set(x, y + 2, 'n0');
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const r = zone(x, y), dx = x - mid, dy = y - mid;
      if (r > 12) continue;
      let c = 'n0';
      if (r <= 11.1) {
        // osiem jasnych pól na obwodzie
        const turn = ((Math.atan2(dy, dx) / Math.PI) * 4 + 8.5) % 1;
        c = Math.abs(turn - 0.5) < 0.21 ? spot : dx + dy < -7 ? light : edge;
      }
      if (r <= 8.2) c = dark;
      if (r <= 7.3) c = face;
      s.set(x, y, c);
    }
  }
  return price(s, value, 9, text, 'n0');
}

/** Żeton z boku, 22x13, do układania w stosik co 4 px. turn przesuwa pola na krawędzi. */
export function chipSide({ edge, dark, light, face, spot, plate }, turn = 0) {
  const s = new Surface(22, 13), cx = 10.5;
  if (plate) {
    s.panel(0, 0, 22, 13, 'n0', 2).panel(1, 5, 20, 7, dark, 1).rect(2, 8, 18, 2, edge).rect(2, 8, 4, 2, light).rect(8 + (turn >> 1), 8, 5, 2, spot);
    return s.panel(1, 1, 20, 7, light, 1).panel(2, 2, 19, 6, edge, 1).panel(4, 3, 14, 3, spot, 0).rect(5, 4, 12, 1, face);
  }
  for (let d = 4; d >= 0; d--) s.ellipse(cx, 4 + d, 10.9, 4.3, 'n0');
  for (let d = 3; d >= 1; d--) {
    for (let x = 1; x <= 20; x++) {
      const y = Math.round(4 + d + 3.6 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 10.4) ** 2)));
      const stripe = (x + turn) % 7 < 3;
      s.set(x, y, stripe ? spot : x < 5 ? light : x > 15 ? dark : edge);
    }
  }
  s.ellipse(cx, 4, 10, 3.6, edge).ellipse(cx, 4, 6.6, 2.1, dark).ellipse(cx, 4, 5.4, 1.5, face);
  for (const [x, y] of [[2, 3], [2, 4], [18, 4], [19, 3], [9, 1], [10, 1], [11, 1], [9, 7], [10, 7], [11, 7]]) s.set(x, y, spot);
  return s;
}

/** Wyższego stosu krupier nie stawia. Tyle żetonów potrzebuje najbardziej drobna stawka, czyli 490. */
const TALL = 9;

/** Rozmienia kwotę na żetony, od najwyższych, czyli od top. Końcówka, na którą zabraknie miejsca w stosie, przepada. */
export function change(amount, top = ROUND) {
  const out = [];
  for (let i = top; i >= 0; i--) {
    while (amount >= CHIPS[i].value && out.length < TALL) { out.push(i); amount -= CHIPS[i].value; }
  }
  return out;
}

/** Ile jest wart stosik. */
export const worth = (chips) => chips.reduce((sum, i) => sum + CHIPS[i].value, 0);

/**
 * Stosik po zmianie kwoty. Dołożone żetony kładą się na wierzch, więc widać, że go przybyło, a gdy zrobi się
 * za wysoki albo kwota zmaleje, krupier rozmienia go od nowa na jak najgrubsze.
 */
export function restack(chips, amount, top = ROUND) {
  const more = change(amount - worth(chips), top);
  return amount >= worth(chips) && chips.length + more.length <= TALL ? [...chips, ...more] : change(amount, top);
}

/** Klatki obracającej się monety. */
export const COIN = [
  `
..kkkk..
.kWOWYk.
kWYYYYGk
kOYWGYGk
kWYWGYGk
kYYYYYGk
.kYGGGk.
..kkkk..`, `
..kkkk..
..kOWYk.
.kOYYYGk
.kWYWYGk
.kWYWYGk
.kYYYYGk
..kYGGk.
..kkkk..`, `
...kk...
..kWGk..
..kOGk..
..kWGk..
..kWGk..
..kYGk..
..kYGk..
...kk...`, `
..kkkk..
.kYWOk..
kGYYYOk.
kGYWYWk.
kGYWYWk.
kGYYYYk.
.kGGYk..
..kkkk..`,
].map((rows) => Surface.from(rows, { k: 'n0', O: 'g5', W: 'g4', Y: 'g3', G: 'g2' }));
