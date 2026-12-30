/* Odznaki z teczki: złote medale z obrazkiem, a niezdobyte jako puste miejsca po pieczątce na papierze. */
import { C, RGB } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { royal10, small7 } from './font.js';
import { pip } from './suits.js';
import { puck, tinyDie } from './tables/craps.js';
import { trialMark } from './tables/fortune.js';
import { glass } from './tavern.js';
import { symbol } from './tables/symbols.js';
import { drawOrb } from './tower.js';
import { cached, plaque } from './ui.js';

const L = {
  k: 'n0', K: 'n1', n: 'n3', r: 'r2', R: 'r3', q: 'r4', p: 'r5', g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5',
  i: 'i2', I: 'i3', L: 'i4', d: 'i1', e: 'e3', E: 'e4', F: 'e5', b: 'b2', B: 'b3', C: 'b4', w: 'w3', x: 'w4', X: 'w5',
};
const icon = (rows) => Surface.from(rows, L);
/** Obrazek, który łatwiej narysować liniami niż literami. */
const drawn = (w, h, paint) => { const s = new Surface(w, h); paint(s); return s; };

/** Kulka z ruletki. (x, y): środek. */
const ball = (s, x, y) => s.blit(icon(`
..kkk..
.kLLIk.
kLLLIIk
kLLIIik
kIIIiik
.kIiik.
..kkk..`), x - 3, y - 3);

/** Obrazek pomniejszony o ramkę, która nie mieści się na medalu. */
const trimmed = (art, x, y, w, h) => art.crop(x, y, w, h);

