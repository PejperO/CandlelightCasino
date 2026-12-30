/* Ściąga do bandyty: co płaci każda trójka i jak często trafia się na którejkolwiek z linii. Liczby są policzone z taśm, co do sztuki. */
import { small7 } from '../../art/font.js';
import { heading, notes, row } from '../../art/leaflet.js';
import { mini } from '../../art/tables/symbols.js';
import { SHARE } from '../../game/bandit/pool.js';
import { LINES, PAIR, PAYS, odds } from '../../game/bandit/reels.js';
import { money } from '../../game/talk.js';
import { find, t } from '../../i18n/index.js';
import { Sheet } from '../sheet.js';

export class BanditSheet extends Sheet {
  get size() { return [372, 196]; }

  mark(s, x, y) {
    const { deep, last, back, pool, bet } = this.table.seat, { hit, lines } = odds(), head = find('sheet.bandit.head'), left = x + 12, w = 160, columns = [98, w], paid = new Set((last?.wins || []).map(({ symbol, count }) => (count === 2 ? 'pair' : symbol)));
    let at = y + 28;
    row(s, head[0], left, at, w, columns.map((right, i) => [head[i + 1], right, 'g3']), { ink: 'g3' });
    s.rect(left, at + 9, w, 1, 'n3');
    at += 14;
    for (const [id, times] of [...Object.entries(PAYS), ['pair', PAIR]]) {
      const symbol = id === 'pair' ? 'shoe' : deep && id === 'bolec' ? 'skull' : id;
      row(s, '', left, at, w, [[`x${times}`, columns[0]], [t('sheet.bandit.one', { n: money(Math.round(1 / lines[id])) }), columns[1], 'i3']], { lit: paid.has(id) });
      for (let k = 0; k < 3; k++) if (id !== 'pair' || k < 2) s.blit(mini(symbol), left + 1 + k * 13, at - 2); else s.rect(left + 6 + k * 13, at + 3, 2, 1, 'n4');
      at += 12;
    }
    // pięć linii w pięciu małych oknach
    at = heading(s, t('sheet.bandit.lines'), left, at + 3, w);
    LINES.forEach((rows, i) => {
      const gx = left + 2 + i * 33;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const on = rows[c] === r; s.rect(gx + c * 8, at + r * 7, 7, 6, on ? 'g2' : 'n2'); if (on) s.rect(gx + 1 + c * 8, at + 1 + r * 7, 5, 4, 'g4'); }
    });
    const rx = x + 188, point = (n) => (n * 100).toFixed(1).replace('.', t('units.point'));
    const texts = find('sheet.bandit.notes').map((text) => text.replace('{wild}', t(`bandit.symbols.${deep ? 'skull' : 'bolec'}`)).replace('{back}', point(back)).replace('{hit}', Math.round(hit * 100)).replace('{share}', Math.round(SHARE * 100)).replace('{one}', money(Math.round(1 / pool.chance(bet)))).replace('{bet}', money(bet)));
    notes(s, texts.map((text) => text.charAt(0).toUpperCase() + text.slice(1)), rx, heading(s, t('sheet.bandit.how'), rx, y + 28, 172), 172);
  }
}
