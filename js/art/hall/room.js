/*
 * Sala zamkowa bez stołów: ściana, posadzka, dywan, kominek, żyrandol i okna. Wszystko w pełnym świetle; mrok dokłada scena.
 */
import { C, DARKER, LIGHTER } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { drawFire } from '../castle.js';
import { brandMark } from '../brand.js';
import { nightWindow, random } from '../room.js';

/** Posadzka z płyt, w lekkim skrócie: im bliżej, tym większe. */
export function flagstones(s, y0, { seed = 6 } = {}) {
  const rnd = random(seed), { w, h } = s, mid = w / 2;
  s.rect(0, y0, w, h - y0, 'n0');
  let y = y0 + 1;
  for (let row = 0; y < h; row++) {
    const deep = 7 + Math.floor(row * 1.6), wide = 24 + row * 5, off = (row % 2) * wide * 0.5 + rnd() * 6;
    for (let i = Math.floor(-mid / wide) - 2; i < mid / wide + 2; i++) {
      const x = Math.round(mid + i * wide + off), tone = rnd() < 0.22 ? 1 : 2, long = wide - 1;
      s.rect(x, y, long, deep - 1, `n${tone}`).rect(x, y, long, 1, `n${tone + 1}`).rect(x, y + deep - 2, long, 1, `n${tone - 1}`).rect(x, y, 1, deep - 1, `n${tone + 1}`);
      for (let k = 0; k < 4; k++) s.set(x + 2 + rnd() * (long - 4), y + 1 + rnd() * (deep - 3), rnd() < 0.5 ? `n${tone - 1}` : `n${tone + 1}`);
      if (rnd() < 0.2) { let cx = x + rnd() * long, cy = y; while (cy < y + deep - 1) { s.set(cx, cy, 'n0'); cx += rnd() * 3 - 1.5; cy++; } }
    }
    y += deep;
  }
  // cień pod ścianą
  return s.tint(0, y0, w, 4, DARKER).tint(0, y0 + 4, w, 4, DARKER, 0.5);
}

/** Dywan z frędzlami i złotą lamówką, w skrócie: u góry węższy. */
export function rug(s, x0, x1, y0, y1, { lean = 14 } = {}) {
  const deep = y1 - y0;
  for (let y = y0; y < y1; y++) {
    const u = (y - y0) / deep, inset = Math.round(lean * (1 - u)), a = x0 + inset, b = x1 - inset;
    for (let x = a; x < b; x++) {
      const edge = Math.min(x - a, b - 1 - x), v = Math.min(y - y0, y1 - 1 - y);
      let c = 'r1';
      if (edge < 1 || v < 1) c = 'n0';
      else if (edge < 4 || v < 3) c = 'r0';
      else if (edge < 6 || v < 4) c = 'g2';
      else if (edge < 14 || v < 9) c = ((x >> 1) + y) % 6 === 0 ? 'g1' : 'r2';
      else if (edge < 15 || v < 10) c = 'g1';
      else { const p = (x + y * 2) % 22, q = (x - y * 2 + 2200) % 22; c = p === 0 && q === 0 ? 'g2' : p < 1 || q < 1 ? 'r0' : (p === 11 && q === 11) ? 'r3' : 'r1'; }
      s.set(x, y, c);
    }
    // frędzle po bokach
    if (y % 2 && deep > 8) s.rect(a - 3, y, 3, 1, 'g1').rect(b, y, 3, 1, 'g1').set(a - 1, y, 'g3').set(b, y, 'g3');
  }
  return s;
}

