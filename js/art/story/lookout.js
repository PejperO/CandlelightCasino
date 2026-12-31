/* Okno na schodach wieży i to, co z niego widać: podwórze pod śniegiem, skraj lasu i ktoś bardzo mały. */
import { remap } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { stones } from '../castle.js';
import { illuminate, random } from '../room.js';
import { heavens } from '../tower.js';
import { fir } from './woods.js';

const LEGEND = { k: 'n0', a: 'n5', b: 'n4', c: 'n2', n: 'n1' }, sprite = (rows) => Surface.from(rows, LEGEND);
/** Dalsze drzewa toną w granacie. */
const NIGHT = remap({ i4: 'b3', i3: 'b3', b4: 'b2', b3: 'b2', e3: 'b1', e2: 'b1', e1: 'b0', e0: 'b0', w2: 'b0', w1: 'b0' });
const DUSK = remap({ i4: 'b4', i3: 'b3', b4: 'b3', e3: 'e1', e2: 'e0', e1: 'b0', e0: 'b0', w2: 'w0', w1: 'w0' });
/** Ktoś w kapturze z daleka: dwa kroki i chwila, w której patrzy w górę. */
const TINY = {
  left: sprite(`
...kkk...
..kaaak..
.kaknkak.
.kannnak.
.kbaaabk.
kbbaaabck
kbbaaabck
kbbabaack
kbabbabck
kbabbabck
kbaabbbck
.kcbcbck.
..kkk.k..`),
  right: sprite(`
...kkk...
..kaaak..
.kaknkak.
.kannnak.
.kbaaabk.
kbbaaabck
kbbaaabck
kbabbabck
kbaabbbck
kbbabaack
kbbabbbck
.kcbcbck.
..k.kkk..`),
  up: sprite(`
...kkk...
..kakak..
.kannnak.
.kannnak.
.kaknkak.
kbbaaabck
kbbaaabck
kbbabaack
kbabbabck
kbabbabck
kbaabbbck
.kcbcbck.
..kk.kk..`),
};

