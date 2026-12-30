/* Bar z bliska: ściana z beczkami, regał, lada, tablica ze zleceniami i napoje z karty. */
import { DARKER, LIGHTER } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { stones } from './castle.js';
import { small7 } from './font.js';
import { shelves } from './hall/bar.js';
import { pip } from './suits.js';
import { cached } from './ui.js';

const drawn = (paint) => { const s = new Surface(GLASS_W, GLASS_H); paint(s); return s; };
const L = {
  k: 'n0', K: 'n1', r: 'r1', 2: 'r2', R: 'r3', q: 'r4', p: 'r5', g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5', i: 'i2', I: 'i3', L: 'i4',
  d: 'n4', b: 'b2', B: 'b3', C: 'b4', w: 'w2', x: 'w3', X: 'w4', z: 'w5', e: 'e2', E: 'e3', F: 'e4', f: 'e5', n: 'n3', N: 'n4', o: 'n5',
};
const sprite = (rows) => Surface.from(rows, L);
export const GLASS_W = 17;
export const GLASS_H = 19;

/** Napoje z karty. Nazwy te same co w game/bar/drinks.js. */
const GLASSES = {
  royal: sprite(`
.....i.....i.....
....i.....i......
.....i.....i.....
..kkkkkkkkkkkkk..
.kOqRRqRRRRqR2Yk.
.kWkkkkkkkkkkkGk.
.kWWOYYYYYYYYGGk.
.kWOYYkRRRkYYGGk.
.kWOYYkqR2kYYGGk.
..kWOYYk2kYYGGk..
..kWOYYYkYYYGGk..
...kWOYYYYYGGk...
....kkWYYYGkk....
......kWYGk......
......kkWkk......
......kWYGk......
....kkWOYYGkk....
...kWOYYYYYGGk...
...kkkkkkkkkkk...`),
  shield: sprite(`
...kkkkkkkk......
..kLLILLLILk.....
.kLLLLLILLLLk....
.kLILLLLLLILkkkk.
.kkLLkkLLkLkkOYk.
.kzkkXXkkXkwkkkWk
.kOYYYYYYYYYGk.kY
.kzXXXXXXXXwwk.kY
.kzkkkkkkkkkwk.kY
.kzkCCCBBBbkwk.kY
.kzkCBWWBBbkwk.kY
.kzkCWWWWBbkwk.kY
.kzkkBWWBbkkwkkkG
.kzXkkBBbkkwwkYGk
.kOYYYkbkYYYGkkk.
.kzXXXXkXXXwwk...
.kzXXXXXXXXwwk...
.kxxxxxxxxxwwk...
..kkkkkkkkkkk....`),
  dragon: sprite(`
......kkkkk......
......kXxwk......
.....kkkkkkk.....
......kpikk......
......kLRrk......
......kiRrk......
.....kkRRrkk.....
...kkpqRRRRrkk...
..kpqRRRRRRR2rk..
..kqRRkkkkkRR2k..
.kpqRkWOkYWkR2rk.
.kqRkWOWkYYWk2rk.
.kqRkWWWkYYGk2rk.
.kpqRkWYkYGkR2rk.
..kqRRkkkkkR22k..
..kpqRRRRRR22rk..
...kkqRRRR22kk...
.....kkkkkkk.....
.................`),
  clover: sprite(`
......kkkkk......
......kXxwk......
.....kkkkkkk.....
......kLfEk......
......kLEek......
.....kkfEekk.....
....kLfEEEEek....
...kLfEEEEEEek...
..kLfEEkEkEEEek..
..kfEEkFkFkEEek..
.kLEEkFfFfFkEEek.
.kfEEEkFfFkEEEek.
.kfEEkFfFfFkEEek.
.kfEEEkFkFkEEEek.
.kfEEEEkfkEEEeek.
..kEEEEEFkEEeek..
..kkEEEEEEEeekk..
....kkkkkkkkk....
.................`),
  mead: sprite(`
.............kk..
............kOYk.
..........kkkYk..
.........kwWkk...
..kkkkkkkwXkkkk..
.kLLLLLLwXLLLLIk.
.kIiiiiiiiiiiiik.
..kkkkkkkkkkkkk..
..kOWWYYYYYYYGk..
.kOWYYYkkkYYYYGk.
.kWWYYkOOWkYYYGk.
.kWYYkOWWYGkYYGk.
.kWYYkWkWkGkYYGk.
.kWYYkWYYYGkYYGk.
.kWYYYkYYGkYYYGk.
.kWYYYYkkkYYYYGk.
..kWYYYYYYYYYGk..
..kkGGGGGGGGGkk..
....kkkkkkkkk....`),
  owl: sprite(`
......kkkkk......
......kXxwk......
......kkkkk......
......kBbbk......
.....kkkkkkk.....
...kkkCBBBbkkk...
..kCkkCBBBbkkbk..
..kCCCkBBbkbbbk..
.kCkkkkkbkkkkkbk.
.kkOOWkkkkOWWkbk.
.kkOkkWkkOkkWkbk.
.kkOkkWkkOkkWkbk.
.kCkWWkGYkWWkbbk.
.kCBkkBkYkBkkbbk.
.kCBBCBBkBCBBbbk.
.kCBCBBCBBCBCbbk.
..kCBBCBBCBBbbk..
..kkbbbbbbbbbkk..
....kkkkkkkkk....`),
  echo: sprite(`
.................
...kkkkkkkkkkk...
.p.kLoooooooNk.p.
p..kLNnnnnnnNk..p
p.pkLqqqqqqpNkp.p
p.pkqRRRRRRR2kp.p
p.pkqRpRRRRR2kp.p
p..kqRRRRRRR2k..p
.p.kqRRRRRRR2k.p.
....kqRRRRR2k....
.....k2RRR2k.....
......kkLkk......
.......kLk.......
.......kLk.......
.......kLk.......
......kkLkk......
....kkLLLLNkk....
...kLooooooNNk...
...kkkkkkkkkkk...`),
  moon: sprite(`
......kkkkk......
......kXxwk......
......kXwwk......
.....kkkkkkk.....
....kiIIiiidkkk..
.....kkkkkkk..dk.
....kNoNNNnnk.dk.
...kNoNNNNNnnkdk.
..kNoNNWNNNNnnkk.
..kNNNWNNNWNNnk..
..kNNWWNNNNNNnk..
..kNNWWNNNNNNnk..
..kNNWWWNNNWNnk..
..kNNNWWWWWNNnk..
..kNNNNWWWNNNnk..
..knNNNNNNNNnnk..
...knnnnnnnnnk...
....kkkkkkkkk....
.................`),
  water: sprite(`
.................
.................
.................
..kkkkkkkkkkkkk..
..kLoooooooooNk..
..kLNnnnnnnnnNk..
..kLNnnnnnnnnNk..
..kLCCCCCCCCCBk..
...kLBCBBBBCBk...
...kCLBBBBBBbk...
...kCLBCBBBBbk...
...kCLBBBBBBbk...
...kCBLBBBCBbk...
....kCBBBBBbk....
....kCBCBBBbk....
....kCBBBBBbk....
....kooNNNNnk....
....kkkkkkkkk....
.................`),
  round: sprite(`
.................
.....kkkkkk......
....kLLILLLk.....
....kLLLLILkkk...
....kXkLkLXk.k...
.kkkkkkkkkkkkkk..
kLLILLkOYkLLILLk.
kLLLLLkkkkLILLLkk
kXkLkXk.wkXkLkXkY
kOYYYGkkkkOYYYGkY
kzXXXwkYzkzXXXwkY
kzXXXwkkXkzXXXwkG
kOYYYGk.wkOYYYGkk
kxXXXwkkwkxXXXwk.
kkkkkkkkkkkkkkkk.
kzXXXXXXXXXXXXXwk
kwwwwwwwwwwwwwwwk
.kkkkkkkkkkkkkkk.
.................`),
};
export const glass = (id) => GLASSES[id];
/** Naczynie po wypitym napoju: samo szkło bez koloru. */
const EMPTY = new Uint8Array(LIGHTER.length).map((_, i) => DARKER[DARKER[i]]);

