/*
 * Koło fortuny: wielkie koło od wozu, którego połowa nie mieści się na ekranie. Pokazuje je złota rękawica z lewej, a gwoździe
 * na obręczy trącają jej palec. Pola na stole mają te same kolory co pola na kole.
 */
import { NUMBERS, PAYS, TRIALS, WHEEL } from '../../game/fortune/wheel.js';
import { C, DARKER, LIGHTER } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { royal10, small7, tiny5 } from '../font.js';
import { cached } from '../ui.js';

const TURN = Math.PI * 2;
/** Jedno pole na kole, w radianach. */
export const STEP = TURN / WHEEL.length;

const L = {
  k: 'n0', K: 'n1', n: 'n2', m: 'n3', M: 'n4', o: 'n5', r: 'r2', R: 'r3', q: 'r4', p: 'r5', g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5',
  d: 'i1', l: 'i2', I: 'i3', L: 'i4', e: 'e3', E: 'e4', F: 'e5', b: 'b1', B: 'b2', C: 'b3', D: 'b4', w: 'w2', x: 'w3', X: 'w4', z: 'w5',
};
const sprite = (rows) => Surface.from(rows, L);

/** Kolory pola: [cień, tło, światło, napis]. */
export const TONES = {
  n1: ['i1', 'i2', 'i3', 'n1'], n2: ['b1', 'b2', 'b3', 'i4'], n5: ['n2', 'n3', 'n4', 'i4'], n8: ['w2', 'w3', 'w4', 'i4'], n10: ['r1', 'r2', 'r3', 'i4'],
  joust: ['b2', 'b3', 'b4', 'i4'], vault: ['g2', 'g3', 'g4', 'n1'], dragon: ['r3', 'r4', 'r5', 'i4'],
};
export const isNumber = (field) => NUMBERS.includes(field);
export const digits = (field) => field.slice(1);

/** Znaki przygód: małe na koło i na tablicę, duże na pola. */
const MINI = {
  joust: sprite(`
.....kk..
..kkkRk..
.kIlkRRk.
kIIllkkk.
kkkkklk..
kIIllkk..
.kIllk...
.kIlk....
..kk.....`),
  vault: sprite(`
.kkkkkkk.
kXzXWXXxk
kXXXGXXxk
kkkkkkkkk
kXXkWkXxk
kXXkkkXxk
kXXXGXXxk
kxxxgxxwk
.kkkkkkk.`),
  dragon: sprite(`
.k..kk...
kEk.kEk..
kEEkEEEk.
.kEEOkEEk
.kEEEEEEk
kEEEEEkkk
kEEEkIk..
kEEEEEEk.
.kkkkkkk.`),
};
const BIG = {
  joust: sprite(`
...............kkk......
..............kRRqk.....
.............kRRRRqk....
.....kkkkkk.kRRRkkk.....
...kkoooMMkkkRRk........
..kooLLoMMMmkRk.........
.kooLLooMMMmmk..........
.koLLoooMMMmmk..........
.koLooooMMMmmk..........
.kkkkkkkkkkkkk..kk......
.kkkkOkkkkOkkkkkWzk.....
.kkkkkkkkkkkkkkWzXk.....
.koLoooWMMMmmkWzXk......
.koLoooWMMMmkWzXk.......
.kooLooWMkMmWzXk........
.kooLooWMMmWzXk.........
..kooooWkMWzXk..........
..kkoooWMWzXk...........
....kkkkkzXkk...........
......kkzXk.............
.....kWzXk..............
.....kkkk...............`),
  vault: sprite(`
...kkkkkkkkkkkkkkkkk....
..kzzzzOWXXXXXXOWxxxk...
.kzXXXXWYXXXXXXWYxxxwk..
.kXXXXXWYXXXXXXWYxxxwk..
.kXxxxxWGxxxxxxWGwwwwk..
.kkkkkkkkkkkkkkkkkkkkk..
.kOWWqWkOWWWkWWWkOWWDk..
kWYOWYYWYYDYWYYOWYYYYGk.
kkkkkkkkkkkkkkkkkkkkkkk.
.kzzzzzOWkkkkkkOWxxxxk..
.kzXXXXWYkOWYkkWYxxxwk..
.kXXXXXWYkWkGkkWYxxxwk..
.kXXXXXWYkWkGkkWYxxxwk..
.kXXXXXWYkYGgkkWYxxxwk..
.kXxxxxWGkkkkkkWGxxwwk..
.kXxxxxWGxxxxxxWGwwwwk..
.kwwwwwGgwwwwwwGgwwwwk..
.kkkkkkkkkkkkkkkkkkkkk..`),
  dragon: sprite(`
.kk......kk.............
kIlk....kIlk............
kIllk..kIllk............
.kIlkkkkIlkk............
.kklEEEEElkEkk..........
.kEFFFEEEEEEEEkk........
kEFFFEEEEEEEEEEEkkkk....
kFFkkkkEEEEEEEEEEEEEkk..
kFFkOOOkkEEEEEEEEEEEEEk.
kFFFkOkOOkEEEEEEEEkEEkEk
kEFFFkkkkEEEEEEEEEEEEEEk
kEEFFFFEEEEEEEEEEEEEEEek
kEEEEEEEEEEEEkkkkkkkkkk.
kEEEEEEEEEkkkIkkIkkIk...
keEEEEEEEkqqkkkkkkkk....
keEEEEEEEkqqqqqqqqqqkk..
.keEEEEEEEkkIkkIkkIkEk..
.keeEEEEEEEEEEEEEEEEek..
..kkeeeEEEEEEEEEEeekk...
....kkkkkkkkkkkkkkk.....`),
};
export const trialMark = (field, big = false) => (big ? BIG : MINI)[field];

