/*
 * Ostatnie piętro najwyższej wieży: arkady ze złotymi kolumnami, a za nimi noc ponad chmurami. Kamień jest ten sam co na dole,
 * drożej robi się dopiero od złota, marmuru i widoku. Schody z sali są w stairs.js.
 */
import { C, LIGHTER, remap } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { stones } from './castle.js';
import { glow, random, valance } from './room.js';

/** Sukno na wieży: królewski granat. */
export const ROYAL = remap({ e0: 'n0', e1: 'b0', e2: 'b0', e3: 'b1', e4: 'b2', e5: 'b3' });
/** Zasłony stołów na wieży: bordo i złoto. */
export const REGAL = ROYAL.map((to, from) => ({ [C.w3]: C.g2, [C.w4]: C.g3, [C.w5]: C.g5, [C.w1]: C.g1 })[from] ?? to);

/* ---------- noc ponad chmurami ---------- */

const SKY = ['b0', 'b0', 'b0', 'b1', 'b1', 'b2'];
/** Niebo z gwiazdami, księżycem i szczytami, które wystają z chmur. moon: [x, y, promień]. */
export function heavens(w, h, { seed = 5, moon = null } = {}) {
  const s = new Surface(w, h), rnd = random(seed);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const at = (y / h) * (SKY.length - 1), i = Math.floor(at); s.set(x, y, SKY[Math.min(SKY.length - 1, dither(x, y, at - i) ? i + 1 : i)]); }
  for (let i = 0; i < (w * h) / 95; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h * 0.8), big = rnd();
    s.set(x, y, big > 0.7 ? 'i4' : big > 0.35 ? 'b4' : 'b3');
    if (big > 0.94) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.set(x + dx, y + dy, 'b3');
  }
  if (moon) {
    const [mx, my, r] = moon;
    glow(s, mx, my, r + 26, r + 26, { soft: 0.9, strength: 0.6 });
    glow(s, mx, my, r + 11, r + 11, { soft: 0.9, strength: 0.9 });
    s.ellipse(mx, my, r, r, 'i2').ellipse(mx - 1, my - 1, r - 1, r - 1, 'i3').ellipse(mx - r * 0.25, my - r * 0.25, r * 0.6, r * 0.6, 'i4');
    for (const [dx, dy, size] of [[0.35, 0.2, 0.2], [-0.3, 0.45, 0.15], [0.2, -0.5, 0.14], [-0.5, -0.1, 0.12]]) s.ellipse(mx + dx * r, my + dy * r, size * r, size * r, 'i2');
  }
  // góry daleko pod nami, ze śniegiem na samych czubkach
  for (let x = -10; x < w; x += 34 + rnd() * 40) {
    const top = h * (0.66 + rnd() * 0.12), half = 16 + rnd() * 16;
    for (let dx = -half; dx <= half; dx++) {
      const y0 = Math.round(top + Math.abs(dx) * 0.8 + Math.sin(dx * 1.3) * 1.2);
      for (let y = y0; y < h; y++) s.set(Math.round(x + dx), y, y < top + 6 + Math.sin(dx * 2.1) * 2 ? (dx < 0 ? 'i2' : 'b4') : dx < 0 ? 'b2' : 'b1');
    }
  }
  return s;
}

/** Pas chmur, który zawija się na końcach, więc może płynąć bez końca. */
export function clouds(w, h, { seed = 2, far = false } = {}) {
  const s = new Surface(w, h), rnd = random(seed), [light, mid, base, deep] = far ? ['b4', 'b3', 'b2', 'b2'] : ['i3', 'b4', 'b3', 'b2'];
  for (let x = 0; x < w; x += 7) {
    const cx = x + rnd() * 6, r = 6 + rnd() * h * 0.42, cy = h * 0.62 + rnd() * h * 0.3;
    for (const turn of [-w, 0, w]) s.ellipse(cx + turn, cy, r * 1.5, r, base);
  }
  s.rect(0, Math.round(h * 0.8), w, h, base);
  for (let x = 0; x < w; x++) {
    let top = 0;
    while (top < h && !s.get(x, top)) top++;
    s.set(x, top, light).set(x, top + 1, dither(x, top, 0.5) ? light : mid).set(x, top + 2, mid).set(x, top + 3, dither(x, top, 0.5) ? mid : base);
    for (let y = top + 8; y < h; y++) if (dither(x, y, (y - top - 8) / h)) s.set(x, y, deep);
  }
  return s;
}

