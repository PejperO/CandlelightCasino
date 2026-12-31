/* Półka w sklepiku: zakładki z rodzajem ozdoby i próbki z ceną. */
import { C } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { patternOf } from './cards.js';
import { small7 } from './font.js';
import { spangle, weave } from './luxury.js';
import { CAT } from './props.js';
import { BACKS, COATS, DYES, HATS, SUITS } from './styles.js';
import { cached } from './ui.js';

const L = {
  k: 'n0', r: 'r1', 2: 'r2', R: 'r3', q: 'r4', B: 'b3', n: 'b2', c: 'b4', Y: 'g3', W: 'g4', O: 'g5', G: 'g2', w: 'w3', x: 'w4', y: 'w2',
  e: 'e2', E: 'e3', f: 'e1', I: 'i3', i: 'i2', L: 'i4', a: 's0', b: 's1', p: 's2', C: 's3', F: 'e4',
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
  loft: sprite(`
.k.k.k.....kkk.
kGkGkGk..kkWOk.
kGGGGGkkk..kWOk
.kInIIk.kkkkWk.
.kIIIIkkEEEEwk.
.kInIIkeeeeewk.
.kIIIIkeeeeewk.
.kIkkIkkeeewk..
.kIkkIk.kkkk...
..kkkk.........`),
  vault: sprite(`
.....k.....
....kck....
...kcLk....
...kcLck...
..kcLLck...
..kcLOLck..
..knLOLck..
...kcLck...
..kkkkkkk..
.kIIIIIIIk.
.kIiIIIiIk.
..kkkkkkk..`),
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
    return DYES[id] ? weave(s, id, DYES[id], 0, CUT[id]?.(w, h)) : s;
  },
  loft: (...at) => SAMPLES.cloth(...at),
  vault: (...at) => SAMPLES.cloth(...at),
  back(id, w, h, frame) {
    const { seal } = BACKS[id], art = patternOf(BACKS[id], frame);
    if (w < 35) return art.crop(6, 6, w, h);
    seal?.(art, frame, true);
    return new Surface(w, h, seal ? 'n0' : 'e1').blit(art.crop(5, VIEW[id], 34, h), Math.round((w - 34) / 2), 0);
  },
  coat(id, w, h) {
    const s = new Surface(w, h, 'n4'), x = Math.round(w / 2) - 10, y = h - 13, [hat, hx, hy] = HATS[id] || [];
    s.rect(0, h - 4, w, 4, 'n3').blit(COATS[id](CAT[3]).crop(0, 0, 18, 13), x, y);
    return hat ? s.blit(hat, x + hx, y + hy) : s;
  },
  suit(id, w, h) {
    const cap = SUITS[id] ? CAP.recolored(SUITS[id]) : CAP;
    return new Surface(w, h, 'n4').rect(0, h - 4, w, 4, 'n3').blit(id === 'cosmos' ? spangle(cap.copy()) : cap, (w - CAP.w) / 2, Math.round((h - CAP.h) / 2));
  },
};
/** Który kawałek wzoru widać na próbce, gdy nie zaczyna się od rogu. */
const CUT = { cosmos: () => ({ from: [0, 112] }), dawn: (w, h) => ({ from: [0, h * 1.19], of: [w, h * 2.78] }), runes: (w, h) => ({ from: [w * 1.1, h * 1.3], of: [w * 3.2, h * 2.9] }), webs: () => ({ from: [0, 192] }), lilies: () => ({ from: [8, 2] }), embers: () => ({ from: [128, 70] }) };
/** Od którego rzędu widać rewers z górnej półki. */
const VIEW = { peacock: 5, stained: 19, lake: 7, aurora: 16 };
const spaced = (n) => String(n).replace(/(?=(\d{3})+$)(?!^)/g, ' ');

/** Kotara na końcu półki: za nią leży to, co najdroższe. open: już odsłonięta, więc prowadzi z powrotem. */
export const VEIL = 19;
export const veil = (h, { open = false, hot = false } = {}) => cached(`veil|${h}|${open}|${hot}`, () => {
  const s = new Surface(VEIL, h), mid = Math.round(h / 2);
  s.panel(0, 0, VEIL, h, 'n0', 2).panel(1, 1, VEIL - 2, h - 2, hot ? 'g5' : 'g3', 1);
  for (let x = 2; x < VEIL - 2; x++) for (let y = 2; y < h - 2; y++) s.set(x, y, open ? 'n1' : ['r1', 'r2', 'r3', 'r3', 'r2'][(x + (y > mid ? Math.round((y - mid) * (x < VEIL / 2 ? -0.12 : 0.12)) : 0) + 20) % 5]);
  if (open) return s.blit(BACKWARD, 6, mid - 5);
  return s.rect(2, 2, VEIL - 4, 1, 'g4').rect(2, 3, VEIL - 4, 1, 'g2').blit(GEM, 5, mid - 4);
});
const BACKWARD = sprite(`
...WW.
..WW..
.WW...
WW....
WW....
.WW...
..WW..
...WW.`);
const GEM = sprite(`
..kkkkk..
.kOWcBBk.
kOWcBBnnk
kcccBBnnk
.kcBBnnk.
..kcBnk..
...kBk...
....k....`);

const TICK = sprite(`
......O
.....OW
O...OW.
WO.OW..
.WOW...
..W....`);

/** Próbka w ramce, a pod nią cena albo znaczek, że już kupione. on: przymierzana, own: kupiona, far: jeszcze na nią nie stać. */
export function sample(slot, id, w, h, { price = 0, on = false, own = false, far = false, hot = false, fine = false, frame = 0 } = {}) {
  return cached(`sample|${slot}|${id}|${w}|${h}|${price}|${on}|${own}|${far}|${hot}|${frame}`, () => {
    const s = new Surface(w, h + 9);
    s.panel(0, 0, w, h, 'n0', 2).panel(1, 1, w - 2, h - 2, on ? 'g5' : hot ? 'g4' : 'g2', 1);
    s.blit(SAMPLES[slot](id, w - 4, h - 4, frame), 2, 2);
    if (on) s.frame(2, 2, w - 4, h - 4, 'g3');
    if (fine) for (const [x, y] of [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]]) s.rect(x, y, 3, 3, 'n0').rect(x + 1, y + 1, 1, 1, on || hot ? 'g5' : 'g4');
    if (own) return s.blit(on ? TICK : TICK.recolored(DULL), Math.round((w - TICK.w) / 2), h + 2);
    small7.center(s, spaced(price), w / 2, h + 2, far ? 'n5' : on ? 'g5' : 'g4');
    return s;
  });
}
const DULL = new Uint8Array(256).map((_, i) => ({ [C.g5]: C.g2, [C.g4]: C.g1 })[i] ?? i);
