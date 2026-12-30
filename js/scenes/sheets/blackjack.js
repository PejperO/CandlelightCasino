/*
 * Ściąga do blackjacka: tabela strategii podstawowej. Od razu świeci się pole dla bieżącej ręki, a palcem albo myszą można
 * czytać każde inne. Jest tu też przejście do samouczka.
 */
import { drawSheet, inkOf, rowName } from '../../art/sheet.js';
import { small7 } from '../../art/font.js';
import { audio } from '../../core/audio.js';
import { DEALER, FALLBACK, SHEET, decode, locate } from '../../game/blackjack/strategy.js';
import { total } from '../../game/deck.js';
import { C, DARKER } from '../../gfx/palette.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

const LABEL = 27; // kolumna z nazwami wierszy
const HEAD = 17, TOP = 12, FOOT = 31, GAP = 3, TITLE = 9;
/** Przygaszone pole: ciemniejsze, ale tło karty zostaje. */
const DIM = DARKER.map((to, from) => (from === C.n1 ? from : to));
/** Dwie kolumny: sumy obok par. */
const COLUMNS = [['hard', 'soft'], ['pair']];

/** Układ karty dla ekranu. */
export function sheetLayout({ w, h, safe }) {
  const room = { x: safe.left + 1, y: safe.top + 1, w: w - safe.left - safe.right - 2, h: h - safe.top - Math.round(safe.bottom * 0.45) - 2 };
  const lines = Math.max(...COLUMNS.map((kinds) => SHEET.filter(({ kind }) => kinds.includes(kind)).length));
  const cw = Math.min(17, Math.floor((room.w - 10 - COLUMNS.length * LABEL - (COLUMNS.length - 1) * 8) / (COLUMNS.length * 10))), wide = LABEL + cw * 10;
  // najpierw to, co musi być, a potem po kolei: tytuły części i wyższe wiersze
  let spare = room.h - (8 + HEAD + TOP) - (COLUMNS[0].length - 1) * GAP - lines * 9;
  const titled = spare >= COLUMNS[0].length * TITLE;
  if (titled) spare -= COLUMNS[0].length * TITLE;
  const rh = 9 + Math.min(3, Math.floor(spare / lines)), rows = [], titles = [], blocks = [], y0 = 4 + HEAD;
  const ends = COLUMNS.map((kinds, i) => {
    const x = 5 + i * (wide + 8);
    let y = y0 + TOP;
    blocks.push({ x, y: y0 });
    kinds.forEach((kind, n) => {
      if (n) y += GAP;
      if (titled) { titles.push({ kind, x, y }); y += TITLE; }
      SHEET.forEach((row, index) => { if (row.kind === kind) { rows[index] = { ...row, x, y }; y += rh; } });
    });
    return y;
  });
  // legenda i dwa zdania stoją pod parami
  const legend = [blocks.at(-1).x, ends.at(-1) + 2, wide - 1], cardW = 9 + COLUMNS.length * (wide + 8) - 8, cardH = Math.max(...ends, legend[1] + FOOT - 2) + 3;
  const x = Math.round(room.x + (room.w - cardW) / 2), y = room.y + Math.floor((room.h - cardH) / 2);
  return { card: [x, y, cardW, cardH], blocks, rows, titles, legend, cw, rh, label: LABEL };
}

export class StrategySheet extends Sheet {
  prepare() { this.now = this.focus = this.hand(); }

  place(screen) { return sheetLayout(screen); }

  get art() { return drawSheet(this.at, { title: t('sheet.title'), ...Object.fromEntries(['hard', 'soft', 'pair'].map((kind) => [kind, t(`sheet.${kind}`)])), moves: find('moves') }); }

  get links() { return this.table.name && !this.table.seat.playing ? [{ id: 'lesson', label: t('sheet.lesson'), spoken: t('sheet.lessonLabel'), act: () => this.table.game.go('lesson'), key: 'l' }] : []; }