/* ---------- koło ---------- */

const plans = new Map();
/** Dla każdego punktu koła: co tam jest i pod jakim kątem, licząc od wskaźnika z lewej. Liczone raz na rozmiar. */
function plan(r) {
  if (plans.has(r)) return plans.get(r);
  const size = r * 2 + 5, mid = (size - 1) / 2, still = new Surface(size, size), angle = new Float32Array(size * size), zone = new Uint8Array(size * size);
  const rim = r - 5, ring = r * 0.7, felloe = ring - 7, hub = r * 0.2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - mid, dy = y - mid, d = Math.hypot(dx, dy), at = y * size + x, lit = (-dx - dy) / (d || 1);
      if (d > r + 1.5) continue;
      angle[at] = ((Math.atan2(dy, dx) - Math.PI) % TURN + TURN) % TURN;
      let c = 'n0';
      if (d <= r + 0.5) c = lit > 0.8 ? 'w5' : lit > -0.3 ? 'w4' : 'w3';
      if (d <= r - 3) c = lit > 0.4 ? 'w3' : 'w2';
      if (d <= rim) c = 'n0';
      still.set(x, y, c);
      if (d <= rim - 1 && d > ring) zone[at] = 1;
      else if (d <= ring && d > felloe) still.set(x, y, d > ring - 1 ? 'n0' : d > ring - 2 ? (lit > -0.2 ? 'g4' : 'g2') : d > felloe + 1 ? (lit > 0.3 ? 'w4' : lit > -0.5 ? 'w3' : 'w2') : 'n0');
      else if (d <= felloe && d > hub) zone[at] = 2;
      else if (d <= hub) still.set(x, y, d > hub - 1 ? 'n0' : d > hub - 4 ? (lit > 0.4 ? 'w5' : lit > -0.4 ? 'w4' : 'w2') : d > hub - 5 ? 'n0' : lit > 0.5 ? 'g5' : lit > -0.4 ? 'g3' : 'g1');
    }
  }
  const made = { r, size, mid, still, angle, zone, rim, ring, felloe, hub, art: new Surface(size, size) };
  plans.set(r, made);
  return made;
}
const INKS = Object.fromEntries(Object.entries(TONES).map(([field, tones]) => [field, tones.map((name) => C[name])])), SPOKES = 9;

