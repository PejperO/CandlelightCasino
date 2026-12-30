/* Półka w sklepiku: zakładki z rodzajem ozdoby i próbki z ceną. */
import { C } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { patternOf } from './cards.js';
import { small7 } from './font.js';
import { CAT } from './props.js';
import { BACKS, CLOTHS, COATS, HATS, SUITS } from './styles.js';
import { cached } from './ui.js';

const L = {
  k: 'n0', r: 'r1', 2: 'r2', R: 'r3', q: 'r4', B: 'b3', n: 'b2', c: 'b4', Y: 'g3', W: 'g4', O: 'g5', G: 'g2', w: 'w3', x: 'w4', y: 'w2',
  e: 'e2', E: 'e3', f: 'e1', I: 'i3', L: 'i4', a: 's0', b: 's1', p: 's2', C: 's3', F: 'e4',
};
const sprite = (rows) => Surface.from(rows, L);

/** Czapka błazna: jeden róg czerwony, drugi granatowy, więc strój przebarwia ją tak samo jak Bolca. */
const CAP = sprite(`
.....kkkkk....kkkkk.....
...kkRRRRRkkkkBBBBBkk...
..kRqqRRRRRkkBBBBBccBk..
.kRqRRRRRRRkkBBBBBBBcBk.
.kRRRR22RRRkkBBBnnBBBBk.
kRRR2kkk2RRkkBBnkkknBBBk
kRR2k..kRRRkkBBBk..knBBk
kkkk...kRRRkkBBBk...kkkk
kWYk..kRRRRkkBBBBk..kWYk
kYGk..kRRRRkkBBBBk..kYGk
.kk..kkkkkkkkkkkkkk..kk.
.....kWWWWOOOOWWWWk.....
.....kYYYYYYYYYYYYk.....
......kkkkkkkkkkkk......`);

const ICONS = {
  cloth: sprite(`
kkkkkkkkkkkkkkk
kxxxxxxxxxxxxxk
kwEEEEEEEEEEEwk
kweEeeeeeeeeewk
kweeeeeeeeeeewk
.kweeeeeeeeewk.
.kyweeeeeeewyk.
..kkyweeewykk..
....kkkkkkk....`),
  back: sprite(`
..kkkkkkkkk....
..kLLLLLLIkkk..
..kL22222IkLIk.
..kL2R2R2IkRIk.
..kL22W22IkRIk.
..kL2W2W2IkRIk.
..kL22W22IkRIk.
..kL2R2R2IkRIk.
..kL22222IkIIk.
..kIIIIIIIkkk..
..kkkkkkkkk....`),
  coat: sprite(`
.kk.......kk.
kbbk.....kbbk
kbpbkkkkkbpbk
kbbbabababbbk
kbbbbbbbbbbbk
kbFkbbbbbkFbk
kbbbbbqbbbbbk
.kCCCCkCCCCk.
..kCCCCCCCk..
...kkkkkkk...`),
  suit: sprite(`
..kkkk...kkkk..
.kRqRRk.kBBcBk.
kRqRRRRkBBBBcBk
kRRkkRRkBBkkBBk
kRk..kRkBk..kBk
kWk.kRRkBBk.kWk
.k..kRRkBBk..k.
...kkkkkkkkk...
...kWWOOOWWk...
....kkkkkkk....`),
};

/** Zakładka nad panelem. Otwarta wystaje wyżej i świeci. */
export const TAB = { w: 25, h: 21 };
export function shelfTab(slot, { open = false, hot = false } = {}) {
  return cached(`tab|${slot}|${open}|${hot}`, () => {
    const s = new Surface(TAB.w, TAB.h), art = ICONS[slot], top = open ? 0 : 3;
    s.panel(0, top, TAB.w, TAB.h, 'n0', 3).panel(1, top + 1, TAB.w - 2, TAB.h, open ? 'g4' : hot ? 'g3' : 'g1', 2).panel(2, top + 2, TAB.w - 4, TAB.h, open ? 'n3' : 'n1', 2);
    if (open) s.rect(4, 1, TAB.w - 8, 1, 'g5');
    return s.blit(art, Math.round((TAB.w - art.w) / 2), top + Math.round((TAB.h - 3 - art.h) / 2) + 1);
  });
}

/** Co widać na próbce [w, h]. */
const SAMPLES = {
  cloth(id, w, h) {
    const s = new Surface(w, h, 'e2');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const light = 1 - (x / w) * 0.7 - (y / h) * 0.7; if (dither(x, y, light)) s.set(x, y, 'e3'); else if (dither(x, y, -light * 1.6)) s.set(x, y, 'e1'); }
    // przeszycie wzdłuż brzegu, jak na prawdziwym stole
    for (let x = 1; x < w; x += 3) s.rect(x, h - 3, 2, 1, 'e4');
    return CLOTHS[id] ? s.recolored(CLOTHS[id]) : s;
  },
  back: (id, w, h) => patternOf(BACKS[id]).crop(6, 6, w, h),
  coat(id, w, h) {
    const s = new Surface(w, h, 'n4'), x = Math.round(w / 2) - 10, y = h - 13, [hat, hx, hy] = HATS[id] || [];
    s.rect(0, h - 4, w, 4, 'n3').blit(COATS[id](CAT[3]).crop(0, 0, 18, 13), x, y);
    return hat ? s.blit(hat, x + hx, y + hy) : s;
  },
  suit: (id, w, h) => new Surface(w, h, 'n4').rect(0, h - 4, w, 4, 'n3').blit(CAP, (w - CAP.w) / 2, Math.round((h - CAP.h) / 2), { map: SUITS[id] }),
};

const TICK = sprite(`
......O
.....OW
O...OW.
WO.OW..
.WOW...
..W....`);

/** Próbka w ramce, a pod nią cena albo znaczek, że już kupione. on: przymierzana, own: kupiona, far: jeszcze na nią nie stać. */
export function sample(slot, id, w, h, { price = 0, on = false, own = false, far = false, hot = false } = {}) {
  return cached(`sample|${slot}|${id}|${w}|${h}|${price}|${on}|${own}|${far}|${hot}`, () => {
    const s = new Surface(w, h + 9);
    s.panel(0, 0, w, h, 'n0', 2).panel(1, 1, w - 2, h - 2, on ? 'g5' : hot ? 'g4' : 'g2', 1);
    s.blit(SAMPLES[slot](id, w - 4, h - 4), 2, 2);
    if (on) s.frame(2, 2, w - 4, h - 4, 'g3');
    if (own) return s.blit(on ? TICK : TICK.recolored(DULL), Math.round((w - TICK.w) / 2), h + 2);
    small7.center(s, String(price), w / 2, h + 2, far ? 'n5' : on ? 'g5' : 'g4');
    return s;
  });
}
const DULL = new Uint8Array(256).map((_, i) => ({ [C.g5]: C.g2, [C.g4]: C.g1 })[i] ?? i);
