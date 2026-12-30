/*
 * Trzy przygody na kole. Każda rozgrywa się na gobelinie, który rozwija się nad stołem: turniej rycerski, skarbiec z pięcioma
 * skrzyniami i smok na górze złota. Tło jest wyszyte raz, a to, co się rusza, rysuje się na wierzchu.
 */
import { HOARD, JOUST } from '../../game/fortune/wheel.js';
import { DARKER } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { stones } from '../castle.js';
import { hoard } from '../crypt.js';
import { royal10, small7 } from '../font.js';
import { cached } from '../ui.js';

/** Szerokość haftowanej ramki i wysokość paska z napisem na górze. */
export const HEM = 6;
const CAPTION = 14;

/* ---------- gobelin ---------- */

/** Gobelin z wyszytym tłem. Pod dolną krawędzią wiszą jeszcze frędzle. */
export function tapestry(kind, w, h) {
  return cached(`tapestry|${kind}|${w}|${h}`, () => {
    const s = new Surface(w, h + 6), inner = new Surface(w - HEM * 2, h - HEM * 2);
    for (let x = 1; x < w - 1; x++) { const long = x % 4 === 3 ? 0 : 5 - (x % 8 > 3 ? 1 : 0); s.rect(x, h - 1, 1, long + 1, x % 4 === 1 ? 'g4' : 'g2'); }
    s.rect(0, 0, w, h, 'n0').rect(1, 1, w - 2, h - 2, 'r2');
    // ramka: romby złotą nicią
    for (let i = 0; i < w; i++) for (const y of [3, h - 4]) { const k = i % 8; if (k < 5) s.rect(i, y - (k === 2 ? 1 : 0), 1, k === 2 ? 3 : 1, k === 2 ? 'g4' : 'g2'); }
    for (let i = 0; i < h; i++) for (const x of [3, w - 4]) { const k = i % 8; if (k < 5) s.rect(x - (k === 2 ? 1 : 0), i, k === 2 ? 3 : 1, 1, k === 2 ? 'g4' : 'g2'); }
    SCENES[kind](inner, inner.w, inner.h);
    inner.rect(0, 0, inner.w, CAPTION, 'n1').rect(0, CAPTION, inner.w, 1, 'g2');
    return s.rect(HEM - 1, HEM - 1, inner.w + 2, inner.h + 2, 'n0').blit(inner, HEM, HEM);
  });
}

/** Rozwijanie: u od 0 do 1. */
export function unroll(s, x, y, art, u) {
  const { w, h } = art, long = Math.round(h * u);
  if (u > 0) {
    s.shadow(art, x + 3, y + 4, { clip: [0, y, s.w, long] }).blit(art, x, y, { clip: [x, y, w, long] });
    if (u < 1) { const r = 5 + Math.round(5 * (1 - u)), top = y + long - 2; s.rect(x - 1, top, w + 2, r * 2, 'n0').rect(x, top + 1, w, r * 2 - 2, 'r1').rect(x, top + 2, w, Math.max(1, r - 2), 'r2').rect(x, top + 3, w, 2, 'r3').rect(x, top + r, w, 1, 'g2'); }
  }
  // drążek z gałkami
  s.rect(x - 4, y - 4, w + 8, 6, 'n0').rect(x - 3, y - 3, w + 6, 4, 'w3').rect(x - 3, y - 3, w + 6, 1, 'w5').rect(x - 3, y, w + 6, 1, 'w2');
  for (const cx of [x - 6, x + w + 5]) s.ellipse(cx, y - 1, 4.4, 4.4, 'n0').ellipse(cx, y - 1, 3.2, 3.2, 'g3').set(cx - 1, y - 2, 'g5').set(cx + 1, y + 1, 'g1');
}

