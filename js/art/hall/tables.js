/*
 * Stoły widziane z daleka: blat, drewniany rant i zasłona w kolorze chorągwi, z nazwą gry na tabliczce.
 * Kształt mówi, co to za gra, jeszcze zanim przeczyta się napis.
 */
import { WHEEL, colorOf } from '../../game/roulette/wheel.js';
import { Surface } from '../../gfx/surface.js';
import { CHIPS } from '../chips.js';
import { small7 } from '../font.js';
import { crestMark } from '../castle.js';
import { pip } from '../suits.js';

/** Głębokość blatu, rant i zasłona. */
export const DEPTH = 27, RAIL = 4, SKIRT = 17;
export const TABLE_H = DEPTH + RAIL + SKIRT + 2;

const lens = (power) => (u) => (1 - Math.min(1, Math.abs(u)) ** power) ** (1 / power);
/** Górny i dolny brzeg blatu dla u od -1 do 1, w częściach głębokości. */
const SHAPES = {
  blackjack: (u) => [0.06, 0.06 + 0.94 * lens(2.3)(u)],
  roulette: (u) => { const r = lens(9)(u); return [0.5 - r / 2, 0.5 + r / 2]; },
  baccarat: (u) => { const r = lens(3.6)(u), notch = Math.max(0, 1 - (u / 0.24) ** 2) * 0.12; return [0.5 - r / 2 + notch, 0.5 + r / 2]; },
  holdem: (u) => { const r = lens(2.5)(u); return [0.5 - r / 2, 0.5 + r / 2]; },
};
const CREST = { blackjack: 'spade', roulette: 'wheel', baccarat: 'diamond', holdem: 'club' };
const CLOTH = { blackjack: ['r0', 'r1', 'r2', 'r3'], roulette: ['w0', 'g0', 'g1', 'g2'], baccarat: ['b0', 'b1', 'b2', 'b3'], holdem: ['n0', 'n2', 'n3', 'n4'] };
const RIM = ['w5', 'w4', 'w3', 'w1'];

/** Stosik żetonów wielkości paznokcia. (x, y): lewy górny róg najniższego żetonu. */
function heap(s, x, y, kinds) {
  const top = y - (kinds.length - 1) * 2;
  s.rect(x + 1, y + 4, 8, 1, 'e1').rect(x + 1, top - 1, 6, 1, 'n0').rect(x, top, 8, y - top + 3, 'n0').rect(x + 1, y + 3, 6, 1, 'n0');
  kinds.forEach((kind, i) => { const { edge, dark, spot } = CHIPS[kind], at = y - i * 2 + 1; s.rect(x + 1, at, 6, 1, edge).rect(x + 1, at + 1, 6, 1, dark).rect(x + (i % 2 ? 2 : 4), at, 2, 1, spot); });
  return s.rect(x + 1, top, 6, 1, CHIPS[kinds.at(-1)].light).rect(x + 2, top, 4, 1, CHIPS[kinds.at(-1)].edge);
}

/** Karta wielkości paznokcia, leżąca na suknie: 9x11. */
export function card(s, x, y, suit = null) {
  s.rect(x, y + 1, 9, 11, 'e1').rect(x, y, 9, 10, 'n0').rect(x + 1, y, 7, 9, suit ? 'i3' : 'i2');
  if (!suit) { s.rect(x + 2, y + 1, 5, 7, 'r2').set(x + 4, y + 4, 'g3').set(x + 3, y + 3, 'r3').set(x + 5, y + 5, 'r3'); return s; }
  const ink = suit === 'heart' || suit === 'diamond' ? 'r3' : 'n2';
  return s.set(x + 2, y + 1, ink).blit(pip(suit, ink).crop(1, 1, 5, 6), x + 2, y + 2);
}


