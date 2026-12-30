/* Bar, barman i to, przy czym stoi Bolec: lada z księgą gości i kufrem ze sklepikiem. */
import { Surface } from '../../gfx/surface.js';
import { DEALER_H, DEALER_W, drawEyes } from '../dealer.js';
import { small7 } from '../font.js';
import { random } from '../room.js';

const L = {
  k: 'n0', K: 'n1', N: 'n2', m: 'n3', M: 'n4', o: 'n5', w: 'w1', W: 'w2', x: 'w3', X: 'w4', z: 'w5', g: 'g1', G: 'g2', Y: 'g3', O: 'g4', q: 'g5',
  i: 'i1', I: 'i2', l: 'i3', L: 'i4', r: 'r1', R: 'r2', s: 'r3', S: 'r4', e: 'e2', E: 'e3', F: 'e4', f: 'e5', b: 'b1', B: 'b2', c: 'b3', C: 'b4',
};
const sprite = (rows) => Surface.from(rows, L);

/** Butelka: szkło w kolorze rampy, z etykietą albo bez. */
function bottle(s, x, base, h, ramp, label) {
  const top = base - h, neck = Math.round(h * 0.4);
  s.rect(x + 1, top, 3, neck, 'n0').rect(x, top + neck - 1, 5, h - neck + 1, 'n0');
  s.rect(x + 2, top + 1, 1, neck, `${ramp}4`).rect(x + 1, top + neck, 3, h - neck - 1, `${ramp}2`).rect(x + 1, top + neck, 1, h - neck - 1, `${ramp}4`).set(x + 2, top, 'g3');
  if (label) s.rect(x + 1, top + neck + 2, 3, 3, 'i2');
}

const KEG = sprite(`
....kkkkkkkkk....
..kkxXXzzXXxxkk..
.kxGGGGGGGGGGGxk.
.kXxWxxWxxWxxWxk.
kxXkkkkkkkkkkkWxk
kXkxXXXzXXXxxWkWk
kXkXxxWxxxWxxWkWk
kXkXxxWxkxWxxWkWk
kXkXxxWkOkWxxWkWk
kXkXxxWYYYWxxWkWk
kxkWxxWkGkWxxWkwk
.kXkkkkkGkkkkkwk.
.kxGGGGkkkGGGGwk.
..kkxWWWWWWWwkk..
....kkkkkkkkk....`);

/** Regał za barem: trzy półki butelek, kufle i beczki. */
export function shelves(s, x0, y0, w, h) {
  const rnd = random(31);
  s.rect(x0, y0, w, h, 'n0').rect(x0 + 1, y0 + 1, w - 2, h - 1, 'w1').rect(x0 + 3, y0 + 3, w - 6, h - 3, 'n1');
  s.rect(x0 + 1, y0 + 1, 2, h - 1, 'w3').rect(x0 + 1, y0 + 1, w - 2, 1, 'w4').rect(x0 + w - 3, y0 + 1, 2, h - 1, 'w2').rect(x0 + 1, y0 + 2, w - 2, 1, 'w2');
  for (let y = y0 + 17, row = 0; y < y0 + h; y += 16, row++) {
    s.rect(x0 + 3, y, w - 6, 3, 'n0').rect(x0 + 3, y, w - 6, 2, 'w3').rect(x0 + 3, y, w - 6, 1, 'w4');
    for (let x = x0 + 5; x < x0 + w - 8;) {
      const kind = rnd();
      if (kind < 0.16) { s.blit(MUG, x, y - 7); x += 9; } else if (kind < 0.24) x += 4; else { bottle(s, x, y, 9 + Math.floor(rnd() * 4), 'erbeg'[Math.floor(rnd() * 5)], rnd() < 0.4); x += 6; }
    }
  }
  return s;
}

const MUG = sprite(`
kkkkkk..
kMooMkkk
kMoMmk.k
kGYYGk.k
kMoMmkkk
kMoMmk..
kkkkkk..`);

/** Kufel w dłoni barmana. */
export const TANKARD = sprite(`
.kkkkkkkk...
kLLlLLlLLk..
kkkkkkkkkkkk
kXxWxXxWxkok
kYOYYOYYGk.k
kXxWxXxWxk.k
kXxWxXxWxk.k
kYOYYOYYGkkk
kXxWxXxWxkk.
kxWwxxWwxk..
.kkkkkkkk...`);