/** Drabinka wygranych: tabliczki w rzędzie, on: która się świeci. */
export function ladder(s, cx, y, prizes, on, { time = 0, done = false } = {}) {
  const w = 25, x = Math.round(cx - (prizes.length * (w + 2) - 2) / 2);
  prizes.forEach((prize, i) => {
    const px = x + i * (w + 2), now = i === on, blink = now && done && time % 0.4 < 0.2;
    s.panel(px, y, w, 13, 'n0', 1).panel(px + 1, y + 1, w - 2, 11, now ? (blink ? 'g5' : 'g3') : i < on ? 'g1' : 'n2', 1);
    if (now) s.rect(px + 2, y + 1, w - 4, 1, 'g5');
    small7.center(s, `${prize}:1`, px + w / 2 + 0.5, y + 3, now ? 'n0' : i < on ? 'g3' : 'i1');
  });
}

/* ---------- turniej ---------- */

/** Namiot turniejowy w paski. */
function tent(s, x, y, ramp) {
  const w = 34, h = 34;
  s.poly([[x + w / 2, y], [x + w + 2, y + 15], [x + w - 1, y + 17], [x + w + 1, y + h], [x - 1, y + h], [x + 1, y + 17], [x - 2, y + 15]], 'n0');
  for (let py = y + 1; py < y + h; py++) {
    const roof = py < y + 16, half = roof ? ((py - y) / 15) * (w / 2) : w / 2 - 1 + (py - y - 16) * 0.08;
    for (let px = Math.ceil(x + w / 2 - half); px < x + w / 2 + half; px++) {
      const u = (px - (x + w / 2)) / half, band = Math.floor((u + 1) * 3.5) % 2;
      s.set(px, py, band ? (u < 0.4 ? `${ramp}2` : `${ramp}1`) : u < 0.4 ? 'i2' : 'i1');
    }
  }
  s.rect(x, y + 15, w, 2, 'g2').rect(x, y + 15, w, 1, 'g3').poly([[x + w / 2, y + 19], [x + w / 2 + 5, y + h], [x + w / 2 - 5, y + h]], 'n0');
  s.line(x + w / 2, y - 6, x + w / 2, y, 'n0').poly([[x + w / 2 + 1, y - 6], [x + w / 2 + 9, y - 4], [x + w / 2 + 1, y - 1]], `${ramp}3`);
}

