/* Ściąga do bakarata: szanse i marża trzech pól oraz tabelka, kiedy bank bierze trzecią kartę. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { SPOTS, draws, points } from '../../game/baccarat/round.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

const share = (value, digits) => `${(value * 100).toFixed(digits).replace('.', t('units.point'))}%`;
/** Wartości trzeciej karty gracza, przy których bank z taką sumą dobiera, krótko: "0-7, 9". */
function when(sum) {
  const list = Array.from({ length: 10 }, (_, third) => third).filter((third) => draws(sum, third)), runs = [];
  for (const n of list) if (runs.at(-1)?.[1] === n - 1) runs.at(-1)[1] = n; else runs.push([n, n]);
  return list.length === 10 ? t('sheet.baccarat.any') : list.length ? runs.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ') : t('sheet.baccarat.none');
}

export class BaccaratSheet extends Sheet {
  get size() { return [372, 196]; }

  mark(s, x, y) {
    const { seat } = this.table, head = find('sheet.baccarat.head'), left = x + 12, w = 176, columns = [98, 136, w];
    let at = y + 28;
    row(s, head[0], left, at, w, columns.map((right, i) => [head[i + 1], right, 'g3']), { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 14;
    for (const [id, { pays, chance, edge }] of Object.entries(SPOTS)) {
      row(s, t(`baccarat.${id}`), left, at, w, [[share(chance, 1), columns[0], 'i3'], [`${String(pays).replace('.', t('units.point'))}:1`, columns[1]], [share(edge, 2), columns[2], edge > 0.1 ? 'r5' : 'e5']], { lit: Boolean(seat.bets[id]) });
      at += 13;
    }
    at = heading(s, t('sheet.baccarat.third'), left, at + 6, w);
    for (const line of small7.wrap(t('sheet.baccarat.draws'), w)) { small7.draw(s, line, left, at, 'i2'); at += 9; }
    at += 4;
    // suma banku z dwóch kart w ostatnim rozdaniu się świeci
    const last = seat.last?.player.length > 2 ? points(seat.last.banker.slice(0, 2)) : null;
    [[0, 1, 2], [3], [4], [5], [6], [7]].forEach((sums, i) => {
      const cx = left + (i % 2) * 94, cy = at + Math.floor(i / 2) * 13, name = sums.length > 1 ? `${sums[0]}-${sums.at(-1)}` : String(sums[0]);
      row(s, `${name}:`, cx + 2, cy, 76, [[when(sums[0]), 76]], { ink: 'i4', lit: sums.includes(last) });
    });
    const rx = x + 202;
    notes(s, find('sheet.baccarat.notes'), rx, heading(s, t('sheet.baccarat.how'), rx, y + 28, 158), 158);
  }
}