/** Napój na tacce w panelu, a pod nim cena albo dopisek. on: wybrany, gone: dziś już wypity, live: właśnie działa, far: za drogi. */
export function serving(id, w, h, { price = '', on = false, gone = false, live = false, far = false, hot = false } = {}) {
  return cached(`serving|${id}|${w}|${h}|${price}|${on}|${gone}|${live}|${far}|${hot}`, () => {
    const s = new Surface(w, h + 9), art = GLASSES[id], x = Math.round((w - GLASS_W) / 2), y = h - 3 - GLASS_H + (id === 'royal' || id === 'shield' ? 0 : 1);
    s.panel(0, 0, w, h, 'n0', 2).panel(1, 1, w - 2, h - 2, live ? 'e4' : on ? 'g5' : hot ? 'g4' : 'g2', 1).rect(2, 2, w - 4, h - 4, 'n2').rect(2, 2, w - 4, 1, 'n1');
    for (let j = 2; j < h - 5; j++) for (let i = 2; i < w - 2; i++) if (!gone && dither(i, j, 0.75 - Math.hypot(i - w / 2, j - h / 2) / (w * 0.42))) s.set(i, j, on || hot ? 'w2' : 'n3');
    s.rect(2, h - 5, w - 4, 3, 'w2').rect(2, h - 5, w - 4, 1, 'w4');
    s.blit(art, x, y, { map: gone ? EMPTY : null, clip: [2, 2, w - 4, h - 4] });
    if (on) s.frame(2, 2, w - 4, h - 4, 'g3');
    small7.center(s, price, w / 2, h + 2, live ? 'e5' : gone || far ? 'n5' : on ? 'g5' : 'g4');
    return s;
  });
}

