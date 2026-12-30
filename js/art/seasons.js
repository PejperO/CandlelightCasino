/* Ozdoby na święta: dynia, stroik przy świecach, lampki, choinka, czapki kotki i śnieg na murach. Kiedy co wisi, mówi game/calendar.js. */
import { Surface, dither } from '../gfx/surface.js';
import { random } from './room.js';

const LEGEND = {
  k: 'n0', g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5', r: 'r2', R: 'r3', q: 'r4', p: 'r5', e: 'e2', E: 'e3', f: 'e4', F: 'e5',
  L: 'i4', I: 'i3', i: 'i2', b: 'b2', B: 'b3', N: 'n3', n: 'n2', w: 'w2',
};
const sprite = (rows) => Surface.from(rows, LEGEND);

/* ---------- Halloween ---------- */

const JACK = `
........kkk........
.......kFfk........
......kFfk.........
....kkkkfkkkkkk....
...kYGGgGGGgGGgk...
..kYGGgGGGGGgGGgk..
.kYGGdgGGGGGgdGGgk.
.kYGdodGGGGGdodGgk.
kYGGdOodGGGdoOdGGgk
kGGdoOOodGdoOOodGgk
kGGdddddGGGdddddGgk
kGGgGGGGdodGGGGgGgk
kGdGGGGGdddGGGGGdgk
kGdodddGGGGGdddodgk
.kGdoOodddddoOodgk.
.kgGdoOOodoOOodGgk.
..kgGdddoOoddGGgk..
...kkgggdddgggkk...
.....kkkkkkkkk.....`;
/** Wydrążona dynia. Klatki: płomień w środku jaśniej, ciemniej i zgaszony. */
export const PUMPKIN = [['g4', 'g5'], ['g3', 'g4'], ['n0', 'n1']].map(([edge, core]) => Surface.from(JACK, { ...LEGEND, d: 'g0', o: edge, O: core }));

/* ---------- Boże Narodzenie ---------- */

/** Gałązki świerku z bombkami u stóp świec: przy jednej i przy trzech. */
export const WREATH = sprite(`
......k........k......
..kk.kfk.kkkk.kfkk.k..
.kfEkkEfkqpqkkfEkEkfk.
kEfeEfeEkRqqkEefEfeEfk
.kEfEekWkkrkkkWkeEfEk.
kfEekkEekfEEkfeEkkEefk
.kkkfkkkkkkkkkkkkfkkk.
....k............k....`);
export const GARLAND = sprite(`
....k.....k............k.....k....
.k.kfk.k.kfk.kkkk..k..kfk.k.kfk.k.
kfkEfkkfkEfkkqpqkkkfkkfEkfkkfEkfk.
kEfeEfEefeEfkRqqkfEEfkEefeEkEfeEfk
.kfEekkkEfeEekrkkEfeEfEekkkfEeEfk.
kfEekqpqkEeEfEkfEefEEeEkBBbkEefEfk
.kkfkRqqkkEfkkEfkkEfkkfkbBbkfEkkk.
...k.krkk.kk.kk.kk.kk.k.kbk.kk....`);

/** Lampki na sznurze rozwieszonym między kolejnymi hakami: [x, y, kolor]. sag: o ile sznur zwisa. */
export function bulbs(hooks, sag = 5, step = 10) {
  const out = [];
  for (let i = 1; i < hooks.length; i++) {
    const [ax, ay] = hooks[i - 1], [bx, by] = hooks[i], count = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
    for (let k = 0; k < count; k++) { const u = (k + 0.5) / count; out.push([Math.round(ax + (bx - ax) * u), Math.round(ay + (by - ay) * u + Math.sin(u * Math.PI) * sag), out.length % 4]); }
  }
  return out;
}
const GLOW = [['r4', 'r5'], ['g3', 'g5'], ['b3', 'b4'], ['e4', 'e5']], DIM = ['r2', 'g1', 'b2', 'e3'];
/** Lampki mrugają kolorami po kolei. off: ktoś pogasił światło. */
export function drawBulbs(s, places, time, off = false) {
  for (const [x, y, color] of places) {
    const on = !off && Math.floor(time * 1.6 + color) % 4 !== 0, [edge, core] = on ? GLOW[color] : [DIM[color], DIM[color]];
    s.rect(x - 1, y - 1, 3, 1, 'n0').rect(x - 2, y, 5, 3, 'n0').rect(x - 1, y + 3, 3, 1, 'n0').rect(x - 1, y, 3, 3, edge).rect(x, y, 1, 2, core);
  }
}