/** [emalia, obrazek, obrazek na pustym miejscu, jeśli ma być inny] */
const MEDALS = {
  // klucz do wieży
  key: ['b', icon(`
..kkkk.........
.kWOWYk........
kWYkkYYk.......
kOkBBkYk.......
kWkBCkYk.......
kYYkkYGk.......
.kYYYGYYk......
..kkkkYWYk.....
.....kkYWYk....
......kkYWYkkk.
.......kkYWYYWk
........kkYYkkk
........kYYWYk.
........kWkkYYk
.........k..kk.`)],
  // wieża z chorągiewką
  lofty: ['r', icon(`
.......kqqq....
.......kqqqq...
.......kqq.....
.kkk.kkkkk.kkk.
.kLk.kLLIk.kIk.
.kLkkkLLIkkkIk.
.kLLLLLLIIIIIk.
.kkkkkkkkkkkkk.
..kLLLLLIIIik..
..kLLkkLIIIik..
..kLLkkLIkkik..
..kLLLLLIkkik..
..kLLLLLIIIik..
..kLLLkkkIIik..
..kLLkkkkkIik..
..kkkkkkkkkkk..`)],
  // szczyt nad chmurami i słup monet
  summit: ['b', icon(`
.......k.......
......kLk......
.....kLLIk.....
.....kLLIIk....
....kLLLIIk....
...kkLkLIkIk...
...knnkknnkkk..
..knnnnnnnKKk..
..knnnnnnnKKKk.
.kCCnnnCCnKCCk.
kCCCCCCCCCCCCCk
kBCCCBBCCCBBCBk
.kkBBkkBBBkkkk.
...kk..kkk.....`)],
  // cztery asy
  quads: ['e', drawn(18, 13, (s) => ['r3', 'n1', 'r3', 'n1'].forEach((ink, i) => { const x = i * 3, last = i === 3; s.panel(x, 0, 9, 13, 'n0', 2).panel(x + 1, 1, 7, 11, last ? 'i4' : 'i3', 1); if (last) s.blit(pip('spade', ink), x + 1, 3); else s.rect(x + 2, 3, 1, 3, ink); }))],
  // ptak z ognia
  phoenix: ['n', icon(`
.......kkk.....
kk....kWOkk..kk
kqk...kYkWk.kqk
kqYk..kYYk.kYqk
.kqYkkkYYkkYqk.
.kqqYYYWWYYqqk.
..kqqYWWWYqqk..
...kqqYWYqqk...
....kqqYqqk....
.....krYrk.....
....krqYqrk....
...krqkYkqrk...
...kqk.k.kqk...
....k.....k....`)],
  // kula, w której widać wszystko
  seer: ['g', drawn(17, 18, (s) => { s.poly([[3, 13], [13, 13], [15, 17], [1, 17]], 'n0').rect(3, 14, 11, 2, 'g4').rect(2, 16, 13, 1, 'g2'); drawOrb(s, 8, 7, 6, 2.2, 0.8); })],
  // krążek z punktem
  point: ['e', drawn(17, 14, (s) => s.shadow(puck(true, 'ON'), 2, 3).blit(puck(true, 'ON'), 1, 1))],
  // dwie takie same kostki
  hardway: ['r', drawn(19, 16, (s) => s.blit(tinyDie(5), 0, 0).shadow(tinyDie(5), 9, 6).blit(tinyDie(5), 8, 5))],
  // dwie jedynki zamiast oczu i rozdwojony język
  snake: ['g', drawn(23, 17, (s) => s.ellipse(11, 7.5, 11, 7.5, 'n0').ellipse(11, 7.5, 10, 6.5, 'e2').ellipse(11, 6, 8, 4, 'e3').blit(tinyDie(1), 0, 1).blit(tinyDie(1), 12, 1).rect(11, 12, 1, 3, 'r4').set(10, 15, 'r4').set(12, 15, 'r4').set(10, 16, 'r4').set(12, 16, 'r4'))],
  // złota dłoń z kostką
  golden: ['b', icon(`
....kk.kk......
...kWWkWWkkk...
...kWWkWWkWWk..
...kWWkWWkWWkkk
...kWWkWWkWWkWk
...kYWkYWkYWkWk
kk.kYWWWWWWWWWk
kWkkYWWWWWWWWWk
kYWkYWWkkkkkWWk
.kYWWWWkLLLkWWk
.kYYWWWkLRLkWk.
..kYYWWkLLLkWk.
...kYYYkkkkkWk.
....kGGYYYYYk..
....kkkkkkkkk..`)],
  // trzy krążki
  hattrick: ['b', drawn(21, 18, (s) => { for (const [x, y] of [[10, 5], [5, 12], [15, 12]]) s.ellipse(x, y, 5.4, 5.4, 'n0').ellipse(x, y, 4.4, 4.4, 'r3').ellipse(x, y, 3, 3, 'i4').rect(x - 1, y - 2, 2, 3, 'n1'); })],
  // wąsy, cylinder i nic dobrego
  behind: ['r', icon(`
....kkkkkkk....
....kKKKKnk....
....kKKKKnk....
....kRRRRqk....
..kkkkkkkkkkk..
.kKKKKKKKKKnnk.
..kkkkkkkkkkk..
...kIIIIIIIk...
...kIkkIkkIk...
...kIIIiIIIk...
.kkkkkIiIkkkkk.
kKkkKKkkkKKkkKk
kKKKKkIIIkKKKKk
.kkkkkkIkkkkkk.
......kkk......`)],
  // kartka ze zleceniem, odhaczona
  errand: ['g', icon(`
.....kkkkk.....
.kkkkkRqRkkkkk.
.kLLLLkRkLLLIk.
.kLddddkddLLIk.
.kLLLLLLLLLeek.
.kLdddddLLeEEk.
.kLLLLLLLeEEk..
.keeLLLLeEEkk..
.kEEeLLeEEkIk..
.kkEEeeEEkLIk..
..kkEEEEkLLIk..
.kLkkEEkkLLIk..
.kIIIkkkIIIIk..
.kkkkkkkkkkkk..`)],
  // butelka z karty barmana
  drinks: ['b', glass('dragon').crop(1, 0, 15, 18)],
  // ucho, do którego ktoś szepcze
  rumours: ['r', icon(`
.....kkkkk.....
....kLLIIIkk...
...kLLIiiiIIk..
...kLIikkkiIIk.
...kLIkkkkkiIk.
k..kLIkkIkkiIk.
Wk.kLIkkIIkiIk.
kYkkLIIkkIikIk.
Wk.kkkIIkkIkIk.
k.....kLIkkIIk.
.....kkkIkIIk..
.....kLkkIIk...
.....kLIIIk....
......kkkk.....`)],
  // dwa kufle, które się stukają
  round: ['g', icon(`
.......W.......
...W...k...W...
....W.kWk.W....
.kkkk.k.k.kkkk.
kLLLLkk.kkLLLLk
kLLILLk.kLLILLk
kXLkLLkkkLLkLXk
kYXkXXk.kXXkXYk
kYXXXxk.kXXXxYk
kYkXXxk.kXXxkYk
kkkXXxk.kXXxkkk
.kGYYGk.kGYYGk.
.kkkkkk.kkkkkk.`)],
  // brylant w koronie
  fine: ['n', icon(`
.......k.......
..k...kOk...k..
.kOk.kWWWk.kOk.
kWYkkWYYYWkkWYk
kYWYYYkkkYYYWYk
kYYYYkCLCkYYYGk
.kYYkCLCBBkYGk.
.kYkLLCCBBbkGk.
.kGYkCCBBbkGGk.
.kGYYkCBbkYGGk.
.kkkkkkkkkkkkk.
.kRqkCBkRqkCBk.
.kGGGGGGGGGGGk.
.kkkkkkkkkkkkk.`)],
  // skrzynia, której nie da się już domknąć
  jackpot: ['r', icon(`
...W.......W...
.....kkkkk.....
..kkkOWYOWkkk..
.kOWkWYWOYkOWk.
.kWYOWkOWYOWYk.
kkkkkkkkkkkkkkk
kXxxYWWWWWYxxwk
kXxwYWkkkWYxwwk
kYYYYWkOkWYYYGk
kXxwYWkkkWYxwwk
kXxwYYWWWYYxwwk
kXwwwwwwwwwwwwk
kYYYYYYYYYYYYGk
kkkkkkkkkkkkkkk`)],
  // cztery kolory, cztery stoły
  tour: ['n', drawn(17, 17, (s) => {
    for (const [suit, ink, x, y] of [['spade', 'i4', 5, 0], ['heart', 'r4', 0, 5], ['diamond', 'g4', 10, 5], ['club', 'e5', 5, 10]]) s.blit(pip(suit, ink).outlined('n0'), x - 1, y - 1);
  })],
  // worek, z którego wysypują się monety
  robbery: ['r', icon(`
......kkk.k....
.....kxXkxXk...
......kxwXk....
......krRrk....
.....kxXXwwk...
....kxXXXXwwk..
...kxXXWWXXwwk.
..kxXXWOYGXXwwk
..kxXXWYYGXXwwk
.kkkxXXGGXXXwwk
kOWkkxXXXXXwwk.
kWGkWkkXXwwwk..
.kkWOkkkkkkk...
..kWGk.........
...kk..........`)],
  // trzy złote linie w oknie z bębnami
  rows: ['g', drawn(17, 15, (s) => {
    s.panel(0, 0, 17, 15, 'n0', 1);
    for (let i = 0; i < 3; i++) s.rect(1 + i * 5 + (i ? i - 0 : 0) - (i ? i - 1 : 0), 1, 5, 13, 'i3');
    for (const [y, ink, light] of [[2, 'r3', 'r4'], [7, 'e4', 'e5'], [12, 'b3', 'b4']]) { s.rect(1, y - 1, 15, 3, 'n0').rect(1, y, 15, 1, ink); for (const x of [2, 8, 13]) s.rect(x, y - 1, 2, 3, light); }
  })],
  // pajęczyna z lokatorem
  dry: ['n', drawn(18, 17, (s) => {
    const mid = 8;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; s.line(mid, mid, mid + Math.cos(a) * 8, mid + Math.sin(a) * 8, 'i2'); }
    for (const r of [3.6, 7.6]) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, b = ((i + 1) / 8) * Math.PI * 2 + 0.2; s.line(mid + Math.cos(a) * r, mid + Math.sin(a) * r, mid + Math.cos(b) * r, mid + Math.sin(b) * r, r > 6 ? 'i1' : 'i2'); }
    s.ellipse(12, 12, 2.6, 2.6, 'n0').ellipse(12, 11.6, 1.5, 1.5, 'r3').set(11, 11, 'r5').rect(8, 10, 2, 1, 'n0').rect(15, 10, 2, 1, 'n0').rect(8, 14, 2, 1, 'n0').rect(15, 14, 2, 1, 'n0');
  })],
  // trąbka z proporcem
  herald: ['b', icon(`
..............kkk
.............kkOk
kkkkkkkkkkkkkWWYk
kOWWWWWWWWWWWYYYk
kGkkkkkkkkkkkYYGk
kkkqRRRRRRk..kkGk
..kqRkWkRRk...kkk
..kqRWOWRRk......
..kqRYYYRRk......
..kqRRRRRRk......
..kqRkkRRRk......
..kRk..kkRk......
...k.....k.......`)],
  // hełm i kopia
  trials: ['e', trimmed(trialMark('joust', true), 2, 1, 19, 20)],
  // smok
  dragon: ['r', trimmed(trialMark('dragon', true), 0, 0, 21, 17)],
  // kufel, z którego jeszcze nikt nic nie dostał
  bar: ['b', icon(`
..kkkkkkk.....
.kLLILLILk....
kLLLLLLLLLk...
kILLLILLLIkkk.
.kYLYYLYYkYYYk
.kWGWWGWYkkkYk
.kWGWWGWYk.kYk
.kWGWWGWYk.kYk
.kWGWWGWYkkYYk
.kWGWWGWYkYYk.
.kYGYYGYYkkk..
.kkkkkkkkk....`)],
  // kulka w przegródce z numerem
  number: ['b', drawn(17, 16, (s) => {
    s.panel(0, 0, 14, 16, 'n0', 3).panel(1, 1, 12, 14, 'g4', 2).panel(2, 2, 10, 12, 'r2', 2).rect(3, 2, 8, 1, 'r3');
    royal10.center(s, '7', 6, 4, 'n0');
    royal10.center(s, '7', 6, 3, 'i4');
    ball(s, 13, 12);
  })],
  // zielone zero
  zero: ['n', drawn(14, 16, (s) => {
    s.panel(0, 0, 14, 16, 'n0', 3).panel(1, 1, 12, 14, 'g4', 2).panel(2, 2, 10, 12, 'e3', 2).rect(3, 2, 8, 1, 'e4');
    royal10.center(s, '0', 7, 4, 'n0');
    royal10.center(s, '0', 7, 3, 'i4');
  })],
  // karo pomalowane do połowy
  color: ['b', icon(`
.......k.......
......kLk......
.....kRLKk.....
....kqRLKnk....
...kqRRLKKnk...
..kqRRRLKKKnk..
.kqRRRRLKKKKnk.
kRRRRRRLKKKKKKk
.krRRRRLKKKKKk.
..krRRRLKKKKk..
...krRRLKKKk...
....krRLKKk....
.....krLKk.....
......kLk......
.......k.......`)],
  // żeton na żetonie
  spread: ['e', drawn(18, 16, (s) => {
    for (const [x, y, edge, dark] of [[5, 0, 'b3', 'b1'], [0, 5, 'r3', 'r1'], [10, 5, 'g4', 'g2'], [5, 9, 'i4', 'i1']]) {
      s.ellipse(x + 4, y + 4, 4.6, 3.9, 'n0').ellipse(x + 4, y + 4, 3.6, 2.9, dark).ellipse(x + 4, y + 3, 3.6, 2.9, edge).ellipse(x + 4, y + 3, 1.7, 1.2, dark);
      s.set(x + 1, y + 3, 'i4').set(x + 7, y + 3, 'i4').set(x + 4, y + 1, 'i4');
    }
  })],
  // ta sama kulka po raz drugi
  again: ['r', drawn(17, 17, (s) => {
    s.blit(icon(`
.....kkkkkk.k....
...kkOWWWWOkWk...
..kOWWkkkkWWWk...
.kOWkk...kWWWk...
.kWk....kWWWWk...
kWWk.....kkkkkk..
kWk...........kk.
kk...........kWk.
.............kWk.
.kk...........kk.
kYk...........kk.
.kk...........kk.
..kkkkkk.....kYYk
...kYYYYk....kYk.
...kYYYk...kkYGk.
...kYYYkkkkYYGk..
...kYkGYYYYGkk...
....k.kkkkkk.....`), 0, 0);
    ball(s, 8, 8);
  })],
  // kulka obok tarczy
  near: ['n', drawn(18, 14, (s) => {
    for (const [r, ink] of [[5.6, 'n0'], [4.7, 'r3'], [3.4, 'i4'], [2, 'r3']]) s.ellipse(5, 7, r, r, ink);
    s.set(5, 7, 'g5');
    ball(s, 14, 7);
  })],
  // naturalna dziewiątka
  nine: ['b', drawn(15, 14, (s) => {
    s.panel(0, 1, 9, 12, 'n0', 1).rect(1, 2, 7, 10, 'i3').panel(5, 0, 10, 14, 'n0', 1).rect(6, 1, 8, 12, 'i4');
    royal10.center(s, '9', 10, 2, 'r3');
  })],
  // waga, która stoi równo
  tie: ['e', icon(`
.......k.......
......kWk......
.kkkkkkOkkkkkk.
kWWWWWWOWWWWWWk
.kGkkkkYkkkkGk.
.kGk..kYk..kGk.
kGkGk.kYk.kGkGk
kGkGk.kYk.kGkGk
kkkkkkkYkkkkkkk
kbBBbkkYkkrRRrk
.kkkk.kYk.kkkk.
.....kkYkk.....
....kWYYYGk....
....kkkkkkk....`)],
  // bank z kolumnami
  banco: ['r', icon(`
.......k.......
.....kkOkk.....
...kkLLWLLkk...
.kkLLLWGWLLLkk.
kLLLLLLWLLLLLLk
kIIIIIIIIIIIIIk
.kLIkkLIkkLIkk.
.kLIk.kLIkkLIk.
.kLIk.kLIkkLIk.
.kLIk.kLIkkLIk.
.kLIkkkLIkkLIk.
kLLLLLLLLLLLLLk
kIIIIIIIIIIIIIk
kkkkkkkkkkkkkkk`)],
  // wachlarz z pięciu kart w jednym kolorze
  flush: ['r', drawn(17, 13, (s) => {
    for (let i = 0; i < 5; i++) { const x = i * 2, y = Math.abs(i - 2); s.panel(x, y, 9, 11, 'n0', 1).rect(x + 1, y + 1, 7, 9, i % 2 ? 'i3' : 'i4'); }
    s.blit(pip('spade', 'n1'), 9, 4);
  })],
  // dom, w którym palą się wszystkie światła
  full: ['b', icon(`
.......kk......
......kRRkkkk..
.....kqRRRkrk..
....kqRRRRRrk..
...kqRRRRRRRk..
..kqRRRRRRRRrk.
.kqRRRRRRRRRRrk
kkkkkkkkkkkkkkk
.kxxxxxxxxxxxk.
.kxOOkxkkkxOOk.
.kxOWkxkGkxOWk.
.kxxxxxkGkxxxk.
.kwwwwwkGkwwwk.
.kkkkkkkkkkkkk.`)],
  // to, co mieszka w wieży
  monster: ['n', icon(`
.kk.........kk.
kIIk.......kIIk
.kIIkkkkkkkIIk.
..kkEEEEEEEkk..
..kEFFEEEEEek..
.kEEEEEEEEEEek.
.kEOOkEEEkOOek.
.kEOkkEEEkkOek.
.kEEEEEEEEEEek.
.kEkkkkkkkkkek.
.kEkLkLkLkLkek.
..kekkkkkkkek..
...keeeeeeek...
....kkkkkkk....`)],
  // czapka absolwenta
  course: ['b', icon(`
.......k.......
.....kkqkk.....
...kkqRRRRkk...
.kkqRRRYRRRRkk.
kqRRRRRYYYYRRRk
.kkRRRRRRRRYkk.
...kkRRRRkkY...
...knkkkknkY...
...kKnnnnKkW...
....kkkkkkYWG..
.........kYGG..
..........kk...`)],
  // as pik
  natural: ['r', icon(`
.iiiiiiii..
iLLLLLLLLi.
iLKLLLLLLI.
iLKKLLLLLI.
iLLLLKLLLI.
iLLLKKKLLI.
iLLKKKKKLI.
iLLKKKKKLI.
iLLLLKLLLI.
iLLLKKKLLI.
iLLLLLLLLI.
.IIIIIIII..`)],
  // Talia
  cat: ['e', icon(`
.k.........k.
kXk.......kXk
kXXk.kkk.kXXk
kXpXkXxXkXpXk
kXXXXXxXXXXXk
kXXXXXXXXXXXk
kXkkXXXXXkkXk
kXXXkXXXkXXXk
kXLLLLpLLLLXk
.kXLLkLkLLXk.
..kkLLLLLkk..
....kkkkk....`)],
  // torba ze sklepiku
  buyer: ['b', icon(`
....xXXXx....
...x.....x...
...x.....x...
kkkkkkkkkkkkk
kqqxqqqqqxqRk
kRRxRRRRRxRrk
kRRRRRRRRRRrk
.kRROROROrrk.
.kRRWWWWWrrk.
.kRRYYYYYrrk.
.kRRRRRRRrrk.
.krrrrrrrrrk.
.kkkkkkkkkkk.`)],
  // zdrapka i to, co z niej wypadło
  scratch: ['r', icon(`
kkkkkkkkkkkk..
kWOOOOOOOOYk..
kWBBBBBBBBYk..
kWWWWWWWWWYk..
kWLLLWiiiWYk..
kWLqLWiiikkkk.
kWLLLWiikOWWYk
kYYYYYYkOWYYYk
kkkkkkkkWYkYGk
.......kWYYYGk
.......kYYGGGk
........kkkkk.`)],
  // ubezpieczenie, czyli tarcza z podsumowania, w dwóch kawałkach
  bare: ['n', icon(`
kkkkkk..kkkkk
kLLLLk.kBBBBk
kLLLLLk.kBBBk
kLLLLLk.kBBBk
kLLLLk.kBBBBk
kLLLk.kBBBBBk
kBBBBk.kLLLLk
.kBBBBk.kLLk.
.kBBBk.kLLLk.
..kBk.kLLLk..
...kBk.kLk...
....kk.kk....`)],
  // stawka i jej podwojenie
  double: ['e', icon(`
.......kkkkkk.
......kqqqqqqk
......kRLRRLRk
......kkkkkkkk
......kRLRRLRk
......kkkkkkkk
.kkkkkkRLRRLRk
kOWWWWOkkkkkkk
kYLYYLYkLRRLRk
kkkkkkkkkkkkkk
kYLYYLYkLRRLRk
.kkkkkk.kkkkk.`)],
  // pięć kart w jednej ręce
  five: ['r', drawn(16, 13, (s) => {
    for (let i = 0; i < 5; i++) s.panel(i * 2, 4 - i, 8, 9, 'n0', 1).rect(i * 2 + 1, 5 - i, 6, 7, i % 2 ? 'i3' : 'i4');
    s.blit(icon(`
..q..
.qRq.
qRRRq
.qRq.
..q..`), 9, 2);
  })],
  // walet, od którego ponoć wzięła się nazwa gry
  jack: ['b', icon(`
.kkkkkkkk..
kWWWWWWWWk.
kWkkkkkkGk.
kWkkkOOkGk.
kWkkkkWkGk.
kWkkkkWkGk.
kWkkkkWkGk.
kWkWkkYkGk.
kWkWkkYkGk.
kWkkYYkkGk.
kWkkkkkkGk.
kYGGGGGGGk.
.kkkkkkkk..`)],
  // za ruch, na który brakuje słów
  finger: ['r', icon(`
.....kkk......
....kLLIk.....
....kLLIk.....
....kLLIk.....
.kkkkLLIkkkk..
kLkLkLLIkLIk..
kLkLkLLIkLIkkk
kLdLdLLLdLLkLk
kLLLLLLLLLLkLk
kLLLLLLLLLLLIk
.kiLLLLLLLIik.
..kYYYYYYYGk..`)],
  // płomień
  streak: ['n', icon(`
.....q.....
.....qq....
....qRq..q.
...qRRq.qq.
..qRRRRqRq.
.qRRYRRRRRq
.qRRYYRRYRq
qRRYYYYYYRq
qRYYWWYYYRq
qRYWWOWWYRq
.qRYWOOWYq.
..qqYWWYq..
....qqqq...`)],
  // książka z zakładką
  book: ['r', icon(`
.kkkkkkkkkk.
kCBBBBBBBBIk
kCBWWWWWBBIk
kCBBBBBBBBIk
kCBBWWWBBBIk
kCBBBBBBBBIk
kCBBBBBBBBIk
kCBBBBBBBBIk
kCbbbbbbbbIk
kCILqqILLLik
.kkkqqkkkkk.
....qRq.....`)],
  // czterolistna koniczyna
  miracle: ['n', icon(`
..kkk.kkk..
.kFEEkEEEk.
kFEEEkEEEEk
kEEEEkEEEek
kkEEEeEEekk
..kkeeekk..
kkEEEeEEekk
kFEEEkEEEek
kEEEEkeEEek
.kEEk.keek.
..kk.k.kk..
.....kk....
......kk...`)],
  // rozdzielona para
  pair: ['b', icon(`
kkkkkk.......
kLLLLk.kkkkkk
kLqqLk.kLLLLk
kqqqqk.kLKLLk
kqqqqk.kKKKLk
kLqqLk.kKKKLk
kLLLLk.kLKLLk
kLLLLk.kKKKLk
kkkkkk.kLLLLk
.......kkkkkk`)],
  // ocena S po całym posiedzeniu, w wieńcu z liści
  top: ['b', drawn(17, 13, (s) => {
    s.blit(icon(`
..E...........E..
.EF...........FE.
.E.............E.
EF.............FE
EE.............EE
.E.............E.
EFE...........EFE
.EE...........EE.
..EE.........EE..
..FEE.......EEF..
....EEE...EEE....
......EEEEE......`), 0, 0);
    royal10.center(s, 'S', 8.5, 1, 'n0');
    royal10.center(s, 'S', 8.5, 0, 'g5');
  })],
  // sto rozdań
  regular: ['e', drawn(17, 9, (s) => {
    small7.draw(s, '100', 1, 2, 'n0');
    small7.draw(s, '100', 1, 1, 'g5');
  })],
  // lampa z tysiąca i jednej nocy
  thousand: ['n', icon(`
......kk........
.....kOYk.......
......kk........
.....kkkk....kk.
kkk.kOWWYk..kYYk
kOWkkkkkkkkkYkkY
.kWWOWWYYYYYYk.Y
..kYWWYYYYYYGkYk
...kYYYYYYYGkkk.
....kkGYYGkk....
......kYGk......
....kkOWYGkk....
....kkkkkkkk....`)],
  // karta stałego gościa z pieczątkami
  guest: ['b', icon(`
.kkkkkkkkkkk.
kLLLLLLLLLLLk
kLRRLEELYYLLk
kLRRLEELYYLLk
kLLLLLLLLLLLk
kLBBLRRLEELLk
kLBBLRRLEELLk
kLLLLLLLLLLLk
kIIIIIIIIIIIk
.kkkkkkkkkkk.`)],
  // w dół, a potem do góry
  comeback: ['n', icon(`
........FFFFF
.........FFFF
q........EFFF
qq......EF.FF
.qq....EF...F
.Rq...EF.....
..Rq.EF......
..RqqEF......
...RqE.......
...RqE.......
....R........`)],
  // komplet na wieszaku
  collector: ['e', icon(`
......kk.....
.....kIIk....
......kIk....
.....kIk.....
..kkkkIkkkk..
.kqRRkIkRRrk.
kqRRRRkRRRRrk
kRRkRRYRRkRrk
krrkqRRRrkrrk
.kk.kqRYRrk.k
....kqRRRrk..
....kRRYrrk..
....kkkkkkk..`)],
  cellar: ['r', icon(`
k.........k
kk.......kk
.kk.....kk.
.kkkkkkkkk.
..kkkkkkk..
..kkkkkkk..
..kOkkkOk..
..kqOkOqk..
..kkkkkkk..
..kkkkkkk..
...kkkkk...
....kkk....`), drawn(9, 13, (s) => royal10.center(s, '?', 4.5, 2, 'n0'))],
  // gruba ryba
  rich: ['b', icon(`
.....kkkk.....
...kkYYYYkk..k
..kYWWYYYYGkkY
.kYWWYYYYYYGYY
kYkkWYYGYYYYYG
kYkLYYGYYYGYGk
kYYYYYYGYYYGYk
.kYYYYGYYYGkYG
..kGYYYYYGkkkY
...kkGGGkk...k
.....kkk......`)],
};

