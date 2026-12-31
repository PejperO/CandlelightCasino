/* Rachunek za pobyt: długi pasek papieru, który rozwija się pozycja po pozycji. */
import { money } from '../../game/talk.js';
import { royal10 } from '../font.js';
import { entry, letterhead, stamp } from '../receipt.js';

export const BILL_W = 152;
const ROW = 12;

/** rows: lista [opis, kwota], shown: ile już widać (z ułamkiem, bo papier jedzie płynnie), sum: [opis, kwota], paid: z pieczątką. */
export function bill(title, rows, shown, sum, paid) {
  const all = 26 + rows.length * ROW + 24, long = Math.round(Math.min(all, 30 + shown * ROW + Math.max(0, shown - rows.length) * 12)), s = letterhead(BILL_W, all, title);
  rows.forEach(([label, price], i) => { if (i < Math.floor(shown)) entry(s, 25 + i * ROW, label, money(price), 'n2', BILL_W - 11); });
  if (shown > rows.length) {
    const y = 27 + rows.length * ROW, text = money(sum[1]);
    s.rect(8, y, BILL_W - 16, 1, 'n2').rect(8, y + 2, BILL_W - 16, 1, 'n2');
    royal10.draw(s, sum[0], 9, y + 6, 'n2');
    royal10.draw(s, text, BILL_W - 11 - royal10.measure(text), y + 6, 'r3');
  }
  if (paid) s.blit(stamp('B'), BILL_W - 76, 30);
  return s.crop(0, 0, BILL_W, long); // papier wysuwa się w dół, więc widać wszystko, co już policzone
}
