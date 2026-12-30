/* Świece: palą się żywiej przy wygranej, a przy przegranej jedna potrafi zgasnąć. */
import { CANDLE, CANDLES, WICK, WICKS, drawFlame } from '../art/props.js';
import { Surface } from '../gfx/surface.js';

const SMOKE = [['.i.', 'i..', '.i.'], ['.i..', '..i.', '.i..'], ['i...', '.i.i']].map((rows) => Surface.from(rows, { i: 'n5' }));

export class Candles {
  /** count: ile grup po trzy świece, a z single: ile pojedynczych. map: inny kolor ognia. */
  constructor(count = 1, { single = false, map = null } = {}) {
    this.map = map;
    this.art = single ? CANDLE : CANDLES;
    this.wicks = single ? WICK : WICKS;
    this.time = 0;
    this.flare = 0;
    this.lit = Array.from({ length: count * this.wicks.length }, () => 1);
    this.smoke = [];
  }

  get busy() { return this.flare > 0 || this.smoke.length > 0; }

  /** Płomienie strzelają w górę. */
  blaze(seconds = 1.4) { this.flare = seconds; this.light(); }

  light() { this.lit.fill(1); }

  /** Gaśnie jedna ze świec, które jeszcze się palą. Ostatnia zostaje. */
  snuff(which = null) {
    const burning = this.lit.flatMap((on, i) => (on ? [i] : []));
    if (burning.length < 2 && which === null) return;
    const i = which ?? burning[Math.floor(Math.random() * burning.length)];
    this.lit[i] = 0;
    this.smoke.push({ i, age: 0 });
  }

  update(dt) {
    this.time += dt;
    this.flare = Math.max(0, this.flare - dt);
    for (const puff of this.smoke) puff.age += dt;
    this.smoke = this.smoke.filter((puff) => puff.age < 1.4);
  }

  /** Zapala zgaszoną świecę albo gasi zapaloną. Zwraca, czy teraz się pali. */
  toggle(i) {
    if (this.lit[i]) this.snuff(i); else this.lit[i] = 1;
    return Boolean(this.lit[i]);
  }

  /** places: lewe górne rogi kolejnych grup. shade: podmiana kolorów wosku, gdy nic na niego nie świeci. */
  draw(s, places, shade = null) {
    places.forEach(([x, y], group) => {
      s.blit(this.art, x, y, { map: shade });
      this.wicks.forEach(([wx, wy], i) => {
        const at = group * this.wicks.length + i;
        if (this.lit[at] ?? 1) drawFlame(s, x + wx, y + wy, this.time, at, this.flare > 0, this.map);
        for (const { i: from, age } of this.smoke) {
          if (from === at) s.blit(SMOKE[Math.floor(age * 2.2) % 3], x + wx - 1 + Math.sin(age * 5) * 2, y + wy - 5 - age * 14);
        }
      });
    });
  }

  /** Numer świecy pod palcem albo -1. */
  hit(places, px, py) {
    for (const [group, [x, y]] of places.entries()) {
      const i = this.wicks.findIndex(([wx, wy]) => Math.abs(px - x - wx) < 5 && py > y + wy - 11 && py < y + 20);
      if (i >= 0) return group * this.wicks.length + i;
    }
    return -1;
  }
}