const GROUND = 20;
const SCENES = {
  joust(s, w, h) {
    const floor = h - GROUND;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) s.set(x, y, y > floor - 12 ? 'b2' : dither(x, y, (y - 20) / (floor - 30)) ? 'b2' : 'b1');
    // haftowane gwiazdki i zamek w oddali
    for (let i = 0; i < 26; i++) { const x = (i * 53) % w, y = 20 + ((i * 29) % (floor - 42)); s.set(x, y, 'g3').set(x - 1, y, 'g1').set(x + 1, y, 'g1').set(x, y - 1, 'g1').set(x, y + 1, 'g1'); }
    const mid = Math.round(w / 2), stone = (x, y, tw, th) => { s.rect(x, y, tw, th, 'n3').rect(x, y, 1, th, 'n4'); for (let i = 0; i < tw; i += 4) s.rect(x + i, y - 2, 2, 2, 'n3'); };
    stone(mid - 26, floor - 26, 52, 26);
    for (const [x, top] of [[-34, 38], [-10, 46], [12, 40], [28, 34]]) stone(mid + x, floor - top, 9, top);
    for (const [x, y] of [[-31, 30], [-7, 38], [-7, 28], [15, 32], [31, 26], [2, 14]]) s.rect(mid + x, floor - y, 2, 3, 'g3');
    tent(s, 8, floor - 32, 'r');
    tent(s, w - 42, floor - 32, 'b');
    // łąka
    s.rect(0, floor, w, GROUND, 'e3').rect(0, floor, w, 1, 'e5').rect(0, floor + 1, w, 2, 'e4');
    for (let i = 0; i < w / 3; i++) { const x = (i * 37) % w, y = floor + 4 + ((i * 13) % (GROUND - 5)); s.set(x, y, 'e4').set(x + 1, y - 1, 'e5'); if (i % 6 === 0) s.set(x, y - 2, ['i4', 'r4', 'g4'][i % 3]); }
  },
  vault(s, w, h) {
    stones(s, 0, 0, w, h, { seed: 8, tone: 2, block: [19, 10] });
    const floor = h - 13, gap = w / 5;
    for (let i = 0; i < 5; i++) { // wnęka z cokołem na każdą skrzynię
      const cx = Math.round(gap * (i + 0.5)), r = Math.min(23, Math.floor(gap / 2) - 2), top = 44;
      s.ellipse(cx, top, r + 2, r, 'n4').rect(cx - r - 2, top, r * 2 + 5, floor - top, 'n4').ellipse(cx, top, r, r - 2, 'n0').rect(cx - r, top, r * 2 + 1, floor - top, 'n0');
      for (let y = top - 14; y < floor; y++) for (let x = cx - r + 2; x < cx + r - 1; x++) if (s.get(x, y) && Math.hypot((x - cx) / r, Math.min(0, (y - top) / (r - 2))) < 0.9 && dither(x, y, (y - top + 14) / 90)) s.set(x, y, 'n1');
      s.rect(cx - 21, floor - 5, 43, 6, 'n0').rect(cx - 20, floor - 4, 41, 5, 'n3').rect(cx - 20, floor - 4, 41, 1, 'n5');
    }
    s.rect(0, floor + 1, w, h - floor, 'n1').rect(0, floor + 1, w, 1, 'n3');
    for (let i = 0; i < 5; i++) hoard(s, gap * i - 16, gap * i + 16, gap * i, 7 + (i % 2) * 3, h, { seed: 3 + i, finds: 1 });
    hoard(s, w - 16, w + 16, w, 10, h, { seed: 12, finds: 1 });
  },
  dragon(s, w, h) {
    // jaskinia: ciemność i sople
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - w * 0.5) / (w * 0.6), (y - h * 0.7) / (h * 0.72)); s.set(x, y, dither(x, y, 1.25 - d * 1.25) ? 'r1' : 'n1'); }
    for (let i = 0; i < 17; i++) { const x = (i / 16) * w, long = 10 + ((i * 7) % 5) * 5, wide = 5 + (i % 3) * 2; s.poly([[x - wide, 14], [x + wide, 14], [x + 1, 14 + long], [x, 14 + long]], 'n0').poly([[x - wide + 2, 14], [x, 14], [x, 10 + long]], 'n2'); }
    s.poly([[0, 14], [16, 14], [9, h * 0.45], [13, h * 0.7], [0, h]], 'n0').poly([[w, 14], [w - 18, 14], [w - 8, h * 0.4], [w - 14, h * 0.72], [w, h]], 'n0');
    hoard(s, -30, w * 0.62, w * 0.3, 34, h, { seed: 4 });
    hoard(s, w * 0.36, w + 30, w * 0.74, 38, h, { seed: 6 });
    hoard(s, -20, w + 20, w * 0.5, 22, h, { seed: 11, finds: 3 });
  },
};

