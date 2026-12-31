/* Zimowy las nocą, przez który się idzie: drzewa mijają po bokach, a pod nogami jest śnieg. */
import { C, DARKER, remap } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { glow, illuminate, random } from '../room.js';

/** Świerk bez ozdób, z czapami śniegu na gałęziach. */
export function fir(w, h, seed) {
  const s = new Surface(w, h), rnd = random(seed), mid = (w - 1) / 2, foot = Math.round(h * 0.93), tiers = Math.max(3, Math.round(h / 15)), deep = foot / tiers, trunk = Math.max(1, Math.round(w / 14));
  s.rect(mid - trunk, foot - 2, trunk * 2 + 1, h, 'w1').rect(mid - trunk, foot - 2, trunk, h, 'w2');
  for (let y = 0; y < foot; y++) {
    const tier = Math.floor(y / deep), u = y / deep - tier, half = (w / 2 - 1) * Math.min(1, (tier + 0.2 + u) / tiers) * (0.9 + 0.1 * Math.sin(tier * 2.3 + seed));
    for (let x = Math.ceil(mid - half); x <= mid + half; x++) {
      const side = half ? (x - mid) / half : 0, droop = Math.abs(side) * 0.35;
      if (Math.abs(side) > 0.8 && u > 0.5 && rnd() < 0.35) continue;
      const v = u - droop, snow = v > 0.42 && v < 0.62 + rnd() * 0.12;
      s.set(x, y, snow ? (side < 0.2 ? 'i4' : 'b4') : u < 0.2 && tier ? 'e0' : side < -0.2 && dither(x, y, 0.45) ? 'e3' : side > 0.4 ? 'e1' : 'e2');
    }
  }
  return s.outlined('n0');
}

/** Goły pień, który przechodzi tuż obok. */
function trunk(w, h, seed) {
  const s = new Surface(w * 3, h), rnd = random(seed), x0 = w;
  for (let y = 0; y < h; y++) {
    const lean = Math.sin(y * 0.02 + seed) * w * 0.12, half = w / 2 + (y > h * 0.86 ? (y - h * 0.86) * 0.35 : 0);
    for (let x = Math.round(x0 + w / 2 + lean - half); x < x0 + w / 2 + lean + half; x++) { const u = (x - x0 - w / 2 - lean) / half, bark = Math.sin(x * 1.1 + Math.sin(y * 0.11 + x) * 1.4); s.set(x, y, u < -0.7 ? 'b4' : u < -0.5 && dither(x, y, 0.5) ? 'i3' : bark > 0.6 ? 'w2' : u > 0.5 || bark < -0.7 ? 'n0' : 'w1'); }
  }
  for (let i = 0; i < 3; i++) { const y = h * (0.12 + i * 0.2 + rnd() * 0.08), side = i % 2 ? 1 : -1, far = w * (0.9 + rnd() * 0.5); s.poly([[x0 + w / 2, y], [x0 + w / 2 + side * far, y - w * 0.7], [x0 + w / 2 + side * far, y - w * 0.62], [x0 + w / 2, y + w * 0.24]], 'w1'); }
  return s.outlined('n0');
}

/** Im dalej, tym bardziej wszystko tonie w granacie nocy. */
const MIST = [remap({ i4: 'b4', i3: 'b4', b4: 'b3', e3: 'e2' }), remap({ i4: 'b4', i3: 'b4', b4: 'b2', e3: 'e1', e2: 'e1', e1: 'e0', w2: 'w0', w1: 'w0' }), remap({ i4: 'b3', i3: 'b3', b4: 'b2', b3: 'b2', e3: 'b1', e2: 'b1', e1: 'b0', e0: 'b0', w2: 'b0', w1: 'b0' }), remap({ i4: 'b2', i3: 'b2', b4: 'b1', b3: 'b1', e3: 'b1', e2: 'b1', e1: 'b1', e0: 'b0', w2: 'b0', w1: 'b0', n0: 'b0' })];
const SIZES = [16, 22, 30, 40, 52, 68, 88, 114, 148, 190, 240];
const NEAR = 1, FAR = 26, GAP = 1.15;