/**
 * Koło ze środkiem w (cx, cy). turn: obrót, blur: kręci się za szybko na czytanie napisów, lit: numer pola, które ma świecić,
 * hot: pola tego rodzaju są jaśniejsze, map: podmiana kolorów drewna,  * floor: poniżej tej linii koła nie widać, list: pola na kole, gdyby miało być ich mniej.
 */
export function drawFortune(s, cx, cy, r, turn, { blur = false, lit = -1, hot = '', time = 0, map = null, floor = s.h, list = WHEEL } = {}) {
  const { size, mid, still, angle, zone, art, rim, ring, felloe, hub } = plan(r), blink = time % 0.5 < 0.28, left = Math.round(cx - mid), reach = Math.min(size, s.w - left), step = TURN / list.length, thin = 0.1 * Math.min(1, list.length / 40), full = list === WHEEL;
  art.px.set(still.px);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < reach; x++) {
      const at = y * size + x, kind = zone[at];
      if (!kind) continue;
      const turned = (((angle[at] - turn) % TURN) + TURN) % TURN;
      if (kind === 2) { // szprychy, a między nimi ciemno
        const part = (turned / TURN) * SPOKES % 1, d = Math.hypot(x - mid, y - mid), wide = 4.2 / d / (TURN / SPOKES), off = Math.min(part, 1 - part);
        if (off < wide) art.px[at] = off > wide * 0.72 ? C.n0 : part < 0.5 ? C.w4 : C.w2;
        else art.px[at] = dither(x, y, 0.18) ? C.n2 : C.n1;
        continue;
      }
      const raw = turned / step + 0.5, i = Math.floor(raw) % list.length, part = raw % 1, tones = INKS[list[i]], d = Math.hypot(x - mid, y - mid);
      if (i === lit) { art.px[at] = blink ? C.g5 : tones[2]; continue; }
      if (part < thin) art.px[at] = C.n0;
      else if (hot && list[i] === hot) art.px[at] = tones[2];
      else art.px[at] = d > rim - (full ? 3 : 2) || part < thin * 2 ? tones[2] : d < ring + (full ? 3 : 2) ? tones[0] : tones[1];
    }
  }
  // gwoździe na obręczy
  for (let i = 0; i < list.length; i++) {
    const a = Math.PI + (i + 0.5) * step + turn, x = Math.round(mid + Math.cos(a) * (r - 1.6)), y = Math.round(mid + Math.sin(a) * (r - 1.6));
    if (x < reach) art.set(x, y, 'g5').set(x + 1, y, 'g3').set(x, y + 1, 'g2');
  }
  // osiem ćwieków w dzwonie koła
  for (let i = 0; i < SPOKES; i++) { const a = Math.PI + ((i + 0.5) / SPOKES) * TURN + turn, x = Math.round(mid + Math.cos(a) * (felloe + 3)), y = Math.round(mid + Math.sin(a) * (felloe + 3)); if (x < reach) art.set(x, y, 'g4').set(x + 1, y, 'g2'); }
  if (!blur) {
    const far = (rim + ring) / 2;
    list.forEach((field, i) => {
      const a = Math.PI + i * step + turn, x = mid + Math.cos(a) * far, y = mid + Math.sin(a) * far;
      if (x > reach + 6) return;
      if (!isNumber(field)) { art.blit(MINI[field], Math.round(x - 4.5), Math.round(y - 4.5)); return; }
      const text = digits(field), font = r >= 96 || !full ? small7 : tiny5, ink = i === lit && blink ? 'n0' : TONES[field][3], tx = Math.round(x - font.measure(text) / 2 + 0.5), ty = Math.round(y - (font === small7 ? 3.5 : 2.5));
      font.draw(art, text, tx, ty, ink);
    });
  }
  const clip = [0, 0, s.w, floor];
  return s.shadow(still, left + 3, cy - mid + 4, { clip }).blit(art, left, cy - mid, { map, clip });
}

