/* Talia, kotka na szuflerze: śpi, zastrzyże uchem, podskoczy przy tasowaniu, a pogłaskana mruczy. */
import { small7 } from '../art/font.js';
import { look } from '../art/look.js';
import { CAT, SHUFFLER } from '../art/props.js';
import { COATS, HATS } from '../art/styles.js';
import { audio } from '../core/audio.js';
import { Spring } from '../core/anim.js';

const cats = {};
/** Kotka w futrze, które teraz nosi. */
export const catOf = (frame, coat = look.coat) => (cats[coat + frame] ||= COATS[coat](CAT[frame]));

export class Shuffler {
  constructor() {
    this.time = 0;
    this.rattle = 0;
    this.awake = 0;
    this.ear = 3;
    this.hop = new Spring(0, { stiffness: 260, damping: 11 });
  }

  get busy() { return this.rattle > 0 || this.hop.moving; }

  /** Czy to, co leży na szuflerze, odwzajemnia uczucia. */
  get loving() { return true; }

  /** Tasowanie: maszyna trzęsie, kot podskakuje. */
  shuffle() {
    this.rattle = 0.36;
    this.hop.speed = 95;
    audio.play('shuffle');
  }

  wake(seconds = 2) { this.awake = seconds; }

  pet() {
    this.wake(1.6);
    this.hop.speed = 45;
    audio.play('purr');
  }

  update(dt) {
    this.time += dt;
    this.rattle = Math.max(0, this.rattle - dt);
    this.awake = Math.max(0, this.awake - dt);
    this.ear -= dt;
    if (this.ear < -0.18) this.ear = 3 + Math.random() * 5;
    this.hop.update(dt);
  }

  drawBox(s, x, y) {
    const shake = this.rattle > 0 ? [0, 1, 0, -1][Math.floor(this.time * 40) % 4] : 0;
    s.shadow(SHUFFLER, x + 2, y + 3).blit(SHUFFLER, x + shake, y);
    // w trakcie tasowania miga zielona lampka
    if (this.rattle > 0 && Math.floor(this.time * 20) % 2) s.rect(x + shake + 30, y + 18, 2, 2, 'g5');
  }

  draw(s, x, y) {
    this.drawBox(s, x, y);
    const cat = this.awake > 0 ? 3 : this.ear < 0 ? 2 : Math.sin(this.time * 1.9) > 0.1 ? 1 : 0;
    const top = y - 13 - Math.max(0, this.hop.value), [hat, hx, hy] = HATS[look.coat] || [];
    s.blit(catOf(cat), x + 4, top);
    if (hat) s.blit(hat, x + 4 + hx, top + hy);
    if (this.awake <= 0) {
      const t = (this.time * 0.45) % 1.6;
      if (t < 1) small7.draw(s, 'z', x + 1 - Math.round(t * 5), y - 14 - Math.round(t * 10), t < 0.7 ? 'i2' : 'n5');
    }
  }

  /** Czy punkt trafia w kota. */
  hit(x, y, px, py) { return px >= x + 2 && px < x + 38 && py >= y - 16 && py < y + 2; }
}