/** Gotyckie okno z kamiennym maswerkiem. snow: czy na dachach za oknem leży śnieg. Zwraca rysunek i glass(x, y): czy ten punkt to szyba. */
export function gothic(w, h, { seed = 3, moon = null, snow = false } = {}) {
  const s = new Surface(w, h), mid = (w - 1) / 2, arch = Math.min(h * 0.5, w * 0.95);
  // ostrołuk to część wspólna dwóch kół
  const inside = (x, y, d) => {
    if (x < d || x > w - 1 - d || y > h - 1 - d) return false;
    if (y >= arch) return true;
    const r = w * 1.02 - d, dy = arch - y;
    return Math.hypot(x - (w - 1) * 1.02, dy) < r + 0.3 && Math.hypot(x + (w - 1) * 0.02, dy) < r + 0.3;
  };
  const sky = nightWindow(w + 40, h + 60, { seed, snow, moon: moon ? [moon[0] + 20, moon[1] + 56, moon[2]] : [8, 60, 7] }).crop(20, 56, w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside(x, y, 0)) continue;
      let c = 'n0';
      if (inside(x, y, 1)) c = inside(x - 1, y - 1, 1) ? 'n4' : 'n5';
      if (inside(x, y, 3)) c = 'n0';
      if (inside(x, y, 4)) c = sky.get(x, y) || 'b0';
      s.set(x, y, c);
    }
  }
  // słupek pośrodku, a w górze rozeta
  const m = Math.round(mid);
  for (let y = 0; y < h; y++) if (inside(m, y, 3) && y > arch * 0.8) s.set(m, y, 'n0').set(m - 1, y, 'n4');
  for (let x = 0; x < w; x++) if (inside(x, Math.round(arch), 3)) s.set(x, Math.round(arch), 'n0').set(x, Math.round(arch) - 1, 'n4');
  for (let y = Math.round(arch) + 9; y < h - 4; y += 9) for (let x = 0; x < w; x++) if (inside(x, y, 4)) s.set(x, y, 'n1');
  const cy = arch * 0.62, r = Math.max(2.4, w * 0.13);
  for (let y = 0; y < arch; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - mid, y - cy); if (inside(x, y, 3) && d > r && d < r + 1.4) s.set(x, y, 'n4'); }
  const lead = s.px.map((c, i) => (inside(i % w, Math.floor(i / w), 4) && c === (sky.get(i % w, Math.floor(i / w)) || C.b0) ? 1 : 0));
  return { art: s, glass: (x, y) => x >= 0 && y >= 0 && x < w && y < h && lead[y * w + x] === 1 };
}

/** Kominek: kamienny gzyms, palenisko i herb nad nim. Zwraca rysunek i miejsce ognia [x, y] względem rogu. */
export function hearth(w = 66, h = 56) {
  const s = new Surface(w, h), mid = Math.floor(w / 2), iw = w - 24, top = 17;
  // okap
  s.poly([[6, 12], [12, 0], [w - 12, 0], [w - 6, 12]], 'n3');
  for (let y = 1; y < 12; y += 4) s.rect(7, y + 3, w - 14, 1, 'n2');
  for (let y = 0; y < 12; y++) s.set(12 - Math.round(y / 2), y, 'n5').set(w - 13 + Math.round(y / 2), y, 'n1');
  // znak właściciela zamku na okapie
  for (const [x, y] of [[-6, 3], [-5, 4], [-4, 5], [-5, 6], [-6, 7]]) s.rect(mid + x, y, 2, 1, 'g4').rect(mid + x, y + 1, 2, 1, 'n0');
  s.rect(mid + 1, 7, 6, 1, 'g4').rect(mid + 1, 8, 6, 1, 'n0');
  // gzyms
  s.rect(0, 11, w, 6, 'n0').rect(1, 12, w - 2, 4, 'n4').rect(1, 12, w - 2, 1, 'n5').rect(1, 15, w - 2, 1, 'n2');
  // filary
  for (const x of [3, w - 12]) {
    s.rect(x, top, 9, h - top, 'n0').rect(x + 1, top, 7, h - top - 1, 'n3').rect(x + 1, top, 1, h - top - 1, 'n5').rect(x + 7, top, 1, h - top - 1, 'n2');
    s.rect(x, top, 9, 3, 'n4').rect(x, top + 2, 9, 1, 'n1').rect(x - 1, h - 5, 11, 4, 'n4').rect(x - 1, h - 5, 11, 1, 'n5').rect(x - 1, h - 1, 11, 1, 'n0');
  }
  // palenisko
  for (let y = top; y < h; y++) {
    for (let x = 12; x < 12 + iw; x++) {
      const dx = Math.abs(x + 0.5 - 12 - iw / 2) / (iw / 2), dy = Math.max(0, 1 - (y - top) / 11);
      if (dx * dx + dy * dy > 1) s.set(x, y, (x + y) % 9 === 0 ? 'n2' : 'n3');
      else s.set(x, y, y > h - 4 ? 'n1' : (y - top) % 5 === 4 || (x + ((y - top) / 5 | 0) * 4) % 9 === 0 ? 'n0' : 'n1');
    }
  }
  // polana na żelaznym ruszcie
  const base = h - 5;
  s.rect(mid - 14, base + 2, 28, 1, 'n4').rect(mid - 13, base + 3, 2, 2, 'n3').rect(mid + 11, base + 3, 2, 2, 'n3').rect(mid - 15, base - 3, 1, 6, 'n4').rect(mid + 14, base - 3, 1, 6, 'n4');
  for (const [x, y, long] of [[mid - 12, base - 1, 24], [mid - 9, base - 4, 18]]) s.panel(x, y, long, 4, 'w0', 1).rect(x + 1, y, long - 2, 2, 'w2').rect(x + 2, y, long - 6, 1, 'w3').panel(x + long - 3, y, 3, 3, 'w4', 1);
  return { art: s.outlined('n0'), fire: [mid + 1, base - 1] };
}