/* ---------- ściana z arkadami ---------- */

/** Złota kolumna z bazą i głowicą. */
function column(s, x, y0, y1) {
  const w = 7;
  s.rect(x - 1, y0, w + 2, y1 - y0, 'n0');
  ['g1', 'g3', 'g4', 'g3', 'g2', 'g1', 'g0'].forEach((c, i) => s.rect(x + i, y0, 1, y1 - y0, c));
  for (let y = y0 + 9; y < y1 - 8; y += 9) for (let i = 0; i < w; i++) s.set(x + i, y + ((i * 5) >> 2), i < 3 ? 'g5' : 'g2');
  for (const [y, h] of [[y0, 6], [y1 - 7, 7]]) s.rect(x - 3, y, w + 6, h, 'n0').rect(x - 2, y + 1, w + 4, h - 2, 'g2').rect(x - 2, y + 1, w + 4, 1, 'g4').rect(x - 2, y + h - 2, w + 4, 1, 'g1').rect(x - 1, y + 2, 2, h - 4, 'g3');
}

/**
 * Ściana wieży: kamień, arkady i złoto. Zwraca { art, bays }: w art szyby są przezroczyste, żeby chmury mogły za nimi płynąć,
 * a bays to prostokąty arkad. cx: środek, gap: ile miejsca od środka zostaje na niszę, bay: szerokość arkady, sill: ile muru zostaje na dole.
 */
export function arcade(w, h, { cx, gap = 34, bay = 42, sill = 13, top = 9 }) {
  const s = new Surface(w, h), bays = [], pitch = bay + 9;
  stones(s, 0, 0, w, h, { seed: 31, tone: 3, block: [25, 13] });
  const cuts = [];
  for (const side of [-1, 1]) for (let i = 0; i * pitch < w; i++) { const x = side > 0 ? cx + gap + 8 + i * pitch : cx - gap - 7 - bay - i * pitch; if (x < w && x + bay > 0) cuts.push(x); }
  const low = h - sill, spring = top + bay * 0.52;
  for (const x0 of cuts) {
    const mid = x0 + (bay - 1) / 2, open = (x, y, d) => x >= x0 + d && x <= x0 + bay - 1 - d && y <= low - 1 - d && (y >= spring || ((x - mid) / (bay / 2 - d)) ** 2 + ((y - spring) / (spring - top - d)) ** 2 <= 1);
    for (let y = 0; y < low; y++) for (let x = x0 - 3; x < x0 + bay + 3; x++) {
      if (open(x, y, 0)) s.set(x, y, 0);
      else if (open(x, y, -1)) s.set(x, y, 'n0');
      else if (open(x, y, -2)) s.set(x, y, y < spring ? 'g4' : 'g3');
      else if (open(x, y, -3)) s.set(x, y, 'g1');
    }
    bays.push([x0, top, bay, low - top]);
  }
  // parapet z marmuru
  s.rect(0, low - 1, w, 1, 'n0').rect(0, low, w, 3, 'i1').rect(0, low, w, 1, 'i3').rect(0, low + 3, w, 1, 'n0');
  for (const x of new Set(cuts.flatMap((x0) => [x0 - 8, x0 + bay + 1]))) if (Math.abs(x + 3.5 - cx) > gap - 2) column(s, x, Math.round(spring) - 3, low + 2);
  return { art: s, bays };
}

