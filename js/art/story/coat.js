/* Płaszcze: na haku przy drzwiach, mały wieszak do sali i ktoś w takim samym płaszczu, widziany z tyłu. */
import { DARKER, remap } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { random } from '../room.js';

/** Stary płaszcz spłowiał, ale krój ma dokładnie ten sam. */
const FADED = remap({ n5: 'i0', n4: 'n3', n3: 'n2', n2: 'n1', i1: 'i0', g3: 'g1' });

/** Płaszcz z kapturem na haku, 27x58. age: 0 to ten świeżo wysuszony, a im więcej, tym starszy, z łatami i dziurami. */
export function coat(age = 0) {
  const w = 27, h = 58, s = new Surface(w, h), mid = 13, rnd = random(40 + age);
  s.poly([[mid - 2, 5], [mid + 3, 5], [mid + 9, 14], [mid + 12, 34], [mid + 11, h - 3], [mid + 5, h - 1], [mid, h - 3], [mid - 6, h - 1], [mid - 11, h - 3], [mid - 11, 34], [mid - 8, 14]], 'n3');
  for (let y = 5; y < h; y++) for (let x = 0; x < w; x++) {
    if (!s.get(x, y)) continue;
    const fold = Math.sin(x * 0.95 + Math.sin(y * 0.09) * 1.2);
    s.set(x, y, fold > 0.55 ? 'n5' : fold > 0.1 ? 'n4' : fold < -0.7 ? 'n2' : dither(x, y, 0.4) ? 'n4' : 'n3');
  }
  // kaptur zwisa do przodu, pod nim spinka, a środkiem idzie zapięcie
  s.poly([[mid - 3, 3], [mid + 3, 3], [mid + 7, 12], [mid + 5, 19], [mid, 23], [mid - 5, 19], [mid - 7, 12]], 'n0').poly([[mid - 2, 4], [mid + 3, 4], [mid + 6, 12], [mid + 4, 18], [mid, 21], [mid - 4, 18], [mid - 6, 12]], 'n4');
  s.poly([[mid - 3, 9], [mid + 4, 9], [mid + 4, 15], [mid, 19], [mid - 3, 15]], 'n1').line(mid - 5, 10, mid - 3, 6, 'n5').line(mid - 4, 17, mid, 21, 'i1').line(mid + 4, 17, mid, 21, 'i0');
  for (let y = 24; y < h - 4; y++) s.set(mid, y, 'n1');
  s.rect(mid - 1, 23, 3, 3, 'n0').rect(mid - 1, 23, 2, 2, 'g3');
  for (const x of [mid - 5, mid + 5]) s.rect(x, 21, 1, 7, 'i0').rect(x, 28, 1, 3, 'w3');
  if (!age) return s.outlined('n0');
  const old = s.recolored(FADED);
  for (let i = 0; i < 1 + age; i++) { const x = 5 + rnd() * 15, y = 28 + rnd() * 22; if (old.get(x, y)) { old.panel(x, y, 5, 5, 'n1', 1).panel(x, y, 4, 4, ['i0', 'n4', 'w2'][i % 3], 1); for (const [dx, dy] of [[-1, 1], [5, 3], [2, -1]]) if (old.get(x + dx, y + dy)) old.set(x + dx, y + dy, 'i1'); } }
  for (let x = 0; x < w; x++) for (let y = h - 1, bite = Math.floor(rnd() * (2 + age)); y > h - 9 && bite > 0; y--) if (old.get(x, y)) { old.set(x, y, 0); bite--; }
  return old.outlined('n0');
}

/** Deska z żelaznymi hakami, a na niej płaszcze: pierwszy jest twój. Zwraca { art, spots } z lewymi górnymi rogami płaszczy. */
export function hooks(count, gap = 21) {
  const w = count * gap + 14, s = new Surface(w, 72), spots = [];
  s.rect(0, 2, w, 8, 'n0').rect(1, 3, w - 2, 6, 'w2').rect(1, 3, w - 2, 1, 'w4').rect(1, 8, w - 2, 1, 'w1');
  for (let i = 0; i < count; i++) { const x = 13 + i * gap; s.rect(x, 5, 4, 7, 'n0').rect(x + 1, 5, 2, 6, 'n4').set(x + 1, 5, 'n5'); spots.push([x - 12, 7]); }
  return { art: s, spots };
}

/** Wieszak do sali, 26x46: z daleka widać tylko tyle, że coś na nim wisi. */
export function rack(count) {
  const s = new Surface(14 + count * 6, 47);
  s.rect(s.w - 5, 2, 3, 43, 'n0').rect(s.w - 4, 3, 1, 41, 'w3').rect(s.w - 9, 43, 9, 3, 'n0').rect(s.w - 8, 43, 7, 1, 'w3').rect(1, 5, s.w - 3, 3, 'n0').rect(2, 6, s.w - 5, 1, 'w4');
  for (let i = count - 1; i >= 0; i--) {
    const x = 2 + i * 6, one = new Surface(12, 33);
    one.poly([[4, 0], [8, 0], [11, 7], [11, 31], [6, 32], [1, 31], [1, 7]], i ? 'n2' : 'n3');
    for (let y = 2; y < 32; y++) for (const [dx, c] of [[3, i ? 'n3' : 'n5'], [6, i ? 'n1' : 'n2'], [9, i ? 'n2' : 'n4']]) if (one.get(dx, y)) one.set(dx, y, c);
    one.poly([[4, 0], [8, 0], [9, 6], [6, 11], [3, 6]], i ? 'n3' : 'n4').poly([[5, 3], [7, 3], [7, 6], [6, 8], [5, 6]], 'n0');
    s.blit(one.outlined('n0'), x - 1, 7);
  }
  return s;
}

