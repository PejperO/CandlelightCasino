/*
 * Pięć kart, które krążą nad znakiem na posadzce, żeby z daleka było widać, że tam się gra. Każda patrzy na zewnątrz kręgu: ta z przodu
 * pokazuje awers, a te z tyłu rewers. Dopóki znak śpi, wisi nad nim jedna, zakryta i na wpół przezroczysta, a każdy płomień dokłada następną.
 */
import { small7 } from '../art/font.js';
import { pip, INK } from '../art/suits.js';
import { cached } from '../art/ui.js';
import { DARKER } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';

const W = 13, H = 19, TAU = Math.PI * 2;
/** Promienie kręgu i wysokość środka karty nad posadzką. */
const RX = 27, RY = 6, LIFT = 11;
const HAND = [['A', 'spade'], ['7', 'heart'], ['K', 'club'], ['Q', 'diamond'], ['J', 'spade']];
/** Zimny płomień, ten sam, który zapala się na końcach gwiazdy. */
const FLAME = Surface.from('..b..\n..bb.\n.bBb.\nbBIBb\nbBIBb\n.bIb.', { b: 'b3', B: 'b4', I: 'i4' });

const blank = (fill, light) => new Surface(W, H).panel(0, 0, W, H, 'n0', 2).panel(1, 1, W - 2, H - 2, light, 1).panel(2, 2, W - 4, H - 4, fill, 0);
const back = () => cached('carousel|back', () => blank('n1', 'g3').blit(FLAME, 4, 7));
const face = (i) => cached(`carousel|${i}`, () => { const [rank, suit] = HAND[i], s = blank('i3', 'i4'); small7.center(s, rank, W / 2, 2, INK[suit].ink); return s.blit(pip(suit), 3, 10); });
/** Karta obrócona bokiem: zostaje z niej wide kolumn, a brzegi są zawsze całe. */
const turned = (card, key, wide) => cached(`carousel|${key}|${wide}`, () => {
  const s = new Surface(wide, H);
  for (let x = 0; x < wide; x++) { const from = x === wide - 1 ? W - 1 : Math.round((x * (W - 1)) / Math.max(1, wide - 1)); for (let y = 0; y < H; y++) s.px[y * wide + x] = card.px[y * W + from]; }
  return s;
});

export class Carousel {
  constructor() { Object.assign(this, { time: 0, turn: Math.PI / 2, shown: HAND.map(() => 0), ring: 0, heat: 0, awake: false }); }

  /** awake: można już grać, count: ile kart krąży, zanim znak się obudzi, hot: ktoś na nie patrzy, calm: gracz prosił system o mniej ruchu. */
  update(dt, { awake, count, hot, calm = false }) {
    const near = (from, to, speed) => from + Math.max(-dt * speed, Math.min(dt * speed, to - from));
    this.time += calm ? 0 : dt;
    this.awake = awake;
    this.heat = near(this.heat, hot ? 1 : 0, 5);
    const round = awake || count > 1;
    // samotna karta tylko się kołysze, żeby nigdy nie stanęła kantem
    this.turn = round ? (this.turn + (calm ? 0 : dt * (0.55 + this.heat * 1.1))) % TAU : near(this.turn, Math.PI / 2 + Math.sin(this.time * 0.9) * 0.85, 6);
    this.ring = near(this.ring, round ? 1 : 0, 2.5);
    this.shown = this.shown.map((share, i) => near(share, awake ? 1 : i < count ? 0.9 : i ? 0 : 0.65, 2.5));
  }

  /** (cx, cy): środek znaku. */
  draw(s, cx, cy) {
    const { time, turn, shown, ring, heat, awake } = this;
    const cards = shown.map((share, i) => { const a = turn + (i * TAU) / HAND.length; return { i, share, a, deep: Math.sin(a) }; }).filter(({ share }) => share > 0.02).sort((a, b) => a.deep - b.deep);
    for (const { i, share, a, deep } of cards) {
      const x = cx + Math.cos(a) * RX * ring, y = cy - LIFT - heat * 2 + deep * RY * ring + Math.sin(time * 1.9 + i * 1.3) * 1.4, wide = Math.max(3, Math.round(W * Math.abs(deep))), open = awake && deep > 0;
      const art = turned(open ? face(i) : back(), open ? i : 'back', wide), left = Math.round(x - wide / 2), top = Math.round(y - H / 2), map = deep < -0.2 && ring > 0.5 ? DARKER : null, rim = heat > 0.5 ? 'i4' : 'b3';
      // cień na posadzce pod kartą
      for (let k = 0; k < wide; k++) for (const row of [0, 1]) { const px = left + k, py = Math.round(cy + 3 + deep * (RY + 5) * ring) + row; if (dither(px, py, 0.55 * share)) s.set(px, py, 'n0'); }
      for (let py = -1; py <= H; py++) for (let px = -1; px <= wide; px++) {
        const inside = px >= 0 && px < wide && py >= 0 && py < H, c = inside ? art.px[py * wide + px] : 0;
        if (!dither(left + px, top + py, share)) continue;
        if (c) s.set(left + px, top + py, map ? map[c] : c); else if (!inside && (px >= 0 && px < wide) !== (py >= 0 && py < H)) s.set(left + px, top + py, rim);
      }
    }
    // iskry, które wznoszą się między kartami
    for (let i = 0; i < 5; i++) { const u = (time * 0.35 + i * 0.37) % 1, x = Math.round(cx + Math.sin(i * 2.4 + time * 0.6) * RX * Math.max(0.3, ring)), y = Math.round(cy - u * 26); if (shown[i] > 0.5) s.set(x, y, u < 0.5 ? 'b4' : 'b3'); }
  }
}
