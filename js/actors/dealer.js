/* Krupier: siedzi w cieniu, mruga i wodzi oczami, a gdy długo nic się nie dzieje, przysypia. Nigdy nie mówi więcej niż jedno słowo. */
import { DEALER_W, drawDealer } from '../art/dealer.js';
import { small7 } from '../art/font.js';
import { Spring } from '../core/anim.js';

export class DealerActor {
  /** paint: kto siedzi za stołem. */
  constructor(paint = drawDealer) {
    this.paint = paint;
    this.x = new Spring(0, { stiffness: 70, damping: 14 });
    this.y = new Spring(0, { stiffness: 70, damping: 14 });
    this.bow = new Spring(0, { stiffness: 90, damping: 13 }); // pochyla się nad kartami
    this.mood = 'calm';
    this.hold = 0;
    this.time = 0;
    this.blinkAt = 3;
    this.wander = 2;
    this.hat = 0; // o ile uniósł się cylinder
    this.lodger = 0; // dokąd patrzy ten, kto pod nim mieszka
    this.asleep = 0; // od ilu sekund śpi
  }

  get busy() { return this.bow.moving; }

  /** Mina na kilka sekund, potem wraca spokój. */
  feel(mood, seconds = 1.6) { this.mood = mood; this.hold = seconds; }

  /** Dokąd patrzy: x od -1 do 1, y od 0 do 1. */
  look(x, y) { this.x.target = x; this.y.target = y; this.wander = 1.6; }

  lean(amount = 3) { this.bow.target = amount; }

  /** Głowa opada i zamykają się oczy. */
  doze() { if (!this.asleep) { this.asleep = 0.001; this.lean(4); } }

  /** Budzi się i udaje, że wcale nie spał. */
  rouse() {
    if (!this.asleep) return;
    this.asleep = 0;
    this.lean(0);
    this.bow.speed = -60;
    this.feel('wide', 0.9);
  }

  update(dt) {
    this.time += dt;
    for (const spring of [this.x, this.y, this.bow]) spring.update(dt);
    this.hold -= dt;
    if (this.asleep) this.asleep += dt;
    if (this.hold < 0) this.mood = 'calm';
    this.blinkAt -= dt;
    if (this.blinkAt < -0.15) this.blinkAt = 2.5 + Math.random() * 5;
    this.wander -= dt;
    if (this.wander < 0) {
      this.wander = 1.5 + Math.random() * 4;
      this.x.target = Math.random() * 2 - 1;
      this.y.target = Math.random() < 0.6 ? 1 : 0;
    }
  }

  /** (cx, bottom): środek i krawędź stołu, za którą siedzi. */
  draw(s, cx, y, bottom) {
    const { asleep, mood, hat, lodger } = this, breath = Math.sin(this.time * 1.1) > 0.3 ? 1 : 0, top = y + breath + Math.round(this.bow.value);
    this.paint(s, Math.round(cx - DEALER_W / 2), top, {
      eyes: asleep || (this.blinkAt < 0 && mood !== 'wide') ? 'closed' : mood,
      look: [this.x.value * 1.6, this.y.value], flicker: Math.floor(this.time * 5) % 3, clip: [0, 0, s.w, bottom], hat: Math.round(hat), lodger,
    });
    // chrapie po cichu, tak samo jak kotka
    const t = (asleep * 0.45) % 1.6;
    if (asleep > 1 && t < 1) small7.draw(s, 'z', cx + 21 + Math.round(t * 4), top + 12 - Math.round(t * 10), t < 0.7 ? 'i2' : 'n5');
  }

  hit(cx, y, bottom, px, py) { return Math.abs(px - cx) < 22 && py > y && py < bottom; }
}
