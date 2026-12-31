/*
 * Kartonik położony na środku stołu: zdrapka albo karta stałego gościa. Stół pod spodem ciemnieje, Bolec gada dalej,
 * a na panelu zostają tylko przyciski kartonika.
 */
import { Particles } from '../art/fx.js';
import { button } from '../art/ui.js';
import { Spring } from '../core/anim.js';
import { DARKER } from '../gfx/palette.js';

/** Kto po tym dziedziczy, ustawia w resize() pola x, y, w i h oraz podaje paint(s, x, y) i buttons. */
export class Slip {
  constructor(table) {
    Object.assign(this, { table, age: 0, busy: true });
    this.drop = new Spring(1, { stiffness: 120, damping: 14 });
    this.drop.target = 0;
    this.fx = new Particles();
  }

  press() {}

  drag() {}

  lift() {}

  update(dt) {
    this.age += dt;
    this.drop.update(dt);
    this.fx.update(dt);
  }

  draw(s, ui) {
    const { table } = this;
    s.tint(0, 0, s.w, s.h, DARKER).tint(0, 0, s.w, s.h, DARKER, 0.5);
    table.drawJoker(s);
    table.drawSpeech(s);
    this.paint(s, this.x, this.y - Math.round(this.drop.value * (this.h + 40)));
    this.fx.draw(s);
    this.panel(s, ui);
  }

  /** Ile miejsca mają razem dwa przyciski. */
  get reach() { return 220; }

  /** Najwyżej dwa przyciski: { id, ramp, label, act, keys }. */
  panel(s, ui) {
    const { at, rooms } = this.table, list = this.buttons, gap = 4, all = list.length > 1 ? this.reach : 168, w = Math.floor((all - gap * (list.length - 1)) / list.length);
    s.blit(rooms.glow[1].crop(0, at.panelY, s.w, s.h - at.panelY), 0, at.panelY);
    list.forEach(({ id, ramp, label, act, keys = [' ', 'enter'] }, i) => {
      const box = [Math.round(at.cx - all / 2) + i * (w + gap), at.panelY + 12, w, 31];
      s.blit(button({ w, h: 31, ramp, label, ...ui.button(id, box, label, act, { keys }) }), box[0], box[1]);
    });
  }
}
