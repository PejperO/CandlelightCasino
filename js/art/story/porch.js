/* Drzwi na dwór z bliska: dębowe skrzydło, za nim noc i śnieg, a obok haki z płaszczami. Po jednej stronie zimno, po drugiej pochodnia. */
import { C, LIGHTER } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { TORCH, drawFire, stones } from '../castle.js';
import { flagstones, warmth } from '../hall/room.js';
import { illuminate, random } from '../room.js';
import { coat, hooks } from './coat.js';
import { snowfall } from './veil.js';
import { Woods } from './woods.js';

const DOOR_W = 70;
/** Łuk nad drzwiami. (x, y) od lewego górnego rogu światła drzwi. */
const under = (x, y, h) => { const dx = (x + 0.5 - DOOR_W / 2) / (DOOR_W / 2), dy = Math.max(0, 1 - y / 26); return x >= 0 && x < DOOR_W && y >= 0 && y < h && dx * dx + dy * dy <= 1; };

/** Jedno ciężkie skrzydło z żelaznymi pasami i zasuwą. */
function oak(w, h) {
  const s = new Surface(w, h), rnd = random(31);
  for (let x = 0, i = 0; x < w; x += 10, i++) {
    s.rect(x, 0, 10, h, i % 2 ? 'w1' : 'w2').rect(x, 0, 1, h, 'n0').rect(x + 1, 0, 1, h, i % 2 ? 'w2' : 'w3');
    for (let k = 0; k < 9; k++) s.rect(x + 3 + rnd() * 6, rnd() * h, 1, 5 + rnd() * 18, i % 2 ? 'w0' : 'w1');
  }
  for (const y of [Math.round(h * 0.26), Math.round(h * 0.78)]) {
    s.rect(0, y - 1, w - 16, 8, 'n0').rect(0, y, w - 17, 6, 'n3').rect(0, y, w - 17, 1, 'n5').rect(0, y + 5, w - 17, 1, 'n1');
    s.poly([[w - 18, y - 4], [w - 8, y + 3], [w - 18, y + 10]], 'n0').poly([[w - 17, y - 2], [w - 10, y + 3], [w - 17, y + 8]], 'n4');
    for (let x = 5; x < w - 20; x += 12) s.rect(x, y + 1, 4, 4, 'n0').rect(x, y + 1, 3, 3, 'g3').set(x, y + 1, 'g5');
  }
  const my = Math.round(h * 0.54);
  s.rect(w - 22, my, 17, 6, 'n0').rect(w - 21, my + 1, 15, 4, 'n4').rect(w - 21, my + 1, 15, 1, 'n5').ellipse(w - 9, my + 11, 5, 5.5, 'n0').ellipse(w - 9, my + 10.5, 4, 4.5, 'g3').ellipse(w - 9, my + 11, 2.2, 2.8, 'w1');
  return s.rect(w - 1, 0, 1, h, 'n0').rect(w - 2, 0, 1, h, 'w4');
}

export class Porch {
  /** count: ile płaszczy wisi. */
  constructor(w, h, count) {
    const floor = this.floor = Math.round(h * 0.77), tall = this.tall = Math.min(146, floor - 26), cx = Math.round(w / 2), s = new Surface(w, h);
    Object.assign(this, { w, h, x: cx - 170, y: floor - tall });
    const { x, y } = this;
    stones(s, 0, 0, w, floor, { seed: 23, tone: 3, block: [27, 14] });
    flagstones(s, floor, { seed: 12 });
    // kamienna rama drzwi
    for (let j = -10; j < tall; j++) for (let i = -10; i < DOOR_W + 10; i++) {
      const dx = (i + 0.5 - DOOR_W / 2) / (DOOR_W / 2 + 9), dy = Math.max(0, (26 - j) / 35);
      if (dx * dx + dy * dy > 1 || under(i, j, tall)) continue;
      const a = j < 26 ? Math.atan2(26 - j, i - DOOR_W / 2) * 5 : j / 11, seam = ((a % 1) + 1) % 1 < 0.1, inner = under(i + 1, j, tall) || under(i - 1, j, tall) || under(i, j + 1, tall);
      s.set(x + i, y + j, seam || inner || dx * dx + dy * dy > 0.96 ? 'n0' : dx * dx + dy * dy > 0.9 ? 'n5' : 'n4');
    }
    const row = hooks(count, 17), rx = cx - 76, ry = Math.max(26, floor - 122);
    s.shadow(row.art, rx + 2, ry + 3).blit(row.art, rx, ry);
    this.coats = Array.from({ length: count }, (_, i) => ({ x: rx + row.spots[i][0], y: ry + row.spots[i][1], art: coat(i) }));
    this.torch = [cx + 128, Math.max(28, floor - 140)];
    s.shadow(TORCH, this.torch[0] + 2, this.torch[1] + 2).blit(TORCH, ...this.torch);
    const lamps = [{ x: this.torch[0] + 5, y: this.torch[1], rx: 240, ry: 190, power: 0.95 }, { x: x + DOOR_W / 2, y: floor - 30, rx: 70, ry: 90, power: 0.25 }];
    this.back = illuminate(s, lamps, { ambient: 0.24 });
    for (const one of this.coats) one.art = illuminate(one.art, lamps.map((lamp) => ({ ...lamp, x: lamp.x - one.x, y: lamp.y - one.y })), { ambient: 0.34 });
    // to, co widać na dworze
    const night = new Surface(w, h);
    new Woods(w, h).draw(night, 6);
    this.night = night.crop(Math.round(w / 2 - DOOR_W / 2), Math.round(h * 0.46 - tall * 0.52), DOOR_W, tall);
    this.leaf = oak(DOOR_W, tall);
  }

