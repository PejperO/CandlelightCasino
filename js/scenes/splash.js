/*
 * Kurtyna na dzień dobry: znak PejperO, a z szpary w kurtynie ktoś w białej rękawiczce wysuwa świecę.
 * Dotknięcie wpuszcza do środka i przy okazji pozwala przeglądarce grać dźwięk.
 */
import { bigLogo } from '../art/brand.js';
import { small7 } from '../art/font.js';
import { drawArm, drawFlame } from '../art/props.js';
import { glow } from '../art/room.js';
import { suitsRow } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Spring } from '../core/anim.js';
import { t } from '../i18n/index.js';
import { C, LIGHTER } from '../gfx/palette.js';

export class Splash {
  constructor(game) {
    this.game = game;
    this.logo = bigLogo();
    this.arm = new Spring(0, { stiffness: 46, damping: 9 });
    this.age = 0;
  }

  get busy() { return this.age < 1.6 || this.arm.moving; }

  enter() { this.age = 0; this.leaving = false; this.arm.jump(0); audio.scene('splash'); }

  /** Kto jest tu pierwszy raz, najpierw się przedstawia. */
  go() {
    this.leaving = true;
    audio.play('puff');
    this.game.go(this.game.seat.ledger.name === null ? 'hello' : 'menu', {}, { closed: true });
  }

  leave() {}

  resize({ w, h, safe }) {
    const room = h - safe.top - safe.bottom;
    Object.assign(this, { w, h, y: Math.round(room * 0.36) + safe.top - 11, wrist: Math.round(safe.top + room * (h > w ? 0.72 : 0.76)), low: h - safe.bottom - 24 });
  }

  update(dt) {
    this.age += dt;
    this.arm.target = this.age > 0.5 && !this.leaving ? 1 : 0;
    if (this.leaving) this.arm.speed -= dt * 60;
    this.arm.update(dt);
  }

  draw(s, ui) {
    const { w, h, y, logo, age } = this, cx = Math.round(w / 2), time = this.game.time, out = Math.max(0, this.arm.value);
    this.game.drape(s, 1);
    if (out > 0.04) {
      const sway = this.wrist + Math.round(Math.sin(time * 1.4) * 1.4), [gx, gy] = [cx - 24, sway - 30];
      glow(s, gx, gy, 46 + (Math.floor(time * 7) % 3), 46, { soft: 0.9, strength: Math.min(1, out) * 0.75 });
      const [wx, wy] = drawArm(s, cx, sway, Math.min(1.1, out));
      drawFlame(s, wx, wy, time, 1);
    }
    if (age > 0.15) {
      const x = Math.round(cx - logo.w / 2), wide = Math.round(logo.w * Math.min(1, (age - 0.15) / 0.5)), clip = [x, 0, wide, h];
      s.shadow(logo, x + 2, y + 4, { clip }).blit(logo, x, y, { clip });
      // błysk przechodzi po złocie jak światło przez szparę w kurtynie; konturów nie rusza
      const sweep = ((time % 4.2) - 0.4) * 170;
      for (let j = 0; j < logo.h; j++) {
        for (let i = Math.max(0, Math.floor(sweep - j)); i < Math.min(wide, sweep - j + 9); i++) if (logo.px[j * logo.w + i] > C.n5) s.set(x + i, y + j, LIGHTER[LIGHTER[s.get(x + i, y + j)]]);
      }
    }
    const { name } = this.game.seat.ledger;
    if (age > 0.7) small7.center(s, name ? t('ui.ready', { name }) : t('ui.presents'), cx, y + logo.h + 6, name ? 'g4' : 'g3');
    if (age > 0.9) s.blit(suitsRow(), cx - 21, y - 16);
    if (age > 1.1 && time % 1.5 < 1) {
      small7.center(s, t('ui.enter'), cx, this.low + 1, 'n0');
      small7.center(s, t('ui.enter'), cx, this.low, 'i3');
    }
    ui.button('enter', [0, 0, w, h], t('ui.enter'), () => this.go(), { keys: ['enter', ' ', 'escape'] });
  }

  tap() {}
}
