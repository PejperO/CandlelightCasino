/* Odznaki z teczki: złote medale z obrazkiem, a niezdobyte jako puste miejsca po pieczątce na papierze. */
import { C, RGB } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { royal10, small7 } from './font.js';
import { cached, plaque } from './ui.js';

const L = {
  k: 'n0', K: 'n1', n: 'n3', r: 'r2', R: 'r3', q: 'r4', p: 'r5', g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5',
  i: 'i2', I: 'i3', L: 'i4', d: 'i1', e: 'e3', E: 'e4', F: 'e5', b: 'b2', B: 'b3', C: 'b4', w: 'w3', x: 'w4', X: 'w5',
};
const icon = (rows) => Surface.from(rows, L);
/** Obrazek, który łatwiej narysować liniami niż literami. */
const drawn = (w, h, paint) => { const s = new Surface(w, h); paint(s); return s; };

/** [emalia, obrazek, obrazek na pustym miejscu, jeśli ma być inny] */
const MEDALS = {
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
  // strzała w samym środku tarczy
  flawless: ['e', drawn(15, 13, (s) => {
    for (const [r, color] of [[6.4, 'n0'], [5.5, 'r3'], [4.3, 'i4'], [3, 'r3'], [1.6, 'i4']]) s.ellipse(6, 6, r, r, color);
    s.line(6, 7, 12, 1, 'n0').line(7, 7, 13, 1, 'n0').line(6, 6, 12, 0, 'g4').set(6, 6, 'n0');
    s.rect(11, 0, 1, 2, 'b4').rect(12, 0, 1, 2, 'b3').rect(13, 1, 2, 1, 'b4').rect(12, 2, 2, 1, 'b3');
  })],
  // cztery ręce z jednej
  quad: ['b', icon(`
kkkkkk.kkkkkk
kLLLLk.kLLLLk
kLqqLk.kLKKLk
kLqqLk.kLKKLk
kLLLLk.kLLLLk
kkkkkk.kkkkkk
.............
kkkkkk.kkkkkk
kLLLLk.kLLLLk
kLKKLk.kLqqLk
kLKKLk.kLqqLk
kLLLLk.kLLLLk
kkkkkk.kkkkkk`)],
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
export function award(id, title, name, sum = 0) {
  return cached(`award|${id}|${title}|${name}|${sum}`, () => {
    const from = SIZE + 8, wide = Math.max(small7.measure(title), small7.measure(name)), text = `+${sum}`, more = sum ? royal10.measure(text) + 8 : 0;
    const w = from + wide + more + 7, s = new Surface(w, SIZE + 6);
    s.blit(plaque(w, SIZE + 6), 0, 0).blit(medal(id), 4, 3);
    small7.draw(s, title, from, 7, 'i2');
    small7.draw(s, name, from, 18, 'n0');
    small7.draw(s, name, from, 17, 'g4');
    if (sum) {
      royal10.draw(s, text, from + wide + 8, 12, 'n0');
      royal10.draw(s, text, from + wide + 8, 11, 'g5');
    }
    return s;
  });
}
