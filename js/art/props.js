/* Rzeczy ruchome i stojące w sali: szufler, kot, świece. */
import { Surface } from '../gfx/surface.js';

const LEGEND = {
  k: 'n0', K: 'n1',
  1: 'w1', 2: 'w2', 3: 'w3', 4: 'w4', 5: 'w5',
  g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5',
  r: 'r2', R: 'r3', q: 'r4', p: 'r5',
  e: 'e2', E: 'e3', f: 'e4', F: 'e5',
  L: 'i4', I: 'i3', i: 'i2', d: 'i1',
  a: 's0', b: 's1', c: 's2', C: 's3',
  B: 'b3', n: 'n2', N: 'n3',
};
const sprite = (rows) => Surface.from(rows, LEGEND);

/** Automatyczny szufler: drewno, mosiądz, korona i szczelina, z której wyjeżdżają karty. */
export const SHUFFLER = (() => {
  const s = new Surface(42, 27);
  s.panel(3, 0, 36, 4, 'n0', 1).panel(4, 1, 34, 2, 'g3', 0).rect(5, 1, 20, 1, 'g4').rect(5, 1, 7, 1, 'g5').rect(28, 2, 10, 1, 'g2');
  s.rect(0, 3, 42, 20, 'n0').rect(1, 4, 40, 18, 'w3').rect(1, 4, 40, 1, 'w4').rect(1, 4, 1, 18, 'w4').rect(39, 5, 2, 17, 'w2').rect(2, 21, 39, 1, 'w2');
  for (const [x, y, w] of [[6, 13, 9], [20, 20, 12], [27, 5, 10], [3, 19, 6]]) s.rect(x, y, w, 1, 'w2');
  s.rect(3, 6, 23, 5, 'n0').rect(4, 7, 21, 3, 'n1').rect(4, 10, 21, 1, 'g1');
  s.blit(sprite(`
.k......k......k.
kYk....kWk....kYk
kWYk..kWYYk..kYYk
kWYYkkWYYYYkkYYYk
kWYYYYYYYYYYYYYGk
kYYYYYYYYYYYYYYGk
kGGGGGGGGGGGGGGGk
.kkkkkkkkkkkkkkk.`), 6, 12);
  s.blit(sprite(`
...kkkkk...
..kWWYYYk..
.kWkkkkkGk.
kWkLLLLIkGk
kYkLLkIIkGk
kYkLLkIIkGk
kYkLLIkIkgk
kYkIIIIikgk
.kGkkkkkgk.
..kGGGggk..
...kkkkk...`), 28, 5);
  s.blit(sprite('.kk...kk.\nkfFk.kRqk\nkEfk.krRk\n.kk...kk.'), 29, 17);
  s.panel(2, 22, 38, 5, 'n0', 1).rect(3, 23, 36, 1, 'g4').rect(3, 24, 36, 1, 'g3').rect(3, 25, 36, 1, 'g2');
  return s;
})();