const RIDER = { r: { cloth: ['r1', 'r2', 'r3', 'r4'], coat: ['i1', 'i2', 'i3'], mane: 'i4', lance: 'r3' }, b: { cloth: ['b1', 'b2', 'b3', 'b4'], coat: ['w2', 'w3', 'w4'], mane: 'w1', lance: 'b3' } };
/** Nogi konia: [x przy brzuchu, x kopyta, y kopyta] dla stania i dwóch klatek galopu. */
const LEGS = [
  [[15, 14, 47], [21, 21, 47], [36, 36, 47], [41, 42, 47]],
  [[15, 5, 44], [21, 13, 47], [36, 46, 46], [41, 52, 42]],
  [[15, 21, 46], [21, 27, 43], [36, 30, 44], [41, 36, 47]],
];
export const RIDER_W = 64, RIDER_H = 50;
/** Koń w kropierzu, przodem w prawo. gait: 0 stoi, 1 i 2 to galop, rider: czy ktoś na nim siedzi, sway: o ile odchyla się do tyłu. */
function mount(ramp, gait, rider, sway) {
  return cached(`mount|${ramp}|${gait}|${rider}|${sway}`, () => {
    const { cloth, coat, mane } = RIDER[ramp], s = new Surface(RIDER_W, RIDER_H), at = (p) => p;
    LEGS[gait].forEach(([x, foot, y], i) => { const tone = coat[i % 2 ? 1 : 0], knee = (x + foot) / 2 + (gait ? (i < 2 ? -1 : 2) : 0); s.poly([[x - 2, 34], [x + 2, 34], [knee + 1.6, 40], [foot + 2, y], [foot - 1, y], [knee - 1.6, 40]], tone).rect(foot - 1, y - 1, 4, 2, 'n1'); });
    s.poly([[11, 22], [4, 22], [1, 29], [2, 37], [5, 31], [10, 28]], mane); // ogon
    s.ellipse(27, 28, 17, 8.4, coat[1]);
    // szyja i łeb
    s.poly([[34, 28], [38, 15], [44, 8], [50, 10], [48, 20], [43, 32]], coat[1]).poly([[44, 8], [51, 8], [60, 17], [59, 21], [54, 22], [47, 17]], coat[2]).poly([[45, 8], [47, 3], [49, 8]], coat[2]).rect(51, 12, 2, 2, 'n0').set(58, 18, 'n0');
    // kropierz: płachta z ząbkami, z kapturem na szyi
    s.poly([[11, 21], [36, 20], [40, 13], [46, 11], [47, 19], [45, 33], [47, 40], [9, 40], [10, 30]], cloth[1]).poly([[11, 21], [36, 20], [40, 13], [43, 12], [40, 22], [12, 26]], cloth[2]);
    for (let x = 9; x < 47; x++) { const low = 40 + (x % 6 < 3 ? x % 6 : 6 - (x % 6)); s.rect(x, 38, 1, low - 38, cloth[1]).set(x, low - 1, 'g3'); if (x % 12 < 1) s.rect(x + 3, 23, 1, 15, cloth[0]); }
    for (const [x, y] of [[16, 30], [28, 32], [40, 29]]) s.rect(x - 1, y, 3, 1, 'g4').rect(x, y - 1, 1, 3, 'g4');
    for (let i = 0; i < 4; i++) s.rect(39 + i * 1.6, 13 - i * 1.6, 2, 5, mane);
    if (rider) at(knight(s, ramp, -sway));
    return s.outlined('n0').crop(1, 1, RIDER_W, RIDER_H);
  });
}
/** Rycerz w siodle. */
function knight(s, ramp, lean) {
  const { cloth } = RIDER[ramp], x = 24 + lean;
  s.poly([[23, 20], [29, 20], [33, 30], [29, 33], [25, 30]], 'n4').rect(27, 31, 6, 3, 'n5'); // noga
  s.poly([[x - 6, 21], [x - 5, 10], [x + 5, 9], [x + 7, 21]], cloth[2]).poly([[x - 6, 21], [x - 5, 10], [x - 1, 10], [x - 1, 21]], cloth[1]).rect(x - 5, 19, 12, 2, 'g2');
  s.ellipse(x - 1, 12, 4, 3.4, 'n5').set(x - 2, 11, 'i2');
  const hx = x + lean * 0.4;
  s.panel(hx - 4, 0, 10, 10, 'n4', 2).rect(hx - 2, 1, 3, 8, 'n5').rect(hx, 4, 6, 2, 'n0').rect(hx + 1, 7, 4, 1, 'n3').rect(hx - 1, 0, 2, 4, 'g3');
  s.poly([[hx, 0], [hx - 4, -1], [hx - 10, 3], [hx - 12, 8], [hx - 7, 6], [hx - 4, 3]], cloth[3]).poly([[hx - 4, 1], [hx - 10, 4], [hx - 12, 8], [hx - 7, 6]], cloth[2]);
}
const SHIELD = (ramp) => cached(`shield|${ramp}`, () => { const { cloth } = RIDER[ramp]; return new Surface(13, 15).poly([[0, 0], [12, 0], [12, 8], [6, 14], [0, 8]], 'n0').poly([[1, 1], [11, 1], [11, 7], [6, 13], [1, 7]], 'g3').poly([[2, 2], [10, 2], [10, 7], [6, 11], [2, 7]], cloth[2]).rect(5, 3, 3, 7, 'g4').rect(3, 5, 7, 2, 'g4'); });
/**
 * Rycerz na koniu. (x, ground): środek konia i ziemia, right: czy jedzie w prawo, lance: 'up' w górę, 'down' do ataku, 'broken' złamana.
 */