/** Dno beczki z kranem, w której leżakuje wino. */
function barrel(r) {
  const s = new Surface(r * 2 + 3, r * 2 + 3), c = r + 1;
  s.ellipse(c, c, r + 1, r + 1, 'n0').ellipse(c, c, r, r, 'w2').ellipse(c, c, r - 1, r - 1, 'g1').ellipse(c, c, r - 2.6, r - 2.6, 'n0').ellipse(c, c, r - 3.5, r - 3.5, 'w3');
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d < r - 3.5) { if ((x - c + 40) % 7 === 3) s.set(x, y, 'w1'); else if (dither(x, y, 0.5 - (x + y - c * 2) / (r * 1.6))) s.set(x, y, 'w4'); } else if (d < r - 1 && d > r - 2.6 && x + y < c * 2 - r * 0.8) s.set(x, y, 'g3');
    }
  }
  s.rect(c - r + 5, c - 2, r * 2 - 9, 1, 'w1').rect(c - r + 5, c - 1, r * 2 - 9, 3, 'w5').rect(c - r + 5, c + 2, r * 2 - 9, 1, 'w1');
  return s.rect(c - 3, c + r - 11, 7, 5, 'n0').rect(c - 2, c + r - 10, 5, 3, 'g3').rect(c - 2, c + r - 10, 5, 1, 'g5').rect(c - 1, c + r - 14, 3, 4, 'g2').rect(c - 1, c + r - 6, 3, 3, 'g2');
}

/** Latarnia pod sufitem nad barmanem. Płomień dorysowuje scena w miejscu wick. */
export const LANTERN = sprite(`
.......kYk.......
.......kGk.......
.......kYk.......
.....kkkkkkk.....
....kWYYYYGGk....
...kWYYYYYGGGk...
..kWWYYYYYYGGGk..
.kkkkkkkkkkkkkkk.
.kOYkrrrrrrrkYGk.
.kOYkr22222rkYGk.
.kWYk2222222kYGk.
.kWYk2222222kYGk.
.kWYk2222222kYGk.
.kWYk2222222kYGk.
.kWYk2222222kYGk.
.kWYkr22222rkYGk.
.kWYkrrrrrrrkYGk.
.kkkkkkkkkkkkkkk.
..kWYYYYYYYYGGk..
...kkkkkkkkkkk...`);
export const WICK = [8, 14];

