/* Bakarat na suknie: tablica z ostatnimi wynikami, trzy pola na zakłady i miejsca na karty. */
import { C } from '../../gfx/palette.js';
import { Surface } from '../../gfx/surface.js';
import { CARD_H, CARD_W } from '../cards.js';
import { royal10, small7, tiny5 } from '../font.js';
import { pip } from '../suits.js';
import { cached } from '../ui.js';

/** Kolory stron, te same na tablicy, polach i licznikach. */
export const SIDES = { player: ['b1', 'b2', 'b3', 'b4'], tie: ['e2', 'e3', 'e4', 'e5'], banker: ['r1', 'r2', 'r3', 'r5'] };
const ROWS = 6, CELL = 11;

/** Drewniana tablica z koralikami. Wypełnia się kolumnami z góry na dół, a najnowszy mruga. */
export function drawRoad(s, x, y, w, winners, letters, title, time = 0, map = null) {
  const columns = Math.floor((w - 10) / CELL), wide = columns * CELL + 10, h = ROWS * CELL + 24, x0 = Math.round(x + (w - wide) / 2);
  s.blit(cached(`road|${wide}|${title}`, () => {
    const art = new Surface(wide, h).panel(0, 0, wide, h, 'n0', 2).panel(1, 1, wide - 2, h - 2, 'w4', 1).panel(2, 2, wide - 4, h - 4, 'w2', 1).rect(3, h - 4, wide - 6, 1, 'w1').rect(4, 14, wide - 8, h - 19, 'n0').rect(5, 15, wide - 10, h - 21, 'n1');
    for (let i = 0; i < columns; i++) for (let j = 0; j < ROWS; j++) art.rect(5 + i * CELL, 16 + j * CELL, CELL - 1, CELL - 1, 'n2').rect(6 + i * CELL, 17 + j * CELL, CELL - 3, CELL - 3, 'n1');
    small7.center(art, title, wide / 2, 5, 'w0');
    small7.center(art, title, wide / 2, 4, 'g4');
    return art;
  }), x0, y, { map });
  // pełne kolumny odjeżdżają w lewo, żeby najnowsza zawsze była widoczna
  const skip = Math.max(0, Math.ceil(winners.length / ROWS) - columns) * ROWS;
  winners.slice(skip).forEach((side, i, all) => {
    const bx = x0 + 5 + Math.floor(i / ROWS) * CELL, by = y + 16 + (i % ROWS) * CELL, last = i === all.length - 1, [dark, , base, light] = SIDES[side];
    s.panel(bx, by, 10, 10, last && time % 1 < 0.6 ? 'g4' : dark, 4).panel(bx + 1, by + 1, 8, 8, base, 3).rect(bx + 3, by + 1, 3, 1, light);
    tiny5.draw(s, letters[side], bx + 4 - (tiny5.measure(letters[side]) > 3 ? 1 : 0), by + 3, 'i4');
  });
  return [x0, y, wide, h];
}
export const ROAD_H = ROWS * CELL + 24;

/** Pole na zakład: nazwa, wypłata i miejsce na żeton. state: '' | 'hot' | 'won' | 'lost'. */
export function drawZone(s, [x, y, w, h], side, name, pays, { state = '', note = '', cloth = null, time = 0 } = {}) {
  const [dark, base, light] = SIDES[side], won = state === 'won', blink = won && time % 0.5 < 0.28, line = won ? 'g4' : state === 'hot' ? 'i3' : cloth?.[C.e5] ?? C.e5;
  s.panel(x, y, w, h, line, 3).panel(x + 1, y + 1, w - 2, h - 2, blink ? light : state === 'hot' ? base : dark, 2).rect(x + 3, y + 2, w - 6, 1, blink ? 'g5' : base);
  const font = royal10.measure(name) <= w - 6 ? royal10 : small7, ink = state === 'lost' ? 'n5' : 'i4';
  font.center(s, name, x + w / 2, y + 6, 'n0');
  font.center(s, name, x + w / 2, y + 5, ink);
  if (h >= 42) small7.center(s, pays, x + w / 2, y + h - 11, state === 'lost' ? 'n4' : 'g4');
  if (note) small7.center(s, note, x + w / 2, y + h + 3, 'i3');
  return s;
}

/** Obrys karty nadrukowany na suknie. */
export function drawPlace(s, x, y, suit, ink) {
  for (let i = 3; i < CARD_W - 3; i++) if (i % 6 < 4) s.set(x + i, y, ink).set(x + i, y + CARD_H - 1, ink);
  for (let j = 3; j < CARD_H - 3; j++) if (j % 6 < 4) s.set(x, y + j, ink).set(x + CARD_W - 1, y + j, ink);
  return s.blit(pip(suit, ink), x + CARD_W / 2 - 4, y + CARD_H / 2 - 4);
}

/** Licznik punktów strony, na środku między rękami. */
export function drawPoints(s, value, x, y, side, { won = false, dim = false, up = 0 } = {}) {
  const art = cached(`points|${value}|${side}|${won}|${dim}`, () => {
    const [dark, base, light] = SIDES[side], p = new Surface(20, 22);
    p.panel(0, 0, 20, 22, 'n0', 3).panel(1, 1, 18, 20, won ? 'g4' : dim ? 'n3' : light, 2).panel(2, 2, 16, 18, dim ? 'n1' : dark, 2).rect(4, 3, 12, 1, dim ? 'n2' : base);
    royal10.center(p, String(value), 10, 7, 'n0');
    royal10.center(p, String(value), 10, 6, won ? 'g5' : dim ? 'n4' : 'i4');
    return p;
  });
  return s.shadow(art, x + 1, y + 2 - up).blit(art, x, y - up);
}