const MOUSTACHE = sprite(`
....kkkkk..kkkkk....
kk.kLLLLLkkLLLLLk.kk
kLkLLLLLLLLLLLLLLkLk
kLLLLLIILLLLIILLLLLk
.kIILIIiIIIIiIILIIk.
..kiiiikkkkkkiiiik..
...kkkk......kkkk...`);
const CLOTH = sprite(`
..kkkkk.
.klLLlIk
klLLLlIk
kLLlLlik
klLlLIk.
.klIIik.
..kkkk..`);

/** Barman: szeroki, łysy i wąsaty. (x, y): lewy górny róg pola DEALER_W na DEALER_H. rub: faza polerowania kufla. */
export function drawBarman(s, x, y, { eyes = 'calm', look = [0, 0], flicker = 0, clip = null, rub = 0 } = {}) {
  const at = { clip };
  s.blit(BARMAN[flicker % 3], x, y, at);
  drawEyes(s, x + 28, y + 19, { eyes, look, clip });
  s.blit(MOUSTACHE, x + 27, y + 25, at);
  // jedna ręka trzyma kufel, druga krąży ze ścierką
  const cx = x + 31, cy = y + 34, a = rub * Math.PI * 2;
  s.blit(TANKARD, cx, cy, at).blit(CLOTH, Math.round(cx + 1 + Math.cos(a) * 3), Math.round(cy + 1 + Math.sin(a) * 2), at);
}

const BARMAN = ['g2', 'g1', 'g2'].map((rim) => {
  const s = new Surface(DEALER_W, DEALER_H), mid = 36.5;
  s.poly([[4, 50], [6, 41], [13, 36], [25, 32], [48, 32], [60, 36], [67, 41], [69, 50]], 'n2');
  // koszula z podwiniętymi rękawami i skórzany fartuch
  s.poly([[24, 50], [26, 36], [47, 36], [49, 50]], 'w2').rect(27, 32, 3, 6, 'w3').rect(43, 32, 3, 6, 'w3').rect(26, 37, 21, 1, 'w3');
  s.ellipse(mid - 0.5, 19, 12.4, 13.5, 'n0').ellipse(23.5, 21, 2.6, 3.4, 'n0').ellipse(48.5, 21, 2.6, 3.4, 'n0');
  // ścierka na ramieniu
  s.poly([[52, 33], [58, 35], [60, 46], [53, 46]], 'i2').rect(54, 36, 1, 10, 'i1').rect(57, 38, 1, 7, 'i1').rect(53, 43, 6, 1, 'r3');
  const out = s.outlined('n0').crop(1, 1, DEALER_W, DEALER_H);
  for (let y = 0; y < DEALER_H; y++) {
    const row = [...Array(DEALER_W).keys()].filter((x) => s.get(x, y));
    if (row.length) for (const x of [row[0], row.at(-1)]) out.set(x, y, rim);
  }
  // blask świecy na łysinie
  out.set(31, 9, 'n3').set(32, 8, 'n3').set(33, 8, 'n4').set(34, 7, 'n4').set(30, 10, 'n3');
  return out;
});

/**
 * Bar jako dwa rysunki: tył (regał) i przód (lada). counter: na jakiej wysokości jest blat, licząc od góry regału.
 */