/** Śnieg na wszystkim, na co mógłby spaść z góry: czapa na każdej krawędzi, nad którą jest pusto. */
export function snowed(art, free = 6) {
  const s = art.copy(), rnd = random(5), empty = (x, y) => y < 0 || !art.px[y * art.w + x];
  for (let x = 0; x < s.w; x++) {
    const deep = rnd() < 0.7 ? 2 : 3;
    for (let y = 1; y < s.h; y++) {
      if (empty(x, y) || !Array.from({ length: free }, (_, i) => empty(x, y - 1 - i)).every(Boolean)) continue;
      for (let i = 0; i < deep; i++) s.set(x, y + i, i === deep - 1 ? 'b4' : 'i4');
      if (empty(x, y - 1)) s.set(x, y - 1, 'n0');
    }
  }
  return s;
}

/** Choinka w cebrzyku: { art, lamps } z lampkami względem jej rogu. snow: na gałęziach leży śnieg, gifts: pod spodem prezenty. */
export function spruce(w, h, { snow = false, gifts = false, seed = 4 } = {}) {
  const s = new Surface(w, h), rnd = random(seed), mid = (w - 1) / 2, top = 5, foot = h - 6, tiers = Math.max(3, Math.round((foot - top) / 9)), deep = (foot - top) / tiers, lamps = [];
  s.rect(mid - 1, foot - 2, 3, 5, 'w1').rect(mid - 1, foot - 2, 1, 5, 'w3').rect(mid - 4, foot + 1, 9, 5, 'r2').rect(mid - 4, foot + 1, 9, 1, 'g3').rect(mid - 4, foot + 2, 2, 4, 'r3').rect(mid + 3, foot + 2, 2, 4, 'r1');
  for (let y = top; y < foot; y++) {
    const tier = Math.floor((y - top) / deep), u = (y - top) / deep - tier, half = (w / 2 - 1) * Math.min(1, (tier + 0.25 + u * 0.95) / tiers);
    for (let x = Math.ceil(mid - half); x <= mid + half; x++) {
      const side = (x - mid) / half, edge = Math.abs(side) > 0.8;
      if (edge && u > 0.6 && rnd() < 0.3) continue; // postrzępione końce gałęzi
      s.set(x, y, u < 0.22 && tier ? 'e1' : side < -0.25 && dither(x, y, 0.55) ? 'e4' : side > 0.45 ? 'e2' : 'e3');
      if (snow && u > 0.55 && rnd() < 0.22 + Math.abs(side) * 0.45) s.set(x, y, rnd() < 0.7 ? 'i4' : 'b4');
    }
    if (u >= 0.4 && u < 0.4 + 1 / deep) for (let k = -1; k <= 1; k++) { const x = Math.round(mid + (k + (tier % 2 ? 0.5 : 0)) * half * 0.62); if (Math.abs(x - mid) < half - 1) lamps.push([x + 1, y + Math.round(k * 1.4) + 1, (tier + k + 5) % 4]); }
  }
  const out = s.outlined('n0'), star = mid + 1;
  out.rect(star - 1, 0, 3, 7, 'n0').rect(star - 3, 2, 7, 3, 'n0').rect(star, 1, 1, 5, 'g5').rect(star - 2, 3, 5, 1, 'g4').set(star, 3, 'i4');
  if (gifts) for (const [x, wide, tall, box, band] of [[1, 8, 6, 'b', 'g4'], [w - 8, 9, 7, 'r', 'i3']]) out.panel(x - 1, h + 1 - tall, wide + 2, tall + 1, 'n0', 0).rect(x, h + 2 - tall, wide, tall - 1, `${box}3`).rect(x, h + 2 - tall, wide, 1, `${box}4`).rect(x + (wide >> 1), h + 2 - tall, 1, tall - 1, band).rect(x + (wide >> 1) - 1, h + 1 - tall, 3, 1, band);
  return { art: out, lamps };
}

/** Czapki kotki: [rysunek, x, y] względem niej. */
export const CAPS = {
  xmas: [sprite(`
....kkkk....
...kqqRRkk..
..kqRRRRRRk.
.kqRRRRRkkLk
.kRRRRRrkLLk
kLLLLLLLLkk.
kIiIiIiIik..
.kkkkkkkk...`), 5, -5],
  halloween: [sprite(`
......kk....
.....kNNk...
.....kNnk...
....kNNnk...
....kNNNnk..
...kWYYYGk..
.kkNNNNNnkk.
kNNNNNNNNnnk
.kkkkkkkkkk.`), 4, -6],
  newyear: [sprite(`
....kk...
...kWOk..
...kkYk..
...kqBk..
..kqBqqk.
..kBqqBk.
.kqqBqqBk
.kBqqBqqk
..kkkkkk.`), 6, -6],
};