/** Tarcza z godłem właściciela zamku. */
export function shield() {
  const s = new Surface(29, 32), mid = 14;
  for (let y = 0; y < 32; y++) {
    const half = y < 15 ? 14 : 14 * Math.sqrt(Math.max(0, 1 - ((y - 15) / 17) ** 2));
    for (let x = 0; x < 29; x++) if (Math.abs(x - mid) <= half) s.set(x, y, Math.abs(x - mid) > half - 1 || y < 1 ? 'n0' : Math.abs(x - mid) > half - 3 || y < 3 ? (x + y < 22 ? 'g4' : 'g2') : x < mid ? 'r2' : 'r1');
  }
  const mark = brandMark({ frame: 'g3', ink: 'g5' });
  // na tarczy zostaje sam znak zachęty, bez ramki
  for (let y = 6; y < 13; y++) for (let x = 3; x < 16; x++) if (mark.get(x, y)) s.set(x + 5, y + 4, mark.get(x, y));
  return s;
}

/** Żyrandol: żelazna obręcz na łańcuchach. Zwraca rysunek i knoty względem rogu. */
export function chandelier(w = 74, drop = 13) {
  const s = new Surface(w, drop + 20), mid = Math.floor(w / 2), cy = drop + 10, wicks = [];
  for (const x of [5, w - 6]) s.line(mid, 0, x, cy - 2, 'n0').line(mid, 1, x, cy - 1, 'n4');
  s.line(mid, 0, mid, cy, 'n4').line(mid + 1, 0, mid + 1, cy, 'n0');
  // obręcz: tylna i przednia połowa
  for (let x = 0; x < w; x++) {
    const u = (x - mid) / (w / 2), half = Math.sqrt(Math.max(0, 1 - u * u)) * 5;
    s.rect(x, cy - Math.round(half), 1, 2, 'n2').rect(x, cy + Math.round(half) - 1, 1, 5, 'n0').rect(x, cy + Math.round(half), 1, 3, x % 9 === 4 ? 'g3' : 'n3').set(x, cy + Math.round(half), x % 9 === 4 ? 'g5' : 'n5');
  }
  for (const u of [-0.88, -0.48, 0, 0.48, 0.88]) {
    const x = Math.round(mid + u * w * 0.5), y = cy + Math.round(Math.sqrt(1 - u * u) * 5) - 8;
    s.rect(x - 2, y, 5, 9, 'n0').rect(x - 1, y + 1, 3, 7, 'i3').rect(x + 1, y + 1, 1, 7, 'i2').rect(x - 1, y, 3, 1, 'i4').rect(x - 3, y + 7, 7, 2, 'n0').rect(x - 2, y + 7, 5, 1, 'g3');
    wicks.push([x, y]);
  }
  return { art: s, wicks };
}

/** Ogień w kominku: trzy płomienie, które skaczą każdy swoim rytmem. */
export function blaze(s, x, y, t, map = null) {
  drawFire(s, x - 8, y, t, 1, { map });
  drawFire(s, x + 8, y, t, 4, { map });
  drawFire(s, x, y, t, 2, { map });
}

/** Ciepła łuna: rastrowana elipsa, która drży razem z ogniem. */
export function warmth(s, cx, cy, rx, ry, strength) {
  for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(s.h, cy + ry); y++) {
    for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(s.w, cx + rx); x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d < 1 && dither(x, y, (1 - d) * strength)) s.px[y * s.w + x] = LIGHTER[s.px[y * s.w + x]];
    }
  }
}