/** Od tej szerokości na stole mieści się wszystko. */
export const SLIM = 124;
const PRINT = {
  blackjack(s, w, mid) {
    // łuk z zasadami i pięć pól na stawki
    for (let x = 0; x < w; x++) { const u = (x - mid) / mid, y = 4 + 11 * lens(2.1)(u * 1.06); if (Math.abs(u) < 0.86 && y > 4) s.set(x, Math.round(y), 'e5'); }
    [-0.62, -0.33, 0, 0.33, 0.62].forEach((u) => { const x = Math.round(mid + u * mid), y = Math.round(3 + 15.5 * lens(2.1)(u)); s.panel(x - 6, y, 13, 6, 'e5', 1).panel(x - 5, y + 1, 11, 4, 'e3', 1); });
    // korytko z żetonami krupiera
    s.rect(mid - 17, 2, 35, 4, 'n0').rect(mid - 16, 2, 33, 3, 'w1');
    for (let i = 0; i < 8; i++) s.rect(mid - 15 + i * 4, 2, 3, 3, ['b3', 'r3', 'n4', 'g3', 'i2', 'g3', 'r3', 'b3'][i]).rect(mid - 15 + i * 4, 2, 1, 3, 'i3');
    card(s, mid - 22, 9, 'club');
    card(s, mid - 15, 10, 'heart');
    heap(s, mid + 13, 20, [1, 1, 2]);
    heap(s, mid - 38, 16, [0, 3]);
  },
  roulette(s, w, mid) {
    // siatka numerów po prawej, koło domalowuje się osobno, bo się kręci
    const cell = w < SLIM ? 4 : 5, x0 = Math.round(mid + mid * 0.86) - 12 * cell - (w < SLIM ? 2 : 7), y0 = 5;
    s.rect(x0 - 5, y0 - 1, 12 * cell + 6, 3 * 5 + 1, 'e5').panel(x0 - 5, y0, 5, 14, 'e4', 1);
    for (let col = 0; col < 12; col++) for (let row = 0; row < 3; row++) s.rect(x0 + col * cell, y0 + row * 5, cell - 1, 4, colorOf(col * 3 + 3 - row) === 'red' ? 'r3' : 'n1');
    for (let i = 0; i < 3; i++) s.rect(x0 + i * cell * 4, y0 + 15, cell * 4 - 1, 3, 'e2').rect(x0 + i * cell * 4, y0 + 18, cell * 4 - 1, 1, 'e5');
    heap(s, x0 + 12, y0 + 7, [1, 1]);
    heap(s, x0 + 38, y0 + 3, [2]);
    heap(s, x0 + 27, y0 + 13, [0, 0, 3]);
  },
  baccarat(s, w, mid) {
    // dwa pola na karty i łuk z miejscami graczy
    for (const [dx, ramp] of [[-31, 'b3'], [7, 'r4']]) s.rect(mid + dx, 6, 25, 1, ramp).rect(mid + dx, 18, 25, 1, ramp).rect(mid + dx, 6, 1, 13, ramp).rect(mid + dx + 24, 6, 1, 13, ramp);
    card(s, mid - 28, 7, 'spade');
    card(s, mid - 18, 7, 'diamond');
    card(s, mid + 10, 7, 'club');
    card(s, mid + 20, 7);
    for (let i = -4; i <= 4; i++) { const u = i / 5.2; s.panel(Math.round(mid + u * mid) - 3, Math.round(12 + 9.5 * lens(3)(u)), 6, 3, i % 2 ? 'e5' : 'e4', 1); }
    if (w >= SLIM) heap(s, mid - 45, 16, [3, 3, 3]);
    heap(s, mid + (w < SLIM ? 34 : 39), w < SLIM ? 14 : 17, [2, 1]);
    // skrzynka na osiem talii
    if (w >= SLIM) s.rect(mid + 34, 3, 13, 7, 'n0').rect(mid + 35, 3, 11, 5, 'w3').rect(mid + 35, 3, 11, 1, 'w5').rect(mid + 35, 5, 4, 3, 'i3');
  },
  holdem(s, w, mid) {
    for (let x = 0; x < w; x++) { const u = (x - mid) / mid, r = lens(2.5)(u * 1.16); if (Math.abs(u) < 0.85) s.set(x, Math.round(DEPTH / 2 - r * 9.5), 'e5').set(x, Math.round(DEPTH / 2 + r * 9.5), 'e5'); }
    ['heart', 'spade', 'diamond', null, null].forEach((suit, i) => card(s, mid - 26 + i * 11, 6, suit));
    heap(s, mid - 7, 20, [1, 2, 3]);
    heap(s, mid + 2, 21, [0, 1]);
    const side = w < SLIM ? 36 : 42;
    heap(s, mid - side, 14, [2, 2]);
    heap(s, mid + side - 4, 15, [1]);
  },
};

