/* Ściąga do wyroczni: układy z przykładem i wypłatą, a obok, co zatrzymać, od najlepszego. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { pip } from '../../art/suits.js';
import { PAYS, read5 } from '../../game/oracle/draw.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

const ROWS = [
  ['royal', '10♠ J♠ Q♠ K♠ A♠'], ['straightFlush', '5♥ 6♥ 7♥ 8♥ 9♥'], ['quads', '9♠ 9♥ 9♦ 9♣'], ['full', 'K♠ K♦ K♣ 4♥ 4♠'], ['flush', '2♦ 6♦ 9♦ J♦ K♦'],
  ['straight', '6♠ 7♥ 8♣ 9♦ 10♠'], ['trips', '7♠ 7♥ 7♦'], ['twoPair', 'Q♠ Q♥ 5♣ 5♦'], ['jacks', 'J♠ J♥'],
];
const SUIT = { '♠': 'spade', '♥': 'heart', '♦': 'diamond', '♣': 'club' };

export class OracleSheet extends Sheet {
  get size() { return [376, 200]; }

  /** Układ, który gracz ma teraz na stole. */
  prepare() { const { seat: { round, playing } } = this.table; this.now = playing ? read5(round.dealt).kind : 0; }

  mark(s, x, y) {
    const head = find('sheet.oracle.head'), left = x + 12, w = 190;
    let at = y + 28;
    row(s, head[0], left, at, w, [[head[1], w, 'g3']], { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 15;
    ROWS.forEach(([name, sample], i) => {
      const kind = ROWS.length - i, lit = kind === this.now;
      row(s, t(`oracle.hands.${name}`), left, at, w, [[`x${PAYS[kind]}`, w]], { lit });
      let cx = left + 84;
      for (const card of sample.split(' ')) {
        const suit = SUIT[card.at(-1)], red = suit === 'heart' || suit === 'diamond';
        cx = small7.draw(s, card.slice(0, -1), cx, at, red ? 'r5' : 'i3');
        s.blit(pip(suit, red ? 'r4' : lit ? 'i4' : 'i2'), cx, at);
        cx += 8;
      }
      at += 15;
    });
    const rx = x + 216, rw = 150;
    at = heading(s, t('sheet.oracle.plan'), rx, y + 28, rw);
    find('sheet.oracle.order').forEach((line, i) => { small7.draw(s, `${i + 1}.`, rx, at, 'g3'); for (const part of small7.wrap(line, rw - 14)) { small7.draw(s, part, rx + 13, at, 'i3'); at += 9; } at += 2; });
    notes(s, find('sheet.oracle.notes'), rx, heading(s, t('sheet.oracle.how'), rx, at + 3, rw), rw, 'i2');
  }
}