  /** open: od 0 do 1. taken: którego płaszcza już nie ma na haku. */
  draw(s, time, open, taken = -1) {
    const { x, y, tall, floor, night, leaf, coats, torch, w, h } = this, air = this.air ||= new Surface(DOOR_W, tall);
    s.px.set(this.back.px);
    air.px.set(night.px);
    snowfall(air, time, { dense: 5, wind: 30, speed: 40 });
    for (let j = 0; j < tall; j++) for (let i = 0; i < DOOR_W; i++) if (under(i, j, tall)) s.set(x + i, y + j, air.get(i, j));
    // zimne światło na posadzce, tym szersze, im szerzej otwarte
    const wide = Math.round(DOOR_W * (1 - open * 0.84)), reach = DOOR_W - wide;
    for (let j = floor; j < h; j++) {
      const u = j - floor, a = x + wide - 2 + u * 0.5, b = x + DOOR_W + u * (0.9 + open * 1.4);
      for (let i = Math.round(a); i < b; i++) if (i >= 0 && i < w && dither(i, j, 1.05 - u / (h - floor) * 0.75)) s.px[j * w + i] = COLD[s.px[j * w + i]];
    }
    // zawiany próg
    for (let i = wide - 4; i < DOOR_W + 9; i++) { const high = 2 + Math.sin(i * 0.4) * 1.2 + Math.max(0, 3 - Math.abs(i - DOOR_W * 0.8) * 0.12); for (let j = 0; j < high; j++) s.set(x + i, floor - 1 + 2 - j, j > high - 1.6 ? 'i4' : 'b4'); }
    // skrzydło, w skrócie, z ciemną krawędzią
    for (let i = 0; i < wide; i++) {
      const from = Math.floor((i / wide) * DOOR_W), deep = open * 11 * (i / wide);
      for (let j = Math.round(deep * 0.6); j < tall; j++) { const c = leaf.get(from, Math.floor(((j - deep * 0.6) / (tall - deep * 0.6)) * tall)); if (under(i, j, tall)) s.set(x + i, y + j, c); }
    }
    if (reach > 1) for (let j = 4; j < tall; j++) if (under(wide, j, tall)) s.rect(x + wide, y + j, Math.min(3, reach), 1, 'w0').set(x + wide, y + j, 'b3');
    coats.forEach((one, i) => { if (i !== taken) s.shadow(one.art, one.x + 2, one.y + 3).blit(one.art, one.x, one.y); });
    drawFire(s, torch[0] + 5, torch[1] + 1, time, 0);
    warmth(s, torch[0] + 5, torch[1] - 2, 40 + Math.floor(time * 7) % 3, 36, 0.35);
    // płatki, które wpadły do środka
    for (let i = 0; i < 5 + open * 26; i++) { const u = (time * (0.22 + (i % 5) * 0.03) + i * 0.37) % 1, far = (30 + (i * 13) % 50) * (0.6 + open); s.set(x + wide + u * far, y + tall * (0.25 + ((i * 29) % 60) / 100) + u * u * 54, u > 0.8 ? 'b3' : 'i4'); }
    return s;
  }
}

/** Wszystko w zimnym świetle robi się granatowe i o stopień jaśniejsze. */
const COLD = LIGHTER.map((to, from) => { const n = [C.n0, C.n1, C.n2, C.n3, C.n4, C.n5].indexOf(from); return n < 0 ? to : [C.b1, C.b1, C.b2, C.b3, C.b4, C.b4][n]; });
