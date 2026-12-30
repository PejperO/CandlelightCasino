/*
 * Karta stałego gościa: jedno pole za każdy dzień, w którym ktoś tu zagląda. Kładzie się na stole przy pierwszym siadaniu
 * danego dnia, a jedno stuknięcie przybija pieczątkę, daje monety i chowa kartę.
 */
import { royal10, small7, tiny5 } from '../art/font.js';
import { TICKET_ICON, paper, seal } from '../art/ticket.js';
import { audio } from '../core/audio.js';
import { PRIZES } from '../game/seat.js';
import { t } from '../i18n/index.js';
import { Slip } from './slip.js';

const LAST = PRIZES.length - 1;

export class Visit extends Slip {
  /** finish(pole, ile monet) */
  constructor(table, finish) {
    super(table);
    Object.assign(this, { finish, field: table.seat.ledger.visits % PRIZES.length, signed: 0 });
    audio.play('ticket');
  }

  resize({ w, portrait }) {
    const { at } = this.table;
    if (portrait) {
      // dwa rzędy: cztery pola, a pod nimi dwa i szerokie na finał
      const cw = Math.min(172, w - 12), ch = Math.min(124, at.panelY - 60 - at.hud[1]), side = Math.floor((cw - 22 - 15) / 4), tall = Math.floor((ch - 51) / 2);
      Object.assign(this, { w: cw, h: ch, x: Math.round((w - cw) / 2), y: Math.max(at.hud[1], Math.round((at.panelY - 56 - ch) / 2)) });
      this.fields = PRIZES.map((_, i) => [11 + (i % 4) * (side + 5), 37 + (i > 3 ? tall + 5 : 0), i === LAST ? cw - 22 - 2 * (side + 5) : side, tall]);
    } else {
      const cw = 262, ch = 92, side = 28;
      Object.assign(this, { w: cw, h: ch, x: Math.min(w - cw - 6, Math.round(w / 2 - cw / 2 + 58)), y: Math.max(8, Math.round((at.panelY - ch) / 2) - 6) });
      this.fields = PRIZES.map((_, i) => [11 + i * (side + 4), 38, i === LAST ? cw - 22 - LAST * (side + 4) : side, 42]);
    }
  }

  /** Stuknięcie w kartę działa tak samo jak przycisk. */
  press(x, y) { if (x >= this.x && x < this.x + this.w && y >= this.y && y < this.y + this.h) this.sign(); }

  sign() {
    if (this.signed) return;
    const { table, field, fields: { [field]: [x, y, w, h] } } = this, last = field === LAST;
    this.signed = 0.001;
    table.seat.sign(); // monety są w portfelu od razu, a licznik dogoni je za chwilę
    audio.play('stamp');
    table.game.shake(last ? 5 : 3, 0.25);
    table.game.buzz(last ? [30, 40, 70] : [20, 30, 40]);
    this.fx.sparks(this.x + x, this.y + y, w, h, last ? 26 : 12, 0.3);
    if (last) { this.fx.confetti(this.x + this.w / 2, this.y + this.h / 2, 40); audio.play('win', 5); }
  }

  update(dt) {
    super.update(dt);
    if (!this.signed) return;
    this.signed += dt;
    if (this.signed > (this.field === LAST ? 1.5 : 0.8)) this.finish(this.field, PRIZES[this.field]);
  }

  get buttons() { return this.signed ? [] : [{ id: 'visit', ramp: 'g', label: t('ticket.take', { total: PRIZES[this.field] }), act: () => this.sign() }]; }

  paint(s, left, top) {
    const { field, signed, fields, table: { seat: { ledger: { name } } } } = this, card = paper(this.w, this.h, t('visit.title'), name ? t('visit.holder', { name }) : t('visit.sub'), fields, 'b');
    s.shadow(card, left + 3, top + 5).blit(card, left, top);
    fields.forEach(([fx, fy, w, h], i) => {
      const x = left + fx, y = top + fy, now = i === field, done = i < field || (now && signed > 0), last = i === LAST, wide = last && w > 60, mid = x + (wide ? 16 : w / 2), art = seal(i), sum = String(PRIZES[i]);
      const round = [Math.round(mid - art.w / 2), y + Math.max(0, Math.round((h - 11 - art.h) / 2))];
      if (now && !signed && this.age % 0.9 < 0.55) s.frame(x - 1, y - 1, w + 2, h + 2, 'g5').frame(x, y, w, h, 'g3');
      if (last && (wide || !done)) s.blit(TICKET_ICON, Math.round(x + (wide ? w - TICKET_ICON.w - 3 : (w - TICKET_ICON.w) / 2)), y + Math.round((h - 11 - TICKET_ICON.h) / 2));
      if (!done && (!last || wide)) {
        // puste miejsce na pieczątkę z numerem dnia
        for (let a = 0; a < 20; a++) if (a % 2) s.set(Math.round(mid - 0.5 + Math.cos((a / 20) * 2 * Math.PI) * 8.4), Math.round(round[1] + 10 + Math.sin((a / 20) * 2 * Math.PI) * 8.4), 'i1');
        tiny5.center(s, String(i + 1), mid, round[1] + 8, 'i0');
      } else if (done && now && signed < 0.07) { const big = art.scale2x(); s.blit(big, Math.round(mid - big.w / 2), round[1] - Math.round(art.h / 2)); } else if (done) s.blit(art, ...round);
      if (last) royal10.center(s, sum, x + w / 2, y + h - 11, 'r3');
      else small7.center(s, sum, x + w / 2, y + h - 9, now ? 'r3' : done ? 'i0' : 'n2');
    });
  }
}