/** Nisza w gwiazdy, w której siedzi wyrocznia. Zwraca, ile ma pikseli wysokości nad środkiem. */
export function alcove(s, cx, cy, r, bottom) {
  const rnd = random(3), inside = (x, y, d) => Math.abs(x - cx) <= r - d && (y >= cy ? y < bottom : Math.hypot(x - cx, y - cy) <= r - d + 0.3);
  for (let y = cy - r - 5; y < bottom; y++) {
    for (let x = cx - r - 5; x <= cx + r + 5; x++) {
      if (inside(x, y, 0)) s.set(x, y, y - cy + Math.abs(x - cx) * 0.4 > r * 0.5 ? 'n1' : (x + y) % 9 === 0 ? 'b1' : 'b0');
      else if (inside(x, y, -1)) s.set(x, y, 'n0');
      else if (inside(x, y, -3)) s.set(x, y, x - cx + y - cy < 0 ? 'g4' : 'g2');
      else if (inside(x, y, -4)) s.set(x, y, 'g1');
      else if (inside(x, y, -5)) s.set(x, y, 'n0');
    }
  }
  for (let i = 0; i < 26; i++) { const x = Math.round(cx + (rnd() - 0.5) * r * 1.8), y = Math.round(cy - r + 3 + rnd() * r * 1.4); if (inside(x, y, 2)) s.set(x, y, rnd() > 0.5 ? 'g4' : 'g2'); }
  return s;
}

/** Posadzka w szachownicę z polerowanego marmuru, w skrócie, z odbiciem okien. */
export function marble(s, y0) {
  const { w, h } = s, mid = w / 2, deep = h - y0;
  for (let y = y0; y < h; y++) {
    const u = (y - y0) / deep, far = 1 / (0.42 + u * 0.95), row = Math.floor(far * 9.5), wide = 15 + u * 21;
    for (let x = 0; x < w; x++) {
      const col = Math.floor((x - mid) / wide + 100), dark = (row + col) & 1, near = Math.floor((x + 1 - mid) / wide + 100) !== col || Math.floor((1 / (0.42 + ((y + 1 - y0) / deep) * 0.95)) * 9.5) !== row;
      s.set(x, y, near ? 'n0' : dark ? (dither(x, y, 0.2 - u * 0.2) ? 'b1' : 'n1') : dither(x, y, 0.32 - u * 0.3) ? 'b3' : 'b2');
    }
  }
  return s.rect(0, y0, w, 1, 'n0');
}

/** Lambrekin pod sufitem: bordo i złote frędzle. */
export const drape = (w) => valance(w, 9);

/* ---------- wyrocznia ---------- */

/** Stolik wyroczni: okrągły blat, granat w gwiazdy, złote frędzle i podstawka na kulę. */
export const SHRINE = (() => {
  const w = 58, h = 30, s = new Surface(w, h), mid = (w - 1) / 2, rnd = random(12);
  for (let y = 5; y < h - 3; y++) { const half = mid - 1 - Math.max(0, 10 - y) * 0.6; for (let x = Math.ceil(mid - half); x <= mid + half; x++) { const fold = Math.sin(x * 0.9) + Math.sin(x * 0.37 + 1); s.set(x, y, fold > 0.9 ? 'b3' : fold < -0.8 ? 'b0' : dither(x, y, 0.4) ? 'b2' : 'b1'); } }
  for (let i = 0; i < 15; i++) { const x = 4 + Math.floor(rnd() * (w - 8)), y = 12 + Math.floor(rnd() * 12); s.set(x, y, 'g5'); if (i % 3 === 0) s.set(x - 1, y, 'g2').set(x + 1, y, 'g2').set(x, y - 1, 'g2').set(x, y + 1, 'g2'); }
  s.ellipse(mid, 6, mid - 1, 5.4, 'g2').ellipse(mid, 5.6, mid - 1.6, 4.6, 'g4').ellipse(mid, 5.8, mid - 2.4, 4, 'b1').ellipse(mid - 5, 5, mid - 12, 2.4, 'b2');
  for (let x = 1; x < w - 1; x++) if (s.get(x, h - 4)) s.rect(x, h - 4, 1, x % 2 ? 3 : 2, x % 2 ? 'g3' : 'g1');
  s.ellipse(mid, 6, 7, 2.6, 'n0').ellipse(mid, 5.4, 6, 2, 'g3').ellipse(mid, 4.8, 4, 1.2, 'g5');
  return s.outlined('n0').crop(1, 1, w, h);
})();