const SIZE = 25, MID = 12;
/** Najbliższy odcień papieru dla obrazka na pustym miejscu: jaśniejsze zostaje tłem, ciemniejsze to ślad. */
const FAINT = RGB.map(([r, g, b], i) => (!i ? 0 : r * 0.3 + g * 0.59 + b * 0.11 > 150 ? C.i3 : C.i1));

/** Medal 25x25. earned: zdobyty, inaczej tylko ślad na papierze. */
export function medal(id, earned = true) {
  return cached(`medal|${id}|${earned}`, () => {
    const s = new Surface(SIZE, SIZE), [ramp, icon, cover = icon] = MEDALS[id], art = earned ? icon : cover, low = ramp === 'n' ? 1 : 0;
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const dx = x - MID, dy = y - MID, r = Math.hypot(dx, dy), lit = dx + dy;
        if (r > 12.3) continue;
        if (!earned) { if (r > 11.2) s.set(x, y, 'i1'); else s.set(x, y, 'i2'); continue; }
        s.set(x, y, r > 11.4 ? 'n0' : r > 9.2 ? (lit < -9 ? 'g5' : lit < 2 ? 'g4' : lit < 10 ? 'g3' : 'g2') : r > 8.4 ? 'g1' : lit < -4 ? ramp + (2 + low) : ramp + (1 + low));
      }
    }
    return s.blit(art, Math.round((SIZE - art.w) / 2), Math.round((SIZE - art.h) / 2), earned ? {} : { map: FAINT });
  });
}