/** Złota rękawica, która wskazuje pole. Koniec palca leży w prawym dolnym rogu środka. */
const GLOVE = sprite(`
.kkkk..kkkkk............
kqRRk.kOWWWGkk..........
kRrrkkWYYWYYYGkkkkkkkk..
kRrrkOWYYYYYYYOWWWWWWWk.
kRrrkWYYYYYYYYYYYYYYYGGk
kRrrkWYYYYYkkkkkkkkkkkk.
kRrrkWYYYYYkWYGk........
kRrrkWYYYYYkkkkk........
kRrrkkWYYYYkYGk.........
krrrk.kGGGGkkk..........
.kkkk..kkkkk............`);
export const GLOVE_W = GLOVE.w;
/** (x, y): czubek palca. flick: od -1 do 1, jak mocno trąca go gwóźdź. */
export function drawGlove(s, x, y, flick = 0, map = null) {
  const up = Math.round(flick * 3), art = up ? new Surface(GLOVE.w, GLOVE.h + 6).blit(GLOVE, 0, 3) : GLOVE;
  if (up) { // palec odgina się, a dłoń stoi
    art.rect(13, 0, 12, 12, 0);
    art.blit(GLOVE.crop(13, 0, GLOVE.w - 13, GLOVE.h), 13, 3 - up, { skew: 0 });
  }
  const top = y - 4 - (up ? 3 : 0);
  s.shadow(art, x - GLOVE.w + 3, top + 3).blit(art, x - GLOVE.w + 1, top, { map });
}

/* ---------- pola na stole ---------- */

/** Pole do obstawiania. state: '' | 'hot' | 'won' | 'lost'. */
export function drawField(s, [x, y, w, h], field, name, pays, { state = '', time = 0, line = 'e5', chip = false } = {}) {
  const [dark, base, light, ink] = TONES[field], won = state === 'won' && time % 0.5 < 0.28, off = state === 'lost', edge = state === 'won' ? 'g4' : state === 'hot' ? 'i4' : line;
  s.blit(cached(`field|${field}|${w}|${h}|${name}|${pays}|${state}|${won}|${edge}|${chip}`, () => {
    const f = new Surface(w, h).panel(0, 0, w, h, edge, 3).panel(1, 1, w - 2, h - 2, won ? light : dark, 2).panel(2, 2, w - 4, h - 5, won || state === 'hot' ? light : base, 2).rect(4, 2, w - 8, 1, light);
    const text = off ? dark : won && ink !== 'i4' ? 'n0' : ink, shade = ink === 'i4' ? 'n0' : light;
    if (isNumber(field)) {
      const top = Math.max(4, Math.round((h - 34) / 3));
      royal10.center(f, name, w / 2, top + 1, shade);
      royal10.center(f, name, w / 2, top, text);
      if (!chip || h > 46) small7.center(f, pays, w / 2, h - 13, off ? dark : ink === 'i4' ? 'g4' : 'w2');
    } else {
      const mark = BIG[field], top = Math.max(3, Math.round((h - 42) / 3));
      f.shadow(mark, 4, top + 1).blit(mark, 3, top);
      if (!chip) small7.center(f, pays, (w + 26) / 2, top + 6, off ? dark : ink === 'i4' ? 'g5' : 'n1');
      f.rect(3, h - 17, w - 6, 12, 'n1').rect(3, h - 17, w - 6, 1, 'n0');
      small7.center(f, name, w / 2, h - 14, off ? 'n4' : 'g4');
    }
    return off ? f.recolored(DARKER) : f;
  }), x, y);
}