export function drawRider(s, x, ground, ramp, { right = true, gait = 0, rider = true, sway = 0, lance = 'up', hop = 0 } = {}) {
  const art = mount(ramp, gait, rider, sway), left = Math.round(x - RIDER_W / 2), top = Math.round(ground - RIDER_H + 1 - hop), px = (dx) => (right ? left + dx : left + RIDER_W - 1 - dx);
  for (let i = -24; i < 24; i++) if (dither(Math.round(x + i), ground, 1 - Math.abs(i) / 26)) s.set(Math.round(x + i), ground, 'e1').set(Math.round(x + i), ground + 1, 'e2');
  s.blit(art, left, top, { flipX: !right });
  if (!rider) return;
  const { lance: paint } = RIDER[ramp], pole = (x0, y0, x1, y1) => {
    for (const dy of [-1, 2]) s.line(px(x0), top + y0 + dy, px(x1), top + y1 + dy, 'n0');
    s.line(px(x0), top + y0, px(x1), top + y1, 'i3').line(px(x0), top + y0 + 1, px(x1), top + y1 + 1, paint);
  };
  if (lance === 'up') { for (const dx of [-1, 2]) s.line(px(34 + dx), top + 22, px(37 + dx), top - 18, 'n0'); s.line(px(34), top + 22, px(37), top - 18, 'i3').line(px(35), top + 22, px(38), top - 18, paint).rect(px(37) - 1, top - 21, 3, 4, 'n5'); }
  if (lance === 'down') { pole(12, 18, 66, 14); s.rect(px(66) - 1, top + 13, 4, 3, 'n5').ellipse(px(30), top + 17, 2.5, 4, 'g3'); }
  if (lance === 'broken') { pole(12, 18, 42, 15); s.set(px(43), top + 14, 'i4').set(px(44), top + 16, 'i4').ellipse(px(30), top + 17, 2.5, 4, 'g3'); }
  s.blit(SHIELD(ramp), right ? left + 25 - sway : left + RIDER_W - 38 + sway, top + 11, { flipX: !right });
}
/** Ten, kto spadł: siedzi w trawie. u: jak wysoko jeszcze leci. */
export function drawFallen(s, x, ground, ramp, turn = 0) {
  const body = cached(`fallen|${ramp}`, () => { const c = new Surface(40, 36); knight(c.blit(new Surface(1, 1), 0, 0), ramp, 0); return c.outlined('n0').crop(8, 0, 34, 36); });
  const art = turn % 360 ? body.rotated(turn) : body;
  s.blit(art, Math.round(x - art.w / 2), Math.round(ground - art.h + 3));
}
/** Barierka między rycerzami. */
export function drawBarrier(s, x, y, w) {
  s.rect(x, y, w, 7, 'n0');
  for (let i = 0; i < w; i++) s.rect(x + i, y + 1, 1, 5, Math.floor((i + 400) / 9) % 2 ? 'i3' : 'r3').set(x + i, y + 5, Math.floor((i + 400) / 9) % 2 ? 'i2' : 'r2');
  for (let i = 10; i < w; i += 36) s.rect(x + i, y - 2, 4, 14, 'n0').rect(x + i + 1, y - 1, 2, 12, 'w4');
}

/* ---------- skarbiec ---------- */