const CLOTH = ['n1', 'n3', 'n4', 'n5'];
/** Ktoś w szarym płaszczu, z tyłu. pose: 'walk0', 'walk1', 'knock' albo 'down', gdy leży w śniegu. Rysunek ma 34x58, a leżący 62x22. */
export function wanderer(pose) {
  if (pose === 'down') {
    const s = new Surface(62, 22);
    // buty, płaszcz rozlany po śniegu, wyciągnięty rękaw i kaptur szpicem do przodu, twarzą w zaspie
    s.rect(54, 12, 7, 4, 'n1').rect(52, 16, 8, 4, 'n1').rect(54, 12, 7, 1, 'n3');
    s.poly([[14, 9], [22, 5], [33, 6], [45, 10], [55, 13], [57, 20], [12, 21]], CLOTH[1]);
    for (let y = 4; y < 22; y++) for (let x = 0; x < 57; x++) if (s.get(x, y)) { const fold = Math.sin(y * 0.95 - x * 0.09 + Math.sin(x * 0.12) * 1.4); s.set(x, y, y > 18 || fold < -0.62 ? CLOTH[0] : fold > 0.5 && y < 14 ? CLOTH[3] : fold > 0 ? CLOTH[2] : CLOTH[1]); }
    s.poly([[20, 14], [26, 18], [8, 21], [2, 21], [3, 18]], CLOTH[2]).line(5, 18, 20, 14, CLOTH[3]);
    s.poly([[1, 12], [8, 5], [16, 3], [22, 7], [21, 16], [12, 19], [5, 17]], CLOTH[1]).poly([[3, 11], [9, 6], [16, 4], [20, 8], [13, 11]], CLOTH[2]).line(9, 6, 16, 4, CLOTH[3]).line(12, 18, 18, 9, CLOTH[0]).poly([[2, 14], [8, 13], [10, 18], [5, 17]], 'n0');
    for (const [x, y, wide] of [[9, 4, 8], [22, 5, 9], [33, 6, 7], [43, 9, 6]]) s.rect(x, y, wide, 1, 'i4').rect(x + 1, y + 1, wide - 1, 1, 'b4');
    // zaspa podchodzi pod sam płaszcz
    for (let x = 0; x < 58; x++) { const high = 1.6 + Math.sin(x * 0.31) * 1.2; for (let j = 0; j < high; j++) s.set(x, 21 - j, j > high - 1.4 ? 'i4' : 'b4'); }
    return s.outlined('n0');
  }
  const s = new Surface(34, 58), mid = 16, step = pose === 'walk1' ? 1 : pose === 'walk0' ? -1 : 0;
  s.rect(mid - 6, 52 - (step < 0 ? 2 : 0), 5, 5, 'n1').rect(mid + 2, 52 - (step > 0 ? 2 : 0), 5, 5, 'n1');
  s.poly([[mid - 4, 14], [mid + 5, 14], [mid + 10, 24], [mid + 13 + step, 53], [mid + 5, 55], [mid - 4, 54], [mid - 12 + step, 53], [mid - 9, 24]], CLOTH[1]);
  if (pose === 'knock') s.poly([[mid + 5, 20], [mid + 14, 9], [mid + 17, 12], [mid + 10, 28]], CLOTH[1]).rect(mid + 14, 7, 4, 4, 'n4');
  s.ellipse(mid + 0.5, 10.5, 8, 9.5, CLOTH[1]).poly([[mid - 3, 2], [mid + 3, 0], [mid + 6, 5]], CLOTH[1]);
  for (let y = 0; y < 56; y++) for (let x = 0; x < 34; x++) {
    if (!s.get(x, y) || y > 54) continue;
    const u = (x - mid) / (y < 18 ? 8 : 11), fold = y > 22 ? Math.sin(x * 0.8 + step * 0.6) : 0;
    s.set(x, y, u < -0.45 || fold > 0.75 ? CLOTH[2] : u > 0.5 || fold < -0.8 ? CLOTH[0] : CLOTH[1]);
    if (u < -0.8) s.set(x, y, CLOTH[3]);
  }
  // śnieg na ramionach i kapturze
  for (const [x, y, wide] of [[mid - 3, 2, 6], [mid - 9, 23, 5], [mid + 5, 23, 4]]) s.rect(x, y, wide, 1, 'b4').rect(x + 1, y, wide - 2, 1, 'i4');
  return s.outlined('n0');
}

/** Cień leżącej postaci na śniegu. */
export const shade = (s, x, y, w) => { for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) if (dither(x + i, y + j, 0.7 - j * 0.15)) s.set(x + i, y + j, DARKER[s.get(x + i, y + j)]); return s; };