/** Ruletka z daleka: elipsa z kieszeniami. turn: obrót w radianach, ball: gdzie jest kulka. */
export function drawWheel(s, cx, cy, turn, ball = null, { rx = 20, ry = 10.5 } = {}) {
  s.ellipse(cx, cy + 2.4, rx + 2, ry + 2, 'n0').ellipse(cx, cy, rx + 2, ry + 2, 'n0').ellipse(cx, cy, rx + 1, ry + 1, 'w3').ellipse(cx, cy - 0.5, rx, ry, 'w4').ellipse(cx, cy + 0.3, rx - 1, ry - 0.8, 'w1');
  const count = WHEEL.length;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / (rx - 2), dy = (y - cy) / (ry - 1.6), d = Math.hypot(dx, dy);
      if (d > 1) continue;
      const pocket = Math.floor((((Math.atan2(dy, dx) - turn) / (Math.PI * 2)) % 1 + 1) % 1 * count), color = colorOf(WHEEL[pocket]);
      s.set(x, y, d > 0.6 ? { red: 'r3', black: 'n1', green: 'e4' }[color] : d > 0.52 ? 'g3' : d > 0.2 ? (dx + dy < -0.12 ? 'w4' : 'w2') : 'g4');
    }
  }
  s.rect(cx - 1, cy - 5, 2, 5, 'g3').set(cx - 1, cy - 5, 'g5');
  if (ball !== null) s.rect(Math.round(cx + Math.cos(ball) * (rx - 1.5)), Math.round(cy + Math.sin(ball) * (ry - 1)), 2, 2, 'i4');
  return s;
}

/** Stół do gry, w szerokości w i wysokości TABLE_H. label: nazwa na zasłonie. */
export function gameTable(kind, w, label) {
  const s = new Surface(w, TABLE_H), mid = (w - 1) / 2, shape = SHAPES[kind], cloth = CLOTH[kind];
  const felt = new Surface(w, TABLE_H);
  for (let x = 0; x < w; x++) {
    const [from, to] = shape((x - mid) / (mid + 0.5)), y0 = Math.round(from * DEPTH), y1 = Math.round(to * DEPTH);
    // fałdy zasłony; po bokach stół ucieka w tył, więc jest ciemniej
    const side = Math.abs(x - mid) / mid, fold = Math.sin(x * 0.62 + Math.sin(x * 0.17) * 1.5) - Math.max(0, side - 0.72) * 5, tone = cloth[fold > 0.75 ? 3 : fold > -0.35 ? 2 : fold > -1.6 ? 1 : 0];
    s.rect(x, y1 + RAIL, 1, SKIRT, tone).rect(x, y1 + RAIL, 1, 2, cloth[0]).set(x, y1 + RAIL + SKIRT - 3, 'g3').set(x, y1 + RAIL + SKIRT - 2, x & 1 ? 'g2' : 'g1').set(x, y1 + RAIL + SKIRT - 1, x & 1 ? 'g1' : 'n0');
    RIM.forEach((c, i) => s.set(x, y1 + i, c));
    s.rect(x, y0, 1, y1 - y0, 'w4');
    if (y1 - y0 > 5) { s.rect(x, y0 + 2, 1, y1 - y0 - 3, 'e3').set(x, y0 + 1, 'w2').set(x, y0 + 2, 'e1').set(x, y1 - 1, 'g2'); felt.rect(x, y0 + 3, 1, y1 - y0 - 4, 'e3'); }
  }
  // nadruk nie wychodzi poza sukno
  const print = felt.copy();
  PRINT[kind](print, w, Math.floor(mid));
  for (let i = 0; i < s.px.length; i++) if (felt.px[i]) s.px[i] = print.px[i];
  const out = s.outlined('n0');
  // tabliczka z nazwą, a po bokach znak stołu
  const bw = small7.measure(label) + 14, bx = Math.round((w + 2 - bw) / 2), by = DEPTH + RAIL + 4;
  out.shadow(new Surface(bw, 13, 'n0'), bx + 1, by + 1).panel(bx, by, bw, 13, 'n0', 2).panel(bx + 1, by + 1, bw - 2, 11, 'g2', 1).panel(bx + 1, by + 1, bw - 2, 1, 'g4', 0).panel(bx + 2, by + 2, bw - 4, 9, 'n1', 1);
  small7.center(out, label, (w + 2) / 2, by + 3, 'g4');
  const mark = crestMark(CREST[kind], 9);
  for (const x of [bx - 14, bx + bw + 5]) {
    const y = Math.round(shape((x + 4 - mid) / (mid + 0.5))[1] * DEPTH) + RAIL + 4;
    if (x > w * 0.1 && x < w * 0.84) out.shadow(mark, x + 1, y + 1).blit(mark, x, y);
  }
  return out;
}

