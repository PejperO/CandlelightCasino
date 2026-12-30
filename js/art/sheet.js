/* Ściąga: tabela strategii na aksamitnej karcie w złotej ramie. Każdy ruch ma kolor swojego przycisku i jego literę. */
import { DEALER, FALLBACK, decode } from '../game/blackjack/strategy.js';
import { Surface } from '../gfx/surface.js';
import { royal10, small7, tiny5 } from './font.js';
import { cached, suitsRow } from './ui.js';

/** [tło, górna krawędź, litera, kolor nazwy w zdaniu] */
const LOOK = { hit: ['e3', 'e4', 'i4', 'e5'], stand: ['r2', 'r3', 'i4', 'r5'], double: ['g3', 'g4', 'w0', 'g4'], split: ['b3', 'b4', 'i4', 'b4'] };
const LETTER = { hit: 'H', stand: 'S', double: 'D', split: 'P' };
export const inkOf = (move) => LOOK[move][3];

/** Pole tabeli. Pasek na dole double ma kolor ruchu, który zostaje, gdy nie można podwoić. */
export function field(code, w, h) {
  return cached(`f|${code}|${w}|${h}`, () => {
    const s = new Surface(w, h), move = decode(code), [fill, edge, ink] = LOOK[move], other = FALLBACK[code], strip = !other ? 0 : h < 8 ? 1 : 2;
    s.panel(0, 0, w, h, fill, 1).rect(1, 0, w - 2, 1, edge);
    if (strip) s.rect(0, h - strip, w, strip, LOOK[other][1]).set(0, h - 1, 0).set(w - 1, h - 1, 0);
    tiny5.draw(s, LETTER[move], Math.round((w - 3) / 2), 1 + Math.floor((h - strip - 6) / 2), ink);
    return s;
  });
}

/** Nazwa wiersza: 13-16, A+7, 8+8. value: tylko ta jedna suma z wiersza. */
export function rowName({ kind, values }, value = null) {
  const high = value ?? values[0], low = value ?? values.at(-1), many = high !== low;
  if (kind === 'pair') return high === 1 ? 'A+A' : `${high}+${high}`;
  if (kind === 'soft') return `A+${many ? `${low - 11}-${high - 11}` : high - 11}`;
  return !many ? String(high) : high === 20 ? `${low}+` : `${low}-${high}`;
}

const HAT = Surface.from(`
....kkkkk....
....kkkkk....
....rrrrr....
..kkkkkkkkk..
....kkkkk....
....kgkgk....
....kkkkk....
..kkkkkkkkk..
.kkkkkkkkkkk.`, { k: 'n0', r: 'r3', g: 'g4' }).outlined('n4');

/** Cała karta bez podświetleń. at: układ ze sceny, words: { title, hard, soft, pair, moves }. */
export function drawSheet(at, words) {
  const { card: [, , w, h], blocks, rows, titles, legend, cw, rh, label } = at;
  return cached(`sheet|${w}|${h}|${rh}|${blocks.length}|${words.title}`, () => {
    const s = new Surface(w, h);
    s.panel(0, 0, w, h, 'n0', 4).panel(1, 1, w - 2, h - 2, 'g2', 3).panel(1, 1, w - 3, h - 3, 'g4', 3).panel(3, 3, w - 6, h - 6, 'n0', 2).panel(4, 4, w - 8, h - 8, 'n1', 1);
    royal10.draw(s, words.title, 8, 8, 'n0');
    const end = royal10.draw(s, words.title, 8, 7, 'g4'), suits = suitsRow();
    if (end + 8 + suits.w < w - 110) s.blit(suits, end + 6, 9);
    for (const { x, y } of blocks) {
      s.blit(HAT, x + 5, y - 1);
      DEALER.forEach((rank, i) => {
        const left = x + label + i * cw;
        s.panel(left, y, cw - 1, 10, 'i2', 1).panel(left, y, cw - 1, 9, 'i3', 1).rect(left + 1, y, cw - 3, 1, 'i4');
        small7.center(s, rank, left + (cw - 1) / 2, y + 1, 'n1');
      });
    }
    for (const { kind, x, y } of titles) {
      const from = small7.draw(s, words[kind], x + 2, y, 'g3') + 3, to = x + label + cw * 10 - 1;
      s.rect(from, y + 3, to - from, 1, 'n3');
    }
    for (const row of rows) {
      small7.center(s, rowName(row), row.x + (label - 2) / 2, row.y + Math.floor((rh - 8) / 2), 'i3');
      [...row.codes].forEach((code, i) => s.blit(field(code, cw - 1, rh - 1), row.x + label + i * cw, row.y));
    }
    // legenda na całą szerokość kolumny
    const names = Object.keys(LOOK).map((move) => [move, words.moves[move][0]]), used = names.reduce((sum, [, name]) => sum + 11 + small7.measure(name), 0);
    let x = legend[0];
    for (const [move, name] of names) {
      s.blit(field(move === 'split' ? 'p' : move[0], 9, 9), x, legend[1]);
      small7.draw(s, name, x + 11, legend[1] + 1, inkOf(move));
      x += 11 + small7.measure(name) + Math.floor((legend[2] - used) / 3);
    }
    return s;
  });
}
