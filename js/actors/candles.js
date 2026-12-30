/* Świece: palą się żywiej przy wygranej, a przy przegranej jedna potrafi zgasnąć. Na święta stoją w stroiku, a w Halloween jedna siedzi w dyni. */
import { feast } from '../art/look.js';
import { CANDLE, CANDLES, WICK, WICKS, drawFlame } from '../art/props.js';
import { GARLAND, PUMPKIN, WREATH } from '../art/seasons.js';
import { Surface } from '../gfx/surface.js';

const SMOKE = [['.i.', 'i..', '.i.'], ['.i..', '..i.', '.i..'], ['i...', '.i.i']].map((rows) => Surface.from(rows, { i: 'n5' }));

export class Candles {
  /** count: ile grup po trzy świece, a z single: ile pojedynczych. map: inny kolor ognia. */
  constructor(count = 1, { single = false, map = null } = {}) {
    this.map = map;
    this.groups = count;
    this.art = single ? CANDLE : CANDLES;
    this.wicks = single ? WICK : WICKS;
    this.time = 0;
    this.flare = 0;
    this.lit = Array.from({ length: count * this.wicks.length }, () => 1);
    this.smoke = [];
  }

  get busy() { return this.flare > 0 || this.smoke.length > 0; }

  /** Święto, na które są ubrane. Świec z obcym ogniem nikt nie stroi. */
  get dressed() { return this.map ? null : feast.halloween ? 'halloween' : feast.xmas ? 'xmas' : null; }

  /** Która świeca w grupie siedzi w dyni, a gdy żadna, to -1. */
  get hollow() { return this.dressed === 'halloween' ? this.wicks.length - 1 : -1; }

  /** Dynia w grupie stoi na miejscu najniższej świecy, a pojedyncza zamiast niej, odsunięta od środka ekranu. */
  pumpkinAt(x, y, group) { return this.wicks.length > 1 ? [x + 17, y] : [x + (group ? -1 : -8), y - 5]; }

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
    const { dressed, hollow, wicks } = this, many = wicks.length > 1;
    places.forEach(([x, y], group) => {
      if (many || hollow < 0) s.blit(this.art, x, y, { map: shade });
      if (dressed === 'xmas') s.blit(many ? GARLAND : WREATH, x - (many ? 3 : 6), y + (many ? 13 : 7), { map: shade });
      wicks.forEach(([wx, wy], i) => {
        const at = group * wicks.length + i, lit = this.lit[at] ?? 1;
        if (i === hollow) s.blit(PUMPKIN[!lit ? 2 : this.flare > 0 || Math.floor(this.time * 8 + at * 1.7) % 6 < 4 ? 0 : 1], ...this.pumpkinAt(x, y, group), { map: lit ? null : shade });
        else if (lit) drawFlame(s, x + wx, y + wy, this.time, at, this.flare > 0, this.map);
        for (const { i: from, age } of this.smoke) {
          if (from === at) s.blit(SMOKE[Math.floor(age * 2.2) % 3], x + wx - 1 + Math.sin(age * 5) * 2, y + wy - 5 - age * 14);
        }
      });
    });
  }

  /** Numer świecy pod palcem albo -1. */
  hit(places, px, py) {
    const { hollow } = this;
    for (const [group, [x, y]] of places.entries()) {
      if (hollow >= 0) {
        const [left, top] = this.pumpkinAt(x, y, group), { w, h } = PUMPKIN[0];
        if (px >= left && px < left + w && py >= top && py < top + h) return group * this.wicks.length + hollow;
      }
      const i = this.wicks.findIndex(([wx, wy]) => Math.abs(px - x - wx) < 5 && py > y + wy - 11 && py < y + 20);
      if (i >= 0) return group * this.wicks.length + i;
    }
    return -1;
  }
}