/** Woskowa pieczęć z mnożnikiem herolda. */
export function drawSeal(s, x, y, times, grow = 1) {
  const text = `x${times}`, r = times > 9 ? 11 : 9;
  if (grow < 0.5) return;
  const art = cached(`seal|${times}`, () => {
    const c = new Surface(r * 2 + 3, r * 2 + 3);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TURN; c.ellipse(r + 1 + Math.cos(a) * (r - 3), r + 1 + Math.sin(a) * (r - 3), 3.4, 3.4, i > 1 && i < 6 ? 'r2' : 'r3'); }
    c.ellipse(r + 1, r + 1, r - 2, r - 2, 'r3').ellipse(r, r, r - 4, r - 4, 'r4').ellipse(r + 1, r + 1, r - 4, r - 4, 'r3');
    const font = small7;
    font.center(c, text, r + 1.5, r - 1, 'r0');
    font.center(c, text, r + 1.5, r - 2, 'g5');
    return c.outlined('n0');
  });
  s.shadow(art, x - r - 1, y - r).blit(art, x - r - 2, y - r - 1, { map: grow < 1 ? LIGHTER : null });
}

/** Ostatnie pola na małej desce. */
export function drawLatest(s, [x, y, w], list, label, ink) {
  const cell = 15, from = small7.draw(s, label, x, y + 4, ink) + 5, fit = Math.max(1, Math.floor((x + w - from) / cell)), shown = list.slice(-fit);
  shown.forEach((field, i) => {
    const bx = from + i * cell, last = i === shown.length - 1, [, base, , text] = TONES[field];
    s.panel(bx, y, 14, 14, last ? 'g4' : 'n0', 1).panel(bx + 1, y + 1, 12, 12, base, 1);
    if (isNumber(field)) small7.center(s, digits(field), bx + 7.5, y + 4, text); else s.blit(MINI[field], bx + 3, y + 2);
  });
}

/** Trąbka herolda z proporcem, wysuwa się z lewej. */
export const TRUMPET = sprite(`
..............................kkk
kkk.........................kkOWk
kOkkkkkkkkkkkkkkkkkkkkkkkkkkWWWYk
kWOWWWWWWWWWWWWWWWWWWWWWWWWWYYYYk
kGkkkkkkkkkkkkkkkkkkkkkkkkkkYYYGk
kkk..kRqRRRRRRRRRRRRRrk.....kkGGk
.....kRqRRRRkOkRRRRRRrk.......kkk
.....kRqRRkOkWkOkRRRRrk..........
.....kRqRRkWOWOWkRRRRrk..........
.....kRqRRkYYYYYkRRRRrk..........
.....kRqRRRkkkkkRRRRRrk..........
.....kRqRRRRRRRRRRRRRrk..........
.....kWYWYWYWYWYWYWYWYk..........
......kkkkkkkkkkkkkkkk...........`);
/** Pergaminowa wstążka z zapowiedzią. */
export function ribbon(text) {
  return cached(`ribbon|${text}`, () => {
    const w = royal10.measure(text) + 26, s = new Surface(w, 20);
    s.poly([[0, 5], [10, 5], [10, 19], [0, 19], [5, 12]], 'n0').poly([[w - 1, 5], [w - 11, 5], [w - 11, 19], [w - 1, 19], [w - 6, 12]], 'n0').rect(2, 6, 8, 12, 'i1').rect(w - 10, 6, 8, 12, 'i1');
    s.panel(6, 0, w - 12, 17, 'n0', 1).rect(7, 1, w - 14, 15, 'i3').rect(7, 1, w - 14, 1, 'i4').rect(7, 14, w - 14, 2, 'i2');
    royal10.center(s, text, w / 2, 4, 'i1');
    royal10.center(s, text, w / 2, 3, 'r2');
    return s;
  });
}
export const pays = (field) => PAYS[field];
export { TRIALS };
