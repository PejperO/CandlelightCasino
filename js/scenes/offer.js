/*
 * Tabliczka nad salą: obrazek, kilka zdań i dwa przyciski. Leży tam, dopóki ktoś nie wybierze jednego z nich.
 * Tak wygląda i propozycja kupna klucza do wieży, i uprzedzenie, co czeka za drzwiami na dwór.
 */
import { royal10, small7 } from '../art/font.js';
import { exitArt } from '../art/hall/exit.js';
import { KEY as ART } from '../art/tower.js';
import { button, plaque } from '../art/ui.js';
import { ease } from '../core/anim.js';
import { KEY } from '../game/guest.js';
import { money } from '../game/talk.js';
import { find, t } from '../i18n/index.js';
import { DARKER } from '../gfx/palette.js';

const W = 236, H = 142;

class Sign {
  /**
   * art: obrazek po lewej. words(): { title, text, note, ink } w bieżącym języku. choices(): [lewy, prawy] przycisk,
   * { id, w, label, spoken, act, ramp, off }. Lewy to zawsze ten bezpieczny, więc działa też na Escape.
   */
  constructor(spec) { Object.assign(this, spec, { age: 0 }); }

  update(dt) { this.age += dt; }

  draw(s, ui) {
    const { age, art } = this, { title, text, note, ink } = this.words(), [no, yes] = this.choices();
    const x = Math.round((s.w - W) / 2), y = Math.round((s.h - H) / 2 + (1 - ease.out(Math.min(1, age / 0.25))) * 14), left = x + 48, float = Math.round(Math.sin(age * 2) * 1.5), at = Math.round(x + 24 - art.w / 2);
    s.tint(0, 0, s.w, s.h, DARKER, 0.62);
    s.shadow(plaque(W, H), x + 3, y + 4).blit(plaque(W, H, { edge: 'g3' }), x, y);
    s.shadow(art, at + 2, y + 25 + float).blit(art, at, y + 22 + float);
    royal10.draw(s, title, left, y + 11, 'n0');
    royal10.draw(s, title, left, y + 10, 'g4');
    s.rect(left, y + 24, W - 60, 1, 'g1');
    let line = y + 30;
    for (const part of text) for (const row of small7.wrap(part, W - 62)) { small7.draw(s, row, left, line, 'i3'); line += small7.line; }
    for (const row of small7.wrap(note, W - 62)) { small7.draw(s, row, left, line + 3, ink); line += small7.line; }
    const place = ({ id, w, label, spoken = label, act, ramp = 'n', off = false }, bx, keys) => {
      const box = [bx, y + H - 30, w, 22];
      s.blit(button({ w, h: 22, ramp, label, small: true, off, ...ui.button(id, box, spoken, act, { off, keys }) }), box[0], box[1]);
    };
    place(no, x + 12, ['escape', 'q']);
    place(yes, x + W - 12 - yes.w, ['enter', ' ']);
  }
}

const BIG = ART.outlined('g2');
/** Klucz do wieży. buy: co zrobić po zapłaceniu, close: co po odłożeniu. */
export function keySign(guest, { buy, close }) {
  const { price, reserve } = KEY, missing = () => price + reserve - guest.balance;
  return new Sign({
    art: BIG,
    words: () => ({ title: t('tower.key.title'), text: find('tower.key.text'), ...(missing() <= 0 ? { note: t('tower.key.note', { reserve: money(reserve) }), ink: 'e5' } : { note: t('tower.key.missing', { sum: money(missing()) }), ink: 'r5' }) }),
    choices: () => [
      { id: 'offer-later', w: 92, label: t('tower.key.later'), act: close },
      { id: 'offer-buy', w: 112, label: t('tower.key.buy', { sum: money(price) }), spoken: t('tower.key.buyLabel', { sum: money(price) }), act: buy, ramp: 'g', off: missing() > 0 },
    ],
  });
}

/** Drzwi na dwór: za nimi kończy się historia, ale nie gra. */
export function exitSign({ leave, close }) {
  return new Sign({
    art: exitArt(),
    words: () => ({ title: t('story.sign.title'), text: find('story.sign.text'), note: t('story.sign.note'), ink: 'b4' }),
    choices: () => [{ id: 'exit-stay', w: 100, label: t('story.sign.stay'), act: close, ramp: 'e' }, { id: 'exit-go', w: 100, label: t('story.sign.go'), act: leave }],
  });
}