/** Kot śpi na szuflerze, bo ciepły. Klatki: wydech, wdech, zastrzygł uchem, obudzony. */
const CAT_BODY = `
......kk....kk....................
.....kbck..kcbk...................
.....kbcbkkbcbk......kkkkkkk......
....kbbbbbbbbbbk..kkkbabbabbkkk...
....kbbabbabbbbkkkbbbabbabbabbbk..
...kbbbbbbbbbbbbkbabbabbabbabbabk.
...kbkkbbbbkkbbbkbabbabbabbabbabbk
...kbbbkbbkbbbbbkbbabbabbabbabbabk
...kbpbbqqbbbpbbkbbbbbbbbbbbbabbak
...kCCCkCCkCCCCkbbbbbbbbbbbbbbbbbk
....kCCCCCCCCCkCCCCbbbbbbbbbbbbbbk
.....kkkCCCCkkCCCCCCkbbbbbbbbkkkbk
...kCCCCkkkkkCCCCCCkkkkkkkkkkbbbk.
...kkkkkkkkkkkkkkkkbbbabbabbbbkk..
..................kkkkkkkkkkkk....`;
export const CAT = [
  sprite(CAT_BODY),
  sprite(CAT_BODY.replace('.....kbcbkkbcbk......kkkkkkk......', '.....kbcbkkbcbk....kkkkkkkkkkk....')
    .replace('....kbbbbbbbbbbk..kkkbabbabbkkk...', '....kbbbbbbbbbbk.kkbbbabbabbabbkk..')),
  sprite(CAT_BODY.replace('......kk....kk....', '......kk..........').replace('.....kbck..kcbk...', '.....kbck.kkkkk...')),
  sprite(CAT_BODY.replace('...kbkkbbbbkkbbbkb', '...kbkkkbbkkkbbbkb').replace('...kbbbkbbkbbbbbkb', '...kbkFkbbkFkbbbkb')
    .replace('...kbpbbqqbbbpbbkb', '...kbkkkqqkkkbbbkb')),
];

/** Biała mysz z profilu, patrzy w prawo. Klatki: dwie w biegu, pierwsza służy też za stojącą. */
export const MOUSE = [`
.......pp...
..IIIIIpIII.
qIIIIIIIIkIp
.IIIIIIIIII.
..iiiiiiii..
..q..q.q.q..`, `
.......pp...
..IIIIIpIII.
.IIIIIIIIkIp
qIIIIIIIIII.
..iiiiiiii..
...qq...qq..`].map((rows) => sprite(rows).outlined());
/** Ta sama mysz na wprost, bez oczu, bo te się rozglądają. */
export const SNOUT = sprite(`
pp.....pp
pIIIIIIIp
.IIIIIII.
.IIIpIII.
..iiiii..`);

/** Ćma: skrzydła w górze i w dole. */
export const MOTH = ['II.II\nIIdII\n.IdI.', '.IdI.\nIIdII\nI...I'].map(sprite);

const FLAMES = [`
....q....
...qY....
...qYq...
..qYWYq..
..qYOYq..
..qWOWq..
...YOY...
....k....`, `
.........
....q....
...qYq...
...qYYq..
..qYOYq..
..qWOWq..
...YOY...
....k....`, `
.....q...
....Yq...
...qYq...
..qYWYq..
..qYOYq..
..qWOWq..
...YOY...
....k....`].map(sprite);

/** Trzy świece stopione w jedną grupę. Płomienie rysuje się osobno w punktach WICKS. */
export const CANDLES = sprite(`
...........kkkkkk...........
..........kLLIIiik..........
..........kLIIIiik..........
..........kLLIIiik..........
..........kLIIIidk..........
..kkkkkk..kLIIIiik..........
.kLLIIiik.kLIIIiik..........
.kLIIIiik.kLIIIidk..........
.kLLIIiik.kLIIIiik.kkkkkk...
.kLIIIidk.kLLIIiikkLLIIiik..
.kLIIIiik.kLIIIiikkLIIIiik..
.kLIIIiik.kLIIIiikkLIIIidk..
.kLLIIiikkkLIIIidkkLLIIiik..
.kLIIIiikIkLIIIiikkLIIIiik..
.kLIIIiikIkLLIIiikILIIIiikk.
kILIIIiiIIILIIIiiIIIIIIiiIik
kIIIIiiiIIIIIIIiiiIIIIiiiiik
.kiiiidiiiiiiiidiiiiiiidiik.
..kkkkkkkkkkkkkkkkkkkkkkkk..`);
/** Knoty świec: środek i góra płomienia względem CANDLES. */
export const WICKS = [[13, 0], [4, 5], [21, 8]];

/** Jedna świeca na mosiężnym talerzyku. */
export const CANDLE = sprite(`
..kkkkkk..
.kLLIIiik.
.kLIIIiik.
.kLLIIiik.
.kLIIIidk.
.kLLIIiik.
.kLIIIiik.
.kLIIIiik.
.kLLIIidk.
.kLIIIiik.
kkkkkkkkkk
kWYYYYYYGk
.kkWYGGkk.
..kkkkkk..`);
export const WICK = [[5, 0]];