export const COFFER_W = 38, COFFER_H = 40;
/** Skrzynia. open: od 0 do 1, prize: ile do jednego jest w środku, lit: w blasku, dim: w cieniu. */
export function drawCoffer(s, cx, base, { open = 0, prize = 0, hot = false, dim = false } = {}) {
  const lid = open <= 0 ? 0 : open < 0.5 ? 1 : 2, x = cx - 19, y = base - COFFER_H;
  const art = cached(`coffer|${lid}|${prize}|${hot}`, () => {
    const c = new Surface(COFFER_W, COFFER_H), wood = (bx, by, w, h) => { c.rect(bx, by, w, h, 'w3').rect(bx, by, w, 2, 'w5').rect(bx, by + h - 3, w, 3, 'w2'); for (let i = by + 5; i < by + h - 3; i += 5) c.rect(bx, i, w, 1, 'w2'); }, band = (bx, by, h) => c.rect(bx, by, 5, h, 'n0').rect(bx + 1, by, 3, h, 'g3').rect(bx + 1, by, 1, h, 'g5').rect(bx + 3, by, 1, h, 'g2');
    if (lid === 0) { c.panel(1, 11, 36, 14, 'n0', 4); wood(3, 13, 32, 10); c.rect(3, 13, 2, 2, 'n0').rect(33, 13, 2, 2, 'n0'); band(6, 12, 12); band(27, 12, 12); }
    if (lid === 1) { c.panel(1, 6, 36, 17, 'n0', 4); wood(3, 8, 32, 8); band(6, 7, 11); band(27, 7, 11); c.rect(3, 18, 32, 5, 'n1'); }
    if (lid === 2) { // wieko stoi, a w środku widać, co jest
      c.panel(1, 0, 36, 17, 'n0', 4).rect(3, 2, 32, 13, 'w2').rect(3, 2, 32, 2, 'w3').rect(5, 5, 28, 10, 'w1');
      band(6, 1, 15);
      band(27, 1, 15);
      c.rect(2, 16, 34, 9, 'n0');
      const high = prize >= 25 ? 17 : prize >= 10 ? 11 : prize >= 8 ? 8 : 4;
      hoard(c, 1, 37, 19, high, 26, { seed: prize + 2, finds: prize >= 10 ? 3 : 1 });
    }
    c.panel(1, 23, 36, 17, 'n0', 1);
    wood(3, 25, 32, 13);
    band(6, 24, 15);
    band(27, 24, 15);
    c.panel(15, 23, 8, 10, 'n0', 1).rect(16, 24, 6, 8, 'g3').rect(16, 24, 6, 1, 'g5').rect(18, 26, 2, 4, 'n0');
    if (hot) { const o = c.copy(); for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) if (!c.get(i, j) && (c.get(i - 1, j) || c.get(i + 1, j) || c.get(i, j - 1) || c.get(i, j + 1))) o.set(i, j, 'g5'); return o; }
    return c;
  });
  s.blit(art, x, y, { map: dim ? DARKER : null });
}

/* ---------- smok ---------- */

