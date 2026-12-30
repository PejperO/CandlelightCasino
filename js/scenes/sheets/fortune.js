/* Ściąga do koła: ile miejsc zajmuje pole, ile płaci i ile z każdej monety średnio wraca. Świeci się to, na czym leżą żetony. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { TONES, digits, isNumber, trialMark } from '../../art/tables/fortune.js';
import { FIELDS, HOARD, JOUST, PAYS, VAULT, back, count } from '../../game/fortune/wheel.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

const TOP = { joust: JOUST.at(-1), vault: Math.max(...VAULT), dragon: HOARD.at(-1) };

export class FortuneSheet extends Sheet {
  get size() { return [372, 196]; }

  mark(s, x, y) {
    const { bets, last } = this.table.seat, head = find('sheet.fortune.head'), left = x + 12, w = 168, columns = [78, 122, w], on = Object.keys(bets).length ? bets : last?.bets ?? {};
    let at = y + 28;
    row(s, head[0], left, at, w, columns.map((right, i) => [head[i + 1], right, 'g3']), { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 15;
    for (const id of FIELDS) {
      const [, base, light, ink] = TONES[id], number = isNumber(id);
      row(s, number ? '' : t(`fortune.names.${id}`).toLowerCase(), left + 17, at, w - 17, [[String(count(id)), columns[0] - 17, 'i3'], [number ? `${PAYS[id]}:1` : t('sheet.fortune.upto', { n: TOP[id] }), columns[1] - 17], [`${(back(id) * 100).toFixed(1).replace('.', t('units.point'))}%`, columns[2] - 17, 'i3']], { lit: Boolean(on[id]) });
      s.panel(left, at - 3, 14, 13, 'n0', 1).panel(left + 1, at - 2, 12, 11, base, 1).rect(left + 2, at - 2, 10, 1, light);
      if (number) small7.center(s, digits(id), left + 7.5, at, ink); else s.blit(trialMark(id), left + 3, at - 1);
      at += 16;
    }
    const rx = x + 196;
    notes(s, find('sheet.fortune.notes'), rx, heading(s, t('sheet.fortune.how'), rx, y + 28, 164), 164);
  }
}
