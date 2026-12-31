/* Ściąga do Pięciu płomieni: ile płaci każda odpowiedź przy pierwszej karcie. Świeci się ta, która leży na stole. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { chances } from '../../game/flames/flames.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

const RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];

export class FlamesSheet extends Sheet {
  get size() { return [340, 196]; }

  /** Karta, która leży teraz na stole. */
  prepare() { const { seat: { round, playing } } = this.table; this.now = playing ? round.card.rank : ''; }

  mark(s, x, y) {
    const head = find('sheet.flames.head'), left = x + 12, w = 140, columns = [92, w], say = (n) => (n ? `x${n.toFixed(2).replace('.', t('units.point'))}` : '-');
    let at = y + 28;
    row(s, head[0], left, at, w, columns.map((right, i) => [head[i + 1], right, 'g3']), { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 14;
    for (const rank of RANKS) {
      const { up, down } = chances([{ rank, suit: 'spade' }]);
      row(s, rank, left, at, w, [[say(up.times), columns[0]], [say(down.times), columns[1]]], { lit: rank === this.now });
      at += 11;
    }
    const rx = x + 170;
    const end = notes(s, find('sheet.flames.notes'), rx, heading(s, t('sheet.flames.how'), rx, y + 28, 158), 158);
    small7.wrap(t('sheet.flames.last'), 158).forEach((line, i) => small7.draw(s, line, rx, end + 4 + i * 9, 'r4'));
  }
}
