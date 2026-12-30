/* Ściąga do ruletki: ile numerów obejmuje każdy zakład, jaka jest szansa i ile płaci. Świeci się to, co leży na stole. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { disc } from '../../art/tables/disc.js';
import { chipAt, drawCells, gridLayout } from '../../art/tables/layout.js';
import { SPOTS, WHEEL } from '../../game/roulette/wheel.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

/** Rodzaje zakładów z liczbą numerów. */
const KINDS = [['number', 1, 'straight'], ['split', 2], ['street', 3], ['corner', 4], ['line', 6], ['dozen', 12], ['column', 12], ['even', 18]];

/** Przykładowe miejsca na żeton i ile numerów obejmują. */
const EXAMPLES = [['n2', 1], ['split-4-7', 2], ['street-16-17-18', 3], ['corner-10-11-13-14', 4], ['line-4-5-6-7-8-9', 6]];

export class RouletteSheet extends Sheet {
  get size() { return [372, 196]; }

  mark(s, x, y) {
    const head = find('sheet.roulette.head'), kinds = new Set(Object.keys(this.table.seat.bets).map((spot) => SPOTS[spot].kind)), left = x + 12, w = 176, columns = [113, 150, w];
    let at = y + 28;
    row(s, head[0], left, at, w, columns.map((right, i) => [head[i + 1], right, 'g3']), { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 14;
    for (const [kind, numbers, own = kind] of KINDS) {
      row(s, t(`sheet.roulette.rows.${kind}`), left, at, w, [[String(numbers), columns[0], 'i3'], [`${((numbers / WHEEL.length) * 100).toFixed(1).replace('.', t('units.point'))}%`, columns[1], 'i3'], [`${36 / numbers - 1}:1`, columns[2]]], { lit: kinds.has(own) });
      at += 13;
    }
    // mały wycinek sukna: tyle numerów obejmuje żeton w tym miejscu
    const grid = gridLayout({ x: left - 12, y: at + 6, cw: 13, ch: 12, low: 0, zero: 13, side: 0 });
    drawCells(s, grid, 18);
    for (const [spot, n] of EXAMPLES) { const [cx, cy] = chipAt(grid, spot), art = disc(n); s.blit(art, cx - art.w / 2, cy - 7); }
    small7.wrap(t('sheet.roulette.where'), w - 88).forEach((line, i) => small7.draw(s, line, left + 90, at + 6 + i * 9, 'i3'));
    const rx = x + 202;
    notes(s, find('sheet.roulette.notes'), rx, heading(s, t('sheet.roulette.how'), rx, y + 28, 158), 158);
  }
}