  /** Pole dla ręki, która właśnie czeka na ruch. Zapamiętane, bo chowająca się ściąga jest jeszcze widoczna, gdy gra już idzie dalej. */
  hand() {
    if (this.phase !== 'play') return null;
    const { seat } = this.table, { hand: { cards }, up } = seat.round;
    return { ...locate(cards, up, seat.options()), sum: total(cards).sum };
  }

  /** Pole pod punktem na ekranie. */
  under(px, py) {
    const { card, rows, cw, rh, label } = this.at, x = px - card[0], y = py - card[1];
    const row = rows.findIndex((it) => y >= it.y && y < it.y + rh && x >= it.x + label && x < it.x + label + cw * 10);
    return row < 0 ? null : { row, column: Math.floor((x - rows[row].x - label) / cw) };
  }

  point(px, py) {
    const spot = this.under(px, py), { focus } = this;
    if (!spot || (focus?.row === spot.row && focus.column === spot.column)) return;
    this.focus = spot;
    audio.play('tick');
  }

  /** Dwa zdania pod tabelą: [tekst, ruch wpisany w miejsce {move}]. */
  get lines() {
    const { focus, now } = this;
    if (!focus) return this.phase === 'insurance' ? [[t('sheet.insurance')], [t('sheet.never')]] : [[t('sheet.how')], [t('sheet.strip')]];
    const { row, column } = focus, code = SHEET[row].codes[column], here = focus === now;
    const you = rowName(SHEET[row], here && SHEET[row].kind !== 'pair' ? now.sum : null), lines = [[t('sheet.cell', { you, up: DEALER[column] }), decode(code)]];
    if (FALLBACK[code]) lines.push([t('sheet.or'), FALLBACK[code]]);
    else if (here) lines.push([t('sheet.here')]);
    return lines;
  }

  /** Dla czytnika ekranu. */
  get spoken() { return [t('sheet.title'), ...this.lines.map(([text, move]) => text.replace('{move}', move ? find(`moves.${move}`)[0] : ''))].join('. '); }

  mark(s, x, y) {
    const { at, age, focus } = this, { rows, cw, rh, label, legend } = at;
    if (focus) {
      // świeci tylko droga do pola: od nazwy wiersza w prawo i od karty krupiera w dół
      const mine = rows[focus.row];
      rows.forEach((row, r) => {
        const same = r === focus.row, above = row.x === mine.x && r < focus.row;
        if (!same) s.tint(x + row.x, y + row.y, label - 1, rh - 1, DIM);
        for (let c = 0; c < 10; c++) if (!(same && c <= focus.column) && !(above && c === focus.column)) s.tint(x + row.x + label + c * cw, y + row.y, cw - 1, rh - 1, DIM);
      });
      for (const block of at.blocks) for (let c = 0; c < 10; c++) if (block.x !== mine.x || c !== focus.column) s.tint(x + block.x + label + c * cw, y + block.y, cw - 1, 10, DIM);
      const fx = x + mine.x + label + focus.column * cw, fy = y + mine.y, bright = age % 0.9 < 0.55;
      s.frame(fx - 2, fy - 2, cw + 3, rh + 3, 'n0').frame(fx - 1, fy - 1, cw + 1, rh + 1, bright ? 'g5' : 'g4');
    }
    this.lines.forEach(([text, move], i) => {
      const [before, after = ''] = text.split('{move}'), name = move ? find(`moves.${move}`)[0] : '';
      const wide = small7.measure(before + name + after), ty = y + legend[1] + 11 + i * 9;
      let tx = x + legend[0] + Math.round((legend[2] - wide) / 2);
      tx = small7.draw(s, before, tx, ty, i ? 'i1' : 'i3');
      if (move) small7.draw(s, after, small7.draw(s, name, tx, ty, inkOf(move)), ty, i ? 'i1' : 'i3');
    });
  }
}