export const DRAGON_W = 150, DRAGON_H = 74;
/** Śpiący albo obudzony smok, zwinięty wokół własnego brzucha. breath: 0 albo 1, wake: 0 śpi, 1 uchyla oko, 2 patrzy. */
export function dragon(breath, wake) {
  return cached(`dragon|${breath}|${wake}`, () => {
    const s = new Surface(DRAGON_W, DRAGON_H), up = breath, spike = (x, y, a, long = 7) => s.poly([[x + Math.cos(a - 1.57) * 3.4, y + Math.sin(a - 1.57) * 3.4], [x + Math.cos(a) * long, y + Math.sin(a) * long], [x + Math.cos(a + 1.57) * 3.4, y + Math.sin(a + 1.57) * 3.4]], 'g3');
    // kolce wzdłuż grzbietu
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.04 + i * 0.088); spike(86 + Math.cos(a) * 46, 48 - up + Math.sin(a) * 29, a, 8); }
    // ogon oplata brzuch z prawej i wraca do przodu
    for (let i = 0; i <= 60; i++) { const u = i / 60, a = -0.35 + u * 2.35, r = 11.5 * (1 - u) ** 0.8 + 1.6; s.ellipse(92 + Math.cos(a) * 46, 47 + Math.sin(a) * 20, r, r * 0.86, 'e2'); }
    for (let i = 0; i <= 60; i++) { const u = i / 60, a = -0.35 + u * 2.35, r = 11.5 * (1 - u) ** 0.8 + 0.6; s.ellipse(91.4 + Math.cos(a) * 46, 46 + Math.sin(a) * 20, r * 0.84, r * 0.7, 'e3'); }
    s.poly([[72, 66], [62, 58], [60, 70], [68, 72]], 'g3').poly([[70, 66], [63, 61], [62, 68]], 'g4');
    // cielsko
    s.ellipse(86, 48 - up, 46, 29, 'e2').ellipse(84, 46 - up, 44, 27, 'e3').ellipse(78, 38 - up, 32, 17, 'e4');
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46), x = Math.round(84 + Math.cos(a) * r * 38), y = Math.round(46 - up + Math.sin(a) * r * 22); s.rect(x, y, 3, 1, y < 38 ? 'e5' : 'e2').set(x + 1, y + 1, y < 38 ? 'e3' : 'e1'); }
    // złożone skrzydło
    const wing = [[74, 26 - up], [92, 12 - up], [118, 18 - up], [134, 40 - up], [121, 36 - up], [116, 50 - up], [104, 40 - up], [96, 52 - up], [88, 40 - up]];
    s.poly(wing.map(([x, y]) => [x, y + 2]), 'e1').poly(wing, 'e2');
    for (const [x, y] of [[134, 40], [116, 50], [96, 52]]) s.line(92, 13 - up, x, y - up, 'e4').line(93, 13 - up, x + 1, y - up, 'e1');
    s.line(74, 26 - up, 92, 12 - up, 'e5').line(92, 12 - up, 118, 18 - up, 'e5').line(118, 18 - up, 134, 40 - up, 'e4').rect(91, 9 - up, 3, 4, 'g4');
    // szyja schodzi w lewo do łba
    const rise = wake === 2 ? 16 : 0;
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = 62 - u * 30, y = 40 + Math.sin(u * 2.2) * 14 * (rise ? 0.2 : 1) - rise * u * 0.9; s.ellipse(x, y, 13 - u * 4, 12 - u * 3.5, 'e2'); }
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = 62 - u * 30, y = 39 + Math.sin(u * 2.2) * 14 * (rise ? 0.2 : 1) - rise * u * 0.9; s.ellipse(x - 0.6, y, 11 - u * 3.6, 10 - u * 3, 'e3').ellipse(x - 1, y - 3, 6 - u * 2, 4.4 - u, 'e4'); if (i % 9 === 4) spike(x + 1, y - 10 + u * 2, -1.35, 6); }
    // łapa
    s.ellipse(56, 66, 12, 6, 'e2').ellipse(55, 65, 10.6, 5, 'e3');
    for (const x of [45, 50, 55]) s.poly([[x, 66], [x + 3, 66], [x, 72]], 'i3');
    s.blit(head(wake), 0, 34 - rise);
    return s.outlined('n0').crop(1, 1, DRAGON_W, DRAGON_H);
  });
}
/** Łeb leżący na łapach, pyskiem w lewo. */
function head(wake) {
  const s = new Surface(52, 38);
  s.poly([[36, 13], [44, 2], [50, 0], [46, 10], [43, 17]], 'i2').poly([[36, 13], [44, 3], [47, 2], [42, 12]], 'i3').poly([[30, 12], [35, 3], [40, 1], [37, 11]], 'i1');
  s.poly([[2, 24], [8, 17], [20, 14], [28, 9], [40, 11], [47, 20], [44, 31], [32, 35], [10, 35], [2, 31]], 'e2');
  s.poly([[3, 23], [9, 17], [20, 14], [28, 9], [39, 11], [44, 19], [38, 27], [4, 28]], 'e3').poly([[8, 19], [20, 15], [28, 10], [37, 12], [32, 17], [20, 19], [9, 22]], 'e4');
  s.rect(3, 28, 34, 1, 'n0').rect(37, 27, 3, 1, 'n0').rect(40, 25, 2, 2, 'n0');
  for (let x = 6; x < 34; x += 6) s.poly([[x, 29], [x + 3, 29], [x + 1, 32]], 'i4');
  s.ellipse(7, 21, 1.6, 1.2, 'n0').set(8, 19, 'e5').set(9, 19, 'e5');
  if (wake === 0) s.rect(24, 19, 8, 1, 'n0').set(23, 18, 'n0').set(32, 18, 'n0').rect(24, 17, 8, 1, 'e2');
  if (wake === 1) s.rect(24, 18, 8, 3, 'n0').rect(25, 19, 6, 1, 'g4').rect(28, 19, 1, 1, 'n0').rect(23, 16, 10, 1, 'e2');
  if (wake === 2) s.panel(22, 14, 11, 8, 'n0', 2).panel(23, 15, 9, 6, 'g4', 2).rect(24, 15, 5, 2, 'g5').rect(26, 15, 2, 6, 'n0').poly([[20, 12], [34, 15], [34, 13], [22, 10]], 'e1');
  for (const [x, y] of [[36, 20], [39, 17], [14, 18], [17, 21]]) s.set(x, y, 'e5');
  return s;
}