/** Ściana, beczki, regał i lada. at: miejsca z barLayout. */
export function tavern(s, { w, h }, { bar, host, joker, panelY }) {
  const { counter, shelf } = bar;
  stones(s, 0, 0, w, counter + 8, { seed: 21, tone: 3, block: [25, 13] });
  // beczki za plecami Bolca, jedna na drugiej
  const r = Math.min(27, Math.round((counter - 24) / 4)), big = barrel(r), step = r * 2 + 1, base = counter - r * 2 - 2, first = joker[0] - Math.round(step * 1.5);
  for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1]]) {
    const x = Math.round(first + i * step), y = Math.round(base - j * step * 0.87);
    s.shadow(big, x + 2, y + 2).blit(big, x, y);
  }
  // regał od beczek po sam brzeg
  const x0 = shelf, deep = shelves(new Surface(w - x0 + 6, counter + 10), 0, 0, w - x0 + 6, counter + 10);
  s.rect(x0 - 2, 0, 2, counter, 'n0').blit(deep, x0, -3, { map: DARKER });
  // lustro za barmanem, żeby jego kontur miał na czym się odcinać
  const mw = 62, mx = host - mw / 2, my = Math.max(20, counter - 60);
  s.panel(mx - 3, my - 3, mw + 6, counter - my + 6, 'n0', 4).panel(mx - 2, my - 2, mw + 4, counter - my + 6, 'g2', 4).panel(mx - 2, my - 2, mw + 3, counter - my + 6, 'g4', 4).panel(mx, my, mw, counter - my + 6, 'n1', 3);
  for (let y = my; y < counter; y++) for (let x = mx; x < mx + mw; x++) { const band = (x - mx) + (y - my); if (s.get(x, y) && band % 46 < 9 && band > 14 && dither(x, y, 0.4)) s.set(x, y, 'n2'); }
  // lada: blat i front w płycinach
  const front = counter + 9;
  s.rect(0, counter, w, panelY - counter, 'n0').rect(0, counter + 1, w, 6, 'w3').rect(0, counter + 1, w, 1, 'w5').rect(0, counter + 2, w, 1, 'w4').rect(0, counter + 6, w, 1, 'g2').rect(0, counter + 7, w, 1, 'n0');
  s.rect(0, front, w, panelY - front, 'w2').rect(0, front, w, 2, 'w0');
  for (let x = 0; x < w; x += 9) s.rect(x, front + 2, 1, panelY - front - 2, 'w1').rect(x + 1, front + 2, 1, panelY - front - 2, x % 27 ? 'w2' : 'w3');
  return s.rect(0, panelY - 3, w, 2, 'g1').rect(0, panelY - 3, w, 1, 'g2');
}

/** Czarna tablica w drewnianej ramie, na łańcuszkach z sufitu. rows: wysokości kresek między zleceniami. */
export function slate(w, h, title, rows) {
  return cached(`slate|${w}|${h}|${title}|${rows}`, () => {
    const s = new Surface(w, h);
    s.panel(0, 0, w, h, 'n0', 2).panel(1, 1, w - 2, h - 2, 'w3', 1).panel(1, 1, w - 2, h - 3, 'w4', 1).rect(3, 3, w - 6, h - 6, 'n0').rect(4, 4, w - 8, h - 8, 'n2');
    for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) if ((x * 7 + y * 3) % 31 < 3 && dither(x, y, 0.4)) s.set(x, y, 'n3');
    small7.center(s, title, w / 2 + 0.5, 7, 'g4');
    const half = small7.measure(title) / 2 + 6;
    for (const side of [-1, 1]) s.blit(pip(side < 0 ? 'spade' : 'heart', 'i2'), Math.round(w / 2 + side * (half + 5) - 4), 7);
    for (const y of rows) for (let x = 8; x < w - 8; x++) if (x % 4 < 2) s.set(x, y, 'n4');
    // kreda i gąbka na półeczce
    return s.rect(w - 26, h - 5, 7, 2, 'i4').rect(w - 17, h - 6, 9, 3, 'i1').rect(w - 17, h - 6, 9, 1, 'i2');
  });
}
/** Ptaszek kredą przy zapłaconym zleceniu. */
export const CHECK = sprite(`
.......F
......FF
F....FF.
FF..FF..
.FFFF...
..FF....`);