export function bar(w, h, counter, closed) {
  const back = shelves(new Surface(w, h), 5, 0, w - 10, counter + 4);
  const front = new Surface(w, h - counter), deep = h - counter;
  // blat
  front.panel(0, 0, w, 8, 'n0', 1).rect(1, 1, w - 2, 5, 'w3').rect(1, 1, w - 2, 1, 'w5').rect(1, 2, w - 2, 1, 'w4').rect(1, 5, w - 2, 1, 'g2');
  front.rect(3, 7, w - 6, deep - 7, 'n0').rect(4, 7, w - 8, deep - 9, 'w2').rect(4, 7, w - 8, 2, 'w0');
  for (let x = 4; x < w - 4; x += 12) front.rect(x, 9, 1, deep - 11, 'w0').rect(x + 1, 9, 1, deep - 11, 'w3');
  for (let x = 8; x < w - 12; x += 24) front.frame(x + 1, 11, 17, deep - 15, 'w1').rect(x + 2, 12, 15, 1, 'w3');
  front.rect(3, deep - 3, w - 6, 2, 'g1').rect(3, deep - 3, w - 6, 1, 'g2');
  // beczka, kran i czyste kufle na ladzie rysują się na tyle, żeby barman mógł je zasłonić
  back.blit(KEG, 8, counter - 14);
  // deska na łańcuszkach
  const bw = small7.measure(closed) + 12, bx = Math.round((w - bw) / 2), by = 11;
  front.line(bx + 5, 6, bx + 5, by, 'g3').line(bx + bw - 6, 6, bx + bw - 6, by, 'g3');
  front.panel(bx, by, bw, 13, 'n0', 2).panel(bx + 1, by + 1, bw - 2, 11, 'w4', 1).rect(bx + 2, by + 2, bw - 4, 9, 'w3').rect(bx + 2, by + 2, bw - 4, 1, 'w5').rect(bx + 4, by + 8, bw - 12, 1, 'w2');
  small7.center(front, closed, bx + bw / 2 + 0.5, by + 4, 'w1');
  small7.center(front, closed, bx + bw / 2 + 0.5, by + 3, 'g5');
  return { back, front };
}

/* ---------- lada Bolca ---------- */

/** Otwarta księga gości na pulpicie. */
export const BOOK = sprite(`
....kkkkkkkkk.kkkkkkkkk....
..kkLLLLLLLLLkLLLLLLLLLkk..
.kLLLiiiiiiLLkLLiiiiiLLLLk.
.kLLLLLLLLLLLkLLLLLLLLLLLk.
kLLLiiiiiiiLLkLLiiiisLLLLLk
kLLLLLLLLLLLLkLLLLLsSsLLLLk
kLLiiiiiiiiLLkLLiiiisiiLLLk
kLLLLLLLLLLLLkLLLLLLLLLLLLk
kllllllllllllklllllllllllkk
kRkkkkkkkkkkkkkkkkkkkkkkkRk
kRRRRRRRRRRRYORRRRRRRRRRRRk
.kkkkkkkkkkkkkkkkkkkkkkkkk.
......kxXXXXXXXXXXXxk......
......kwxxxxxxxxxxxwk......
.......kkkkkkkkkkkkk.......`);

/** Kufer ze sklepiku: spod wieka wystają kapelusz, talia kart i świecidełka. */
export const TRUNK = sprite(`
.........kkkkk.............
........kRRRRRk...kkkk.....
...kkk..kRRRRRk..kLlslk....
..kYOYk.kOOOOOk.kLlssslk...
.kOYcYOkkkkkkkkkklllslllk..
.kYcCcYkRRRRRRRkkllllllk.k.
kkkYcYkkkkkkkkkkkkkkkkkkkkk
kXzXXXXYOXXXXXXXXXXOYXXXXxk
kXxxxxxGYxxxxxxxxxxYGxxxxWk
kkkkkkkkkkkkOOOkkkkkkkkkkkk
kXxxxxxGYxxkYkGkxxxYGxxxxWk
kXxxxxxGYxxkGkGkxxxYGxxxxWk
kXxWWxxGYxWWkkkWxxxYGxWxxWk
kxWWWWWgGWWWWWWWWWWGgWWWWwk
kkkkkkkkkkkkkkkkkkkkkkkkkkk`);

/** Lada w rogu sali, za którą stoi Bolec. */
export function booth(w, h) {
  const s = new Surface(w, h);
  s.rect(0, 0, w, h, 'n0').rect(0, 1, w - 1, 4, 'w4').rect(0, 1, w - 1, 1, 'w5').rect(0, 4, w - 1, 1, 'g3').rect(0, 5, w - 1, 1, 'g1');
  s.rect(0, 7, w - 2, h - 7, 'w2').rect(0, 7, w - 2, 2, 'w0');
  for (let x = 5; x < w - 20; x += 30) s.frame(x, 11, 25, h - 6, 'w0').rect(x + 1, 12, 23, h - 8, 'w1').rect(x + 1, 12, 23, 1, 'w3');
  return s.rect(w - 3, 7, 1, h - 7, 'w3');
}
