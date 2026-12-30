/* Talia, kotka na szuflerze: śpi, zastrzyże uchem, podskoczy przy tasowaniu, a pogłaskana mruczy. */
import { small7 } from '../art/font.js';
import { feast, look } from '../art/look.js';
import { CAT, SHUFFLER } from '../art/props.js';
import { CAPS } from '../art/seasons.js';
import { COATS, HATS } from '../art/styles.js';
import { audio } from '../core/audio.js';
import { Spring } from '../core/anim.js';

const cats = {};
/** Kotka w futrze, które teraz nosi. */
export const catOf = (frame, coat = look.coat) => (cats[coat + frame] ||= COATS[coat](CAT[frame]));
/** Co ma na głowie: koronę do królewskiego futra, a poza tym czapkę na święto. */
export const hatOf = () => HATS[look.coat] || CAPS[['newyear', 'xmas', 'halloween'].find((name) => feast[name])] || [];

export class Shuffler {
  constructor() {
    this.time = 0;
    this.rattle = 0;
    this.awake = 0;
    this.ear = 3;
    this.paw = 0; // na ile pikseli wyciąga łapkę
    this.hop = new Spring(0, { stiffness: 260, damping: 11 });
    this.flip = false; // czy leży głową w prawo
  }

  get busy() { return this.rattle > 0 || this.hop.moving; }

  /** Czy leży bez szuflera. */
  get bare() { return false; }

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
    const top = y - 13 - Math.max(0, this.hop.value), [hat, hx, hy] = hatOf(), art = catOf(cat), reach = Math.round(this.paw);
    if (reach > 0) s.rect(x + 7 - reach, top + 10, reach + 2, 4, 'n0').rect(x + 8 - reach, top + 11, reach + 2, 2, art.get(5, 12));
    s.blit(art, x + 4, top, { flipX: this.flip });
    if (hat) s.blit(hat, x + 4 + (this.flip ? art.w - hx - hat.w : hx), top + hy, { flipX: this.flip });
    if (this.awake <= 0) {
      const t = (this.time * 0.45) % 1.6;
      if (t < 1) small7.draw(s, 'z', this.flip ? x + 37 + Math.round(t * 5) : x + 1 - Math.round(t * 5), y - 14 - Math.round(t * 10), t < 0.7 ? 'i2' : 'n5');
    }
  }

  /** Czy punkt trafia w kota. */
  hit(x, y, px, py) { return px >= x + 2 && px < x + 38 && py >= y - 16 && py < y + 2; }
}

/** Kotka bez szuflera, tam, gdzie nie ma kart: śpi wprost na rancie stołu albo na ławie. */
export class Napper extends Shuffler {
  get bare() { return true; }

  drawBox() {}

  /** Tasowania tu nie słychać. */
  shuffle() {}
}
