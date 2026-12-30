/* Ściąga do kości: na ile sposobów wypada każda suma, co płacą zakłady i ile bierze kasyno. Świeci się to, na czym leżą żetony. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { tinyDie } from '../../art/tables/craps.js';
import { EDGE, TOP, ways } from '../../game/craps/dice.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

/** Wiersze tabelki: [nazwa, pola, ile płaci]. */
const ROWS = [['pass', ['pass'], '1:1'], ['dont', ['dont'], '1:1'], ['odds', ['odds'], '6:5, 3:2, 2:1'], ['six', ['n6', 'n8'], '7:6'], ['five', ['n5', 'n9'], '7:5'], ['four', ['n4', 'n10'], '9:5'], ['field', ['field'], '1:1, 2:1, 3:1']];
const STEP = 15;

export class CrapsSheet extends Sheet {
  get size() { return [372, 196]; }

  mark(s, x, y) {
    const { bets, point } = this.table.seat, head = find('sheet.craps.head'), left = x + 12, w = 168, columns = [134, w];
    // góra: 36 rzutów ułożonych w słupki
    const base = y + 71;
    for (let sum = 2; sum <= 12; sum++) {
      const bx = left + (sum - 2) * STEP + 2, seven = sum === 7, on = sum === point;
      for (let i = 0; i < ways(sum); i++) s.rect(bx, base - (i + 1) * 6, STEP - 3, 5, seven ? 'r3' : on ? 'g3' : 'n4').rect(bx, base - (i + 1) * 6, STEP - 3, 1, seven ? 'r4' : on ? 'g5' : 'n5');
      small7.center(s, String(sum), bx + (STEP - 3) / 2 + 0.5, base + 2, seven ? 'r5' : on ? 'g5' : 'i3');
    }
    s.blit(tinyDie(3), left + 2, y + 29).blit(tinyDie(4), left + 14, y + 29);
    small7.wrap(t('sheet.craps.rolls'), 40).slice(0, 2).forEach((line, i) => small7.draw(s, line, left + w - 38, y + 29 + i * 9, 'i1'));
    let at = base + 16;
    row(s, head[0], left, at, w, columns.map((right, i) => [head[i + 1], right, 'g3']), { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 13;
    for (const [id, spots, pays] of ROWS) {
      row(s, t(`sheet.craps.rows.${id}`), left, at, w, [[pays, columns[0]], [`${(EDGE[spots[0]] * 100).toFixed(1).replace('.', t('units.point'))}%`, columns[1], 'i3']], { lit: spots.some((spot) => bets[spot]) });
      at += 12;
    }
    const rx = x + 196;
    notes(s, find('sheet.craps.notes').map((text) => text.replace('{top}', TOP)), rx, heading(s, t('sheet.craps.how'), rx, y + 28, 164), 164);
  }
}