/** Zwraca { art, way(u) }: way to ścieżka przez podwórze, od lasu (0) aż pod mur (1). */
export function lookout(w, h) {
  const mid = Math.round(w / 2), half = Math.round(Math.min(118, w * 0.27)), top = Math.round(h * 0.07), sill = Math.round(h * 0.84), arch = Math.round(half * 1.15), far = Math.round(h * 0.37);
  const art = new Surface(w, h), rnd = random(12), view = new Surface(w, h);
  // za szybą: niebo, ściana lasu i podwórze, na które patrzy się z góry
  view.blit(heavens(w, far + 40, { seed: 9, moon: [mid - Math.round(half * 0.26), Math.round(far * 0.62), 8] }), 0, 0);
  for (let y = far; y < h; y++) for (let x = 0; x < w; x++) { const v = (y - far) / (h - far), wave = Math.sin(x * 0.045 + y * 0.08) * 0.35 + Math.sin(x * 0.11 - y * 0.05) * 0.2, tone = 1.35 + v * 1.5 + wave; view.set(x, y, ['b1', 'b2', 'b3', 'b4'][Math.max(0, Math.min(3, Math.floor(tone) + (dither(x, y, tone % 1) ? 1 : 0)))]); }
  const way = (u) => [Math.round(mid + half * (0.56 - u * 0.34) + Math.sin(u * 7) * half * 0.07), Math.round(far + 6 + (sill - far - 4) * u)], gap = way(0)[0];
  for (let row = 0; row < 3; row++) for (let x = mid - half - 20; x < mid + half + 20; x += 8 + Math.floor(rnd() * 11)) { const tall = 15 + row * 5 + Math.floor(rnd() * rnd() * 22), tree = fir(Math.round(tall * 0.58), tall, 3 + Math.floor(rnd() * 4)), foot = far + 3 + row * 4 + Math.floor(rnd() * 4); if (row && Math.abs(x + tree.w / 2 - gap) < 9 + row * 5) continue; view.blit(tree, x, foot - tall, { map: row < 1 ? NIGHT : DUSK }); }
  // mur z ostrołukiem: glify, a na parapecie śnieg
  stones(art, 0, 0, w, h, { seed: 41, tone: 3, block: [29, 15] });
  const inside = (x, y, d = 0) => {
    if (y > sill - d || Math.abs(x - mid) > half - d) return false;
    if (y >= top + arch) return true;
    const r = half * 2.02 - d, dy = top + arch - y, squeeze = (half * 1.78) / arch;
    return Math.hypot(x - (mid + half * 1.02), dy * squeeze) < r && Math.hypot(x - (mid - half * 1.02), dy * squeeze) < r;
  };
  const lit = illuminate(art, [{ x: mid - half - 46, y: h * 0.4, rx: 120, ry: 130, power: 0.72 }, { x: mid, y: sill, rx: half * 1.5, ry: 40, power: 0.34 }], { ambient: 0.3 });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inside(x, y, -7)) continue;
    const c = !inside(x, y, -6) ? 'n0' : !inside(x, y, 0) ? (x < mid ? 'n3' : 'n5') : !inside(x, y, 1) ? 'n0' : !inside(x, y, 9) ? (x > mid ? (dither(x, y, 0.5) ? 'n3' : 'n4') : dither(x, y, 0.5) ? 'n1' : 'n2') : !inside(x, y, 10) ? 'n0' : null;
    if (c) lit.set(x, y, c); else lit.px[y * w + x] = view.px[y * w + x];
  }
  // słupek i poprzeczki
  for (let y = top; y < sill; y++) if (inside(mid, y, 10)) for (const [dx, c] of [[-2, 'n0'], [-1, 'n4'], [0, 'n3'], [1, 'n1'], [2, 'n0']]) lit.set(mid + dx, y, c);
  const bar = top + Math.round(arch * 0.68);
  for (let x = mid - half; x <= mid + half; x++) if (inside(x, bar, 10)) for (const [dy, c] of [[-1, 'n0'], [0, 'n4'], [1, 'n2'], [2, 'n0']]) lit.set(x, bar + dy, c);
  for (let x = mid - half + 2; x < mid + half - 1; x++) { const deep = 4 + Math.round(Math.sin(x * 0.11) * 1.2 + (Math.abs(x - mid) / half) ** 3 * 9); lit.rect(x, sill - deep, 1, deep, 'b4').rect(x, sill - deep, 1, 2, 'i4').set(x, sill - deep - 1, 'n0'); }
  lit.rect(mid - half - 10, sill, half * 2 + 20, 1, 'n0').rect(mid - half - 9, sill + 1, half * 2 + 18, 6, 'n4').rect(mid - half - 9, sill + 1, half * 2 + 18, 1, 'n5').rect(mid - half - 9, sill + 6, half * 2 + 18, 1, 'n2').rect(mid - half - 10, sill + 7, half * 2 + 20, 1, 'n0');
  const pane = Uint8Array.from({ length: w * h }, (_, i) => { const x = i % w, y = Math.floor(i / w); return inside(x, y, 11) && y < sill - 7 && Math.abs(x - mid) > 2 && (y < bar - 1 || y > bar + 2) ? 1 : 0; });
  return { art: lit, way, pane, torch: [mid - half - 46, Math.round(h * 0.36)] };
}

/** Ślady na śniegu od lasu aż do u i ktoś, kto je zostawia. pose: 'left', 'right' albo 'up'. */
export function drawStray(s, { way, pane }, u, pose) {
  const put = (x, y, c) => { if (pane[y * s.w + x]) s.set(x, y, c); };
  for (let v = 0, i = 0; v < u; v += 0.03, i++) { const [x, y] = way(v), side = i % 2 ? 1 : -2; put(x + side, y, 'b1'); put(x + side + 1, y, 'b1'); if (v > 0.25) { put(x + side, y - 1, 'b2'); put(x + side + 1, y - 1, 'b2'); } }
  const [x, y] = way(u), art = TINY[pose];
  for (let j = -1; j < 2; j++) for (let i = -6; i < 7; i++) if (dither(x + i, y + j, 0.8 - Math.abs(i) / 9)) put(x + i, y + j, 'b1');
  for (let j = 0; j < art.h; j++) for (let i = 0; i < art.w; i++) { const c = art.get(i, j); if (c && pane[(y - art.h + 1 + j) * s.w + x - 4 + i]) s.px[(y - art.h + 1 + j) * s.w + x - 4 + i] = c; }
}