export class Woods {
  constructor(w, h) {
    Object.assign(this, { w, h, horizon: Math.round(h * 0.46) });
    this.firs = [3, 11, 19].map((seed) => SIZES.map((tall) => fir(Math.round(tall * (0.5 + (seed % 5) * 0.03)), tall, seed)));
    this.bare = SIZES.map((tall) => (tall > 60 ? trunk(Math.max(4, Math.round(tall * 0.09)), Math.min(h + 30, Math.round(tall * 1.5)), 4) : null));
    // niebo, księżyc za chmurą i ściana lasu na horyzoncie
    const s = new Surface(w, h, 'b0'), rnd = random(14), { horizon } = this;
    for (let y = 0; y < horizon + 8; y++) for (let x = 0; x < w; x++) s.set(x, y, dither(x, y, (y / horizon) * 1.5 - 0.7) ? 'b2' : dither(x, y, (y / horizon) * 1.4) ? 'b1' : 'b0');
    for (let i = 0; i < (w * horizon) / 260; i++) s.set(rnd() * w, rnd() * horizon * 0.8, rnd() > 0.5 ? 'b4' : 'b3');
    const mx = Math.round(w * 0.63), my = Math.round(horizon * 0.36);
    glow(s, mx, my, 44, 38, { soft: 0.9, strength: 0.8 });
    s.ellipse(mx, my, 9, 9, 'i2').ellipse(mx - 1, my - 1, 7.6, 7.6, 'i3');
    for (const [seed, lift, ink, edge] of [[2, 11, 'b1', 'b2'], [7, 3, 'n1', 'b1']]) for (let x = 0; x < w; x++) { const y = Math.round(horizon - lift - Math.abs(Math.sin(x * 0.23 + seed)) * 7 - Math.abs(Math.sin(x * 0.071 + seed * 2)) * 6); s.rect(x, y, 1, horizon + 10 - y, ink).set(x, y, edge); }
    this.sky = illuminate(s, [{ x: mx, y: my, rx: w * 0.6, ry: h * 0.6, power: 0.4 }], { ambient: 0.68 });
  }

  /** walk: ile kroków za nami, bob: kołysanie głowy w pikselach, pan: o ile ekranów w bok obrócona jest głowa. */
  draw(s, walk, bob = 0, pan = 0) {
    const { w, h, sky } = this, horizon = this.horizon + bob, slide = Math.round(pan * w), focus = h * 0.62, here = this.bend(walk);
    for (let y = 0; y < Math.min(h, horizon + 8); y++) { const row = Math.max(0, Math.min(h - 1, y - bob)) * w; for (let x = 0; x < w; x++) s.px[y * w + x] = sky.px[row + ((((x + slide) % w) + w) % w)]; }
    // śnieg: zaspy, koleiny i skrzące się ziarna
    for (let y = Math.max(0, horizon + 1); y < h; y++) {
      const z = focus / (y - horizon + 1.5), far = Math.min(1, z / 14), way = this.bend(walk + z) - here, row = Math.floor((walk + z) * 5), fresh = Math.sin((walk + z) * 2.1);
      for (let x = 0; x < w; x++) {
        const wx = ((x + slide - w / 2) * z) / focus - way, path = Math.abs(wx), wave = Math.sin(wx * 2.3 + (walk + z) * 0.7) + Math.sin(wx * 0.9 - (walk + z) * 1.3) * 0.8 + fresh * 0.25, rut = Math.max(0, 0.75 - path * 0.8 + Math.sin(wx * 9 + (walk + z) * 3) * 0.12), tone = 2.05 + wave * 0.42 - rut - far * 1.5 + Math.max(0, 0.32 - Math.abs(path - 1) * 0.9);
        const low = Math.max(0, Math.min(3, Math.floor(tone))), ink = SNOW[Math.min(3, low + (dither(x, y, tone - low) ? 1 : 0))];
        s.px[y * w + x] = ink;
      }
    }
    // pojedyncze skrzące się ziarna
    for (let i = Math.floor(walk * 3) + 60; i > walk * 3 + 2; i--) { const z = i / 3 - walk, rnd = random(i * 5 + 3), y = Math.round(horizon + focus / z); for (let k = 0; k < 3; k++) s.set(w / 2 + (((rnd() - 0.5) * 9 + this.bend(i / 3) - here) * focus) / z - slide, y, z < 9 ? 'i4' : 'b4'); }
    for (let i = Math.floor((walk + FAR) / GAP); i > walk / GAP; i--) {
      const z = i * GAP - walk;
      if (z < NEAR * 0.72) continue;
      for (const side of [-1, 1]) this.tree(s, i, side, z, walk, horizon, focus, slide);
    }
    return s;
  }

  bend(z) { return Math.sin(z * 0.11) * 1.2 + Math.sin(z * 0.047 + 1) * 1.6 - Math.sin(1) * 1.6; }

  tree(s, i, side, z, walk, horizon, focus, slide) {
    const rnd = random(i * 7 + side * 3 + 40), roll = rnd(), { w } = this, wx = this.bend(walk + z) - this.bend(walk) + side * (2.3 + rnd() * 2.6 + (roll > 0.5 ? 1.6 : 0)), tall = ((roll > 0.8 ? 3.4 : 2.5 + rnd()) * focus) / z;
    const x = w / 2 + (wx * focus) / z - slide, foot = horizon + focus / z;
    if (x < -tall || x > w + tall) return;
    const size = SIZES.reduce((best, v, k) => (Math.abs(v - tall) < Math.abs(SIZES[best] - tall) ? k : best), 0), art = (roll > 0.8 && this.bare[size]) || this.firs[i % 3][size];
    s.blit(art, x - art.w / 2, foot - art.h + 2, { map: MIST[z > 15 ? 3 : z > 8 ? 2 : z > 3.4 ? 1 : 0], flipX: roll < 0.4 });
  }
}
const SNOW = [C.b1, C.b2, C.b3, C.b4];
