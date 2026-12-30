/* Panel z kluczem do wieży. Leży nad salą, dopóki ktoś nie kupi albo nie odłoży tego na później. */
import { royal10, small7 } from '../art/font.js';
import { KEY as ART } from '../art/tower.js';
import { button, plaque } from '../art/ui.js';
import { ease } from '../core/anim.js';
import { KEY } from '../game/guest.js';
import { money } from '../game/talk.js';
import { find, t } from '../i18n/index.js';
import { DARKER } from '../gfx/palette.js';

const W = 236, H = 142, BIG = ART.outlined('g2');

export class Offer {
  /** buy: co zrobić po zapłaceniu, close: co po odłożeniu. */
  constructor(guest, { buy, close }) { Object.assign(this, { guest, buy, close, age: 0 }); }

  update(dt) { this.age += dt; }

  draw(s, ui) {
    const { guest, age } = this, { price, reserve } = KEY, missing = price + reserve - guest.balance, can = missing <= 0;
    const x = Math.round((s.w - W) / 2), y = Math.round((s.h - H) / 2 + (1 - ease.out(Math.min(1, age / 0.25))) * 14), left = x + 48;
    s.tint(0, 0, s.w, s.h, DARKER, 0.62);
    s.shadow(plaque(W, H), x + 3, y + 4).blit(plaque(W, H, { edge: 'g3' }), x, y);
    s.shadow(BIG, x + 18, y + 25 + Math.round(Math.sin(age * 2) * 1.5)).blit(BIG, x + 16, y + 22 + Math.round(Math.sin(age * 2) * 1.5));
    royal10.draw(s, t('tower.key.title'), left, y + 11, 'n0');
    royal10.draw(s, t('tower.key.title'), left, y + 10, 'g4');
    s.rect(left, y + 24, W - 60, 1, 'g1');
    let line = y + 30;
    for (const text of find('tower.key.text')) for (const row of small7.wrap(text, W - 62)) { small7.draw(s, row, left, line, 'i3'); line += small7.line; }
    const note = can ? t('tower.key.note', { reserve: money(reserve) }) : t('tower.key.missing', { sum: money(missing) });
    for (const row of small7.wrap(note, W - 62)) { small7.draw(s, row, left, line + 3, can ? 'e5' : 'r5'); line += small7.line; }
    const buy = [x + W - 124, y + H - 30, 112, 22], later = [x + 12, y + H - 30, 92, 22];
    s.blit(button({ w: later[2], h: later[3], ramp: 'n', label: t('tower.key.later'), small: true, ...ui.button('offer-later', later, t('tower.key.later'), () => this.close(), { keys: ['escape', 'q'] }) }), later[0], later[1]);
    s.blit(button({ w: buy[2], h: buy[3], ramp: 'g', label: t('tower.key.buy', { sum: money(price) }), small: true, off: !can, ...ui.button('offer-buy', buy, t('tower.key.buyLabel', { sum: money(price) }), () => this.buy(), { off: !can, keys: ['enter', ' '] }) }), buy[0], buy[1]);
  }
}