/** Worek z łupem, coraz grubszy. */
export function drawSack(s, cx, base, step) {
  const art = cached(`sack|${step}`, () => {
    const r = 9 + step * 1.7, w = Math.ceil(r * 2 + 6), h = Math.ceil(r * 1.75 + 12), c = new Surface(w, h), mid = w / 2;
    c.ellipse(mid, h - r * 0.86 - 1, r, r * 0.88, 'w3').ellipse(mid - r * 0.25, h - r * 0.98 - 1, r * 0.66, r * 0.58, 'w4').ellipse(mid - r * 0.36, h - r * 1.16 - 1, r * 0.3, r * 0.24, 'w5');
    c.poly([[mid - 4, h - r * 1.6], [mid + 4, h - r * 1.6], [mid + 6, 2], [mid + 2, 4], [mid - 1, 1], [mid - 5, 3]], 'w3').rect(mid - 4, h - r * 1.6 - 2, 8, 2, 'r3');
    if (step) for (let i = 0; i < step + 1; i++) c.ellipse(mid - 3 + i * 1.7, 3 - (i % 2), 2, 2, 'g3').set(Math.round(mid - 4 + i * 1.7), 2 - (i % 2), 'g5');
    c.ellipse(mid + 1, h - r * 0.8, 4, 4, 'g2');
    small7.center(c, '1', mid + 1, h - r * 0.8 - 3, 'w1');
    return c.outlined('n0');
  });
  s.shadow(art, cx - art.w / 2 + 2, base - art.h + 2).blit(art, cx - art.w / 2, base - art.h + 1);
  return art;
}

/** Ręka złodzieja w skórzanej rękawicy, wysuwa się z dołu. full: czy wraca z garścią monet. */
export function drawThief(s, x, y, full) {
  const art = cached(`thief|${full}`, () => {
    const c = new Surface(24, 60);
    c.poly([[7, 60], [8, 22], [17, 22], [20, 60]], 'n3').poly([[7, 60], [8, 22], [11, 22], [11, 60]], 'n4').rect(6, 19, 13, 5, 'w3').rect(6, 19, 13, 1, 'w5').rect(6, 23, 13, 1, 'w2');
    c.panel(6, 7, 13, 13, 'w3', 3).rect(7, 8, 5, 10, 'w4');
    for (const [fx, top] of [[5, 3], [9, 1], [13, 2], [17, 5]]) c.rect(fx, full ? top + 3 : top, 3, 8, 'w4').rect(fx + 2, full ? top + 3 : top, 1, 8, 'w2');
    if (full) for (const [gx, gy] of [[7, 5], [11, 3], [15, 5], [9, 7], [13, 7]]) c.ellipse(gx, gy, 2.6, 2.4, 'g3').set(gx - 1, gy - 1, 'g5');
    return c.outlined('n0');
  });
  s.blit(art, Math.round(x - 12), Math.round(y));
}

/** Napis na pasku gobelinu. */
export function caption(s, x, y, w, text) {
  const font = royal10.measure(text) <= w - 8 ? royal10 : small7;
  font.center(s, text, x + w / 2, y + (font === royal10 ? 3 : 4), 'g4');
}
export { CAPTION, GROUND, HOARD, JOUST };
