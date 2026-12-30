/*
 * Ściąga w Szkółce: tabela strategii wysuwa się nad stół, a gra pod spodem stoi dokładnie tam, gdzie stała.
 * Od razu świeci się pole dla bieżącej ręki. Palcem albo myszą można czytać każde inne.
 */
import { drawSheet, inkOf, rowName } from '../art/sheet.js';
import { small7 } from '../art/font.js';
import { button, iconButton } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Spring } from '../core/anim.js';
import { DEALER, FALLBACK, SHEET, decode, locate } from '../game/strategy.js';
import { total } from '../game/deck.js';
import { C, DARKER } from '../gfx/palette.js';
import { find, t } from '../i18n/index.js';

const LABEL = 27; // kolumna z nazwami wierszy
const HEAD = 17, TOP = 12, FOOT = 31, GAP = 3, TITLE = 9, BACK = 29;
/** Tyle CSS px od bocznej krawędzi telefon może uznać dotknięcie za początek gestu Wstecz. */
const EDGE = 40;
/** Przygaszone pole: ciemniejsze, ale tło karty zostaje. */
const DIM = DARKER.map((to, from) => (from === C.n1 ? from : to));

/** Układ karty dla ekranu. W pionie jedna kolumna, w poziomie dwie: sumy obok par. */
export function sheetLayout({ w, h, portrait, safe }) {
  const room = { x: safe.left + 1, y: safe.top + 1, w: w - safe.left - safe.right - 2, h: h - safe.top - Math.round(safe.bottom * 0.45) - 2 };
  const columns = portrait ? [['hard', 'soft', 'pair']] : [['hard', 'soft'], ['pair']], lines = Math.max(...columns.map((kinds) => SHEET.filter(({ kind }) => kinds.includes(kind)).length));
  const cw = Math.min(17, Math.floor((room.w - 10 - columns.length * LABEL - (columns.length - 1) * 8) / (columns.length * 10))), wide = LABEL + cw * 10;
  // najpierw to, co musi być, a potem po kolei: przycisk pod kartą, tytuły części i wyższe wiersze
  let spare = room.h - (8 + HEAD + TOP + (portrait ? FOOT : 0)) - (columns[0].length - 1) * GAP - lines * 9;
  const back = portrait && spare >= BACK + 3;
  if (back) spare -= BACK + 3;
  const titled = spare >= columns[0].length * TITLE;
  if (titled) spare -= columns[0].length * TITLE;
  const rh = 9 + Math.min(3, Math.floor(spare / lines)), rows = [], titles = [], blocks = [], y0 = 4 + HEAD;
  const ends = columns.map((kinds, i) => {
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
  const legend = [blocks.at(-1).x, ends.at(-1) + 2, wide - 1], cardW = 9 + columns.length * (wide + 8) - 8, cardH = Math.max(...ends, legend[1] + FOOT - 2) + 3;
  const x = Math.round(room.x + (room.w - cardW) / 2), y = room.y + Math.floor((room.h - cardH - (back ? BACK + 3 : 0)) / 2);
  return { card: [x, y, cardW, cardH], blocks, rows, titles, legend, cw, rh, label: LABEL, back: back ? [x, y + cardH + 3, cardW, BACK] : null };
}

export class Sheet {
  constructor(table) {
    this.table = table;
    this.open = true;
    this.age = 0;
    this.phase = table.phase;
    this.now = this.focus = this.hand();
    this.slide = new Spring(table.screen.h, { stiffness: 260, damping: 27 });
    this.slide.target = 0;
    this.resize(table.screen);
    audio.play('slide');
  }

  resize(screen) { this.at = sheetLayout(screen); this.height = screen.h; }

  get moving() { return this.slide.moving; }

  /** Pole dla ręki, która właśnie czeka na ruch. Zapamiętane, bo chowająca się ściąga jest jeszcze widoczna, gdy gra już idzie dalej. */
  hand() {
    if (this.phase !== 'play') return null;
    const { seat } = this.table, { hand: { cards }, up } = seat.round;
    return { ...locate(cards, up, seat.options()), sum: total(cards).sum };
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.slide.target = this.height;
    audio.play('slide');
    this.table.studied();
  }

  update(dt) { this.age += dt; this.slide.update(dt); }

  /* ---------- palec i mysz ---------- */

  /** Pole pod punktem na ekranie. */
  under(px, py) {
    const { card, rows, cw, rh, label } = this.at, x = px - card[0], y = py - card[1];
    const row = rows.findIndex((it) => y >= it.y && y < it.y + rh && x >= it.x + label && x < it.x + label + cw * 10);
    return row < 0 ? null : { row, column: Math.floor((x - rows[row].x - label) / cw) };
  }

  /**
   * Stuknięcie obok karty ją chowa, ale nie przy krawędzi telefonu. Gest Wstecz zaczyna się od dotknięcia, które przeglądarka
   * najpierw oddaje stronie, więc ściąga zamknęłaby się sama, a Wstecz cofnęłoby od razu jeszcze jeden krok.
   */
  press(px, py) {
    const [x, y, w, h] = this.at.card, { game, screen } = this.table, edge = game.hover ? 0 : EDGE / screen.unit;
    if (px >= x && py >= y && px <= x + w && py <= y + h) this.point(px, py);
    else if (px >= edge && px <= screen.w - edge) this.close();
  }

  point(px, py) {
    const spot = this.under(px, py), { focus } = this;
    if (!spot || (focus?.row === spot.row && focus.column === spot.column)) return;
    this.focus = spot;
    audio.play('tick');
  }

  /* ---------- klatka ---------- */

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

  draw(s, ui) {
    const { at, slide, age, focus } = this, { card: [x, top, w, h], rows, cw, rh, label, legend } = at;
    const y = top + Math.round(slide.value), dark = 1.6 * Math.max(0, 1 - slide.value / this.height);
    s.tint(0, 0, s.w, s.h, DARKER, Math.min(1, dark));
    if (dark > 1) s.tint(0, 0, s.w, s.h, DARKER, dark - 1);
    const art = drawSheet(at, { title: t('sheet.title'), ...Object.fromEntries(['hard', 'soft', 'pair'].map((kind) => [kind, t(`sheet.${kind}`)])), moves: find('moves') });
    s.shadow(art, x + 2, y + 4).blit(art, x, y);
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
    if (!this.open) return;
    const close = () => this.close(), box = [x + w - 23, y + 1, 22, 22], state = ui.button('sheet-close', box, t('sheet.closeLabel'), close, { keys: ['escape', 't'] });
    s.blit(iconButton('clear', state), x + w - 21, y + 3);
    if (!at.back) return;
    const [bx, by, bw, bh] = at.back, shown = by + Math.round(slide.value), back = ui.button('sheet-back', [bx, shown, bw, bh], t('sheet.closeLabel'), close, { keys: [' ', 'enter'] });
    s.blit(button({ w: bw, h: bh, ramp: 'n', label: t('sheet.back'), ...back }), bx, shown);
  }
}