const DEPTHS = ['n1', 'b0', 'b1', 'b2', 'b3', 'n4', 'n5', 'b4'].map((name) => C[name]);
/** Kryształowa kula, w której coś się kłębi. heat: 0 to sen, a 1 to ktoś patrzy. */
export function drawOrb(s, cx, cy, r, time, heat = 0) {
  s.ellipse(cx, cy, r + 1, r + 1, 'n0');
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) / (r + 0.3);
      if (d > 1) continue;
      const a = Math.atan2(y, x) + d * 2.6 - time * (0.7 + heat), swirl = Math.sin(a * 3 + time * 0.8) * 0.5 + Math.sin(x * 0.55 - time * 1.3 + Math.sin(y * 0.6 + time)) * 0.5;
      const tone = 2.6 + swirl * (1.7 + heat * 0.8) + heat * 1.3 + (d > 0.82 ? 1.4 : 0) - (x + y) / r * 0.6, low = Math.floor(tone);
      s.set(cx + x, cy + y, DEPTHS[Math.max(0, Math.min(DEPTHS.length - 1, low + (dither(cx + x, cy + y, tone - low) ? 1 : 0)))]);
    }
  }
  return s.rect(Math.round(cx - r * 0.55), Math.round(cy - r * 0.6), Math.max(2, Math.round(r / 4)), 1, 'i4').set(Math.round(cx - r * 0.62), Math.round(cy - r * 0.45), 'i4').set(Math.round(cx + r * 0.5), Math.round(cy + r * 0.55), 'b4');
}

/* ---------- klucz i herb ---------- */

/** Korona: herb tego piętra. */
export const CROWN = Surface.from(`
....k.....k....
.k.kGk.k.kGk.k.
kGkkgkkGkkgkkGk
kYGkYGkYGkYGkGk
kYYGYYGYYGYYGGk
kYrYYYbYYYrYYGk
kYYYYYYYYYYYYGk
kGGGGGGGGGGGGgk
.kkkkkkkkkkkkk.`, { k: 'n0', Y: 'g4', G: 'g3', g: 'g2', r: 'r4', b: 'b4' });

/** Klucz do wieży, 13x27. */
export const KEY = Surface.from(`
....kkkkk....
..kkYYYYGkk..
.kYYkkkkYGGk.
.kYk.....kGk.
kYYk.kbk.kGGk
kYk.kbBbk.kGk
kYYk.kbk.kGGk
.kYk.....kGk.
.kYYkkkkYGGk.
..kkGYYYGkk..
....kGYGk....
...kYYYYGk...
....kkGkk....
.....YYg.....
....kYGgk....
....kYGgk....
....kYGgk....
....kYGgk....
....kYGgk....
....kYGgkkk..
....kYGGYYgk.
....kYGgkkGk.
....kYGgkkk..
....kYGGYYgk.
....kYGgkGGk.
....kYGgkkk..
.....kkk.....`, { k: 'n0', Y: 'g4', G: 'g3', g: 'g1', b: 'b3', B: 'i4' });

/** Rozjaśnia rysunek co kilka punktów, jakby padł na niego blask. */
export const gleam = (s) => { const out = s.copy(); for (let i = 0; i < out.px.length; i++) if (dither(i % out.w, Math.floor(i / out.w), 0.3)) out.px[i] = LIGHTER[out.px[i]]; return out; };