/**
 * Ręka w białej rękawiczce, która wysuwa świecę przez szparę w kurtynie. out: od 0 do 1, jak daleko wystaje.
 * (x, y): miejsce w szparze na wysokości nadgarstka. Zwraca, gdzie jest knot.
 */
const FIST = sprite(`
....kkkkkkkk....
...kLLLIkLIIk...
..kLLLIkLLIIik..
.kkkkkkkkLIIIik.
kLLLLLLIkLIIIiik
.kkkkkkkkIIIIiik
kLLLLLIIkIIIIiik
.kkkkkkkkIIIiiik
kLLLLIIikIIIiidk
.kkkkkkkkIIiiidk
.kLLIIiikIiiiidk
..kkkkkkkiiiidk.
....kiiiiiiidk..
.....kkkkkkkk...`);
export function drawArm(s, x, y, out = 1) {
  const reach = Math.round(30 * out), hand = x - reach, clip = [0, 0, x + 2, s.h];
  // szpara w kurtynie i rękaw z mankietem
  for (let j = -22; j < 26; j++) { const w = Math.round(3.4 * out * Math.cos((j / 26) * 1.45)); s.rect(x - w, y + j, w * 2, 1, 'n0'); }
  s.rect(hand + 10, y - 7, Math.max(0, reach - 10), 15, 'n0');
  const inside = [0, 0, x, s.h], sleeve = new Surface(40, 13).panel(0, 0, 40, 13, 'n1', 1).rect(0, 0, 40, 1, 'n3').rect(0, 1, 40, 2, 'n2').rect(0, 11, 40, 2, 'n0');
  sleeve.rect(1, 0, 4, 13, 'i2').rect(1, 0, 4, 2, 'i3').rect(1, 11, 4, 2, 'i1').rect(2, 6, 2, 2, 'g4');
  s.blit(sleeve, hand + 11, y - 6, { clip: inside });
  // świecznik: trzon w pięści, talerzyk i świeca nad nią
  s.rect(hand + 2, y - 14, 6, 24, 'n0').rect(hand + 3, y - 14, 4, 23, 'g3').rect(hand + 3, y - 14, 1, 23, 'g4').rect(hand + 6, y - 14, 1, 23, 'g2');
  s.panel(hand + 1, y + 8, 8, 5, 'n0', 2).rect(hand + 2, y + 9, 6, 2, 'g3').rect(hand + 2, y + 9, 3, 1, 'g4');
  s.blit(FIST, hand - 3, y - 8, { clip });
  s.blit(CANDLE, hand, y - 27);
  return [hand + WICK[0][0], y - 27];
}

/** Płomienie strzelające w górę przy wygranej. */
const TALL = [`
....q....
....q....
...qY....
...qYq...
...YWq...
..qYWYq..
..qWWYq..
..qWOWYq.
.qYOOWYq.
.qWOOOWq.
..WOOOW..
...YOY...
....k....`, `
.....q...
....q....
....Yq...
...qYq...
...qWY...
..qYWYq..
..qYWWq..
.qYWOWq..
.qYWOOYq.
.qWOOOWq.
..WOOOW..
...YOY...
....k....`].map(sprite);

/** Płomień nad knotem. t w sekundach, seed rozjeżdża fazy, tall: strzela w górę, map: podmiana kolorów. */
export function drawFlame(s, x, y, t, seed = 0, tall = false, map = null) {
  if (tall) { s.blit(TALL[Math.floor(t * 13 + seed) % 2], x - 4, y - 13, { map }); return; }
  s.blit(FLAMES[[0, 1, 2, 1, 0, 2][Math.floor(t * 8 + seed * 1.7) % 6]], x - 4, y - 8, { map });
}
