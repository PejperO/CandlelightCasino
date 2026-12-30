/* Ściąga do hold'emu: układy od najlepszego z przykładem i wypłatą, a obok, kiedy dokładać, a kiedy pasować. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { pip } from '../../art/suits.js';
import { NAMES, hand } from '../../game/holdem/hands.js';
import { PAYS } from '../../game/holdem/odds.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

/** Przykład każdego układu, od wysokiej karty. */
const SAMPLES = ['A♠ J♥ 8♣ 5♦ 2♠', '9♥ 9♣ K♦ 7♠ 4♥', 'J♠ J♦ 6♣ 6♥ A♣', '8♦ 8♠ 8♥ K♣ 3♦', '9♠ 8♥ 7♣ 6♦ 5♠', 'A♥ J♥ 9♥ 6♥ 3♥', '10♣ 10♦ 10♠ 4♥ 4♣', 'Q♥ Q♠ Q♦ Q♣ 7♥', '9♣ 8♣ 7♣ 6♣ 5♣', 'A♠ K♠ Q♠ J♠ 10♠'].map((text) => text.split(' '));
const SUIT = { '♠': 'spade', '♥': 'heart', '♦': 'diamond', '♣': 'club' };

export class HoldemSheet extends Sheet {
  get size() { return [376, 200]; }

  /** Układ, który gracz ma teraz na stole. */
  prepare() {
    const { seat: { round, playing } } = this.table;
    this.now = playing ? hand([...round.mine, ...round.board]).kind : -1;
  }

  mark(s, x, y) {
    const head = find('sheet.holdem.head'), left = x + 12, w = 186;
    let at = y + 28;
    row(s, head[0], left, at, w, [[head[1], w, 'g3']], { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 14;
    for (let kind = NAMES.length - 1; kind >= 0; kind--) {
      const lit = kind === this.now;
      row(s, t(`hands.${NAMES[kind]}`), left, at, w, [[`${PAYS[kind]}:1`, w]], { lit });
      let cx = left + 82;
      for (const card of SAMPLES[kind]) {
        const suit = SUIT[card.at(-1)], rank = card.slice(0, -1), red = suit === 'heart' || suit === 'diamond';
        cx = small7.draw(s, rank, cx, at, red ? 'r5' : 'i3') - 0;
        s.blit(pip(suit, red ? 'r4' : lit ? 'i4' : 'i2'), cx, at);
        cx += 9;
      }
      at += 14;
    }
    const rx = x + 210, rw = 156;
    at = heading(s, t('sheet.holdem.plan'), rx, y + 28, rw);
    at = notes(s, find('sheet.holdem.yes'), rx, at, rw);
    small7.draw(s, t('sheet.holdem.fold'), rx, at, 'r5');
    notes(s, find('sheet.holdem.notes'), rx, heading(s, t('sheet.holdem.how'), rx, at + 13, rw), rw, 'i2');
  }
}