/** Tabliczka z nową odznaką, która na chwilę wjeżdża nad stół. sum: premia w monetach. */
export const award = (id, title, name, sum = 0) => notice(medal(id), id, title, name, sum);

/** To samo z dowolnym obrazkiem do 25x25, np. napojem z baru. key: po czym poznać ten obrazek. */
export function notice(art, key, title, name, sum = 0) {
  return cached(`award|${key}|${title}|${name}|${sum}`, () => {
    const from = SIZE + 8, wide = Math.max(small7.measure(title), small7.measure(name)), text = sum > 0 ? `+${sum}` : String(sum), more = sum ? royal10.measure(text) + 8 : 0;
    const w = from + wide + more + 7, s = new Surface(w, SIZE + 6);
    s.blit(plaque(w, SIZE + 6), 0, 0).blit(art, 4 + Math.round((SIZE - art.w) / 2), 3 + Math.round((SIZE - art.h) / 2));
    small7.draw(s, title, from, 7, 'i2');
    small7.draw(s, name, from, 18, 'n0');
    small7.draw(s, name, from, 17, 'g4');
    if (sum) {
      royal10.draw(s, text, from + wide + 8, 12, 'n0');
      royal10.draw(s, text, from + wide + 8, 11, sum > 0 ? 'g5' : 'r5');
    }
    return s;
  });
}
