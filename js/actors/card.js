/* Karta na stole: leci na sprężynach, przechyla się w locie i obraca. */
import { CARD_H, CARD_W, backFrame, drawBack, drawFace, squeeze } from '../art/cards.js';
import { look } from '../art/look.js';
import { Spring } from '../core/anim.js';
import { DARKER, FLASH } from '../gfx/palette.js';

const faces = new Map();
function faceOf({ rank, suit }, blink = false) {
  const key = rank + suit + blink;
  if (!faces.has(key)) faces.set(key, drawFace(rank, suit, { blink }));
  return faces.get(key);
}
const backs = {};
/** Rewers; na znaku domu mruga kursor. */
const backOf = (cursor = true, time = 0) => { const frame = backFrame(look.back, time); return (backs[look.back + cursor + frame] ||= drawBack(cursor, look.back, frame)); };

/** Rewers z odgiętym rogiem, spod którego widać wartość i kolor. */
const FOLD = 33;
function bent(card, back) {
  const s = back.copy(), face = faceOf(card);
  for (let y = 0; y < FOLD; y++) for (let x = 0; x < FOLD - y; x++) if (face.get(x, y)) s.set(x, y, face.get(x, y));
  // zagięty kawałek leży na rewersie: jasna krawędź i cień pod nią
  for (let i = 0; i <= FOLD; i++) { const x = FOLD - i; if (i > 0 && x > 0) s.set(x, i, 'n0').set(x - 1, i, 'g4').set(x + 1, i, 'n0'); }
  return s;
}

export class CardActor {
  constructor(card, x, y) {
    this.card = card;
    this.x = new Spring(x, { stiffness: 150, damping: 17 });
    this.y = new Spring(y, { stiffness: 150, damping: 17 });
    this.hop = new Spring(0, { stiffness: 320, damping: 13 }); // uniesienie nad stół
    this.raise = new Spring(0, { stiffness: 170, damping: 16 }); // uniesienie na dłużej: aktywna ręka, zaglądanie pod kartę
    this.sway = 0.9; // o ile pikseli kołysze się w spokojnej chwili
    this.turn = 0; // 0 rewers, 1 awers
    this.flash = 0;
    this.dim = false;
    this.peep = false; // róg zakrytej karty odgięty tak, że widać, co to jest
    this.phase = Math.random() * Math.PI * 2;
    this.blinkAt = 2 + Math.random() * 6;
  }

  get moving() { return this.x.moving || this.y.moving || this.hop.moving || this.raise.moving || this.flash > 0 || (this.turn > 0 && this.turn < 1); }

  get width() { return CARD_W; }

  moveTo(x, y) { this.x.target = x; this.y.target = y; }

  /** Od razu na miejscu, bez lotu: po zmianie rozmiaru okna albo wczytaniu ręki. */
  settle() { this.x.jump(this.x.target); this.y.jump(this.y.target); }

  /** Podskok. */
  bump(force = 130) { this.hop.speed = force; }

  flip(clock, ms = 210) {
    this.bump(90);
    return clock.run(ms, (t) => { this.turn = t; });
  }

  contains(px, py) {
    return px >= this.x.value && px < this.x.value + CARD_W && py >= this.y.value && py < this.y.value + CARD_H;
  }

  update(dt) {
    this.x.update(dt);
    this.y.update(dt);
    this.hop.update(dt);
    this.raise.update(dt);
    this.flash = Math.max(0, this.flash - dt);
    this.blinkAt -= dt;
    if (this.blinkAt < -0.14) this.blinkAt = 2.5 + Math.random() * 7;
  }

  draw(s, time) {
    const lift = Math.max(-2, this.hop.value) + this.raise.value, still = !this.x.moving && !this.y.moving;
    const float = still ? Math.sin(time * 1.6 + this.phase) * this.sway : 0;
    const x = this.x.value, y = this.y.value - lift + float;
    const skew = Math.max(-8, Math.min(8, this.x.speed * 0.016));
    const open = Math.abs(Math.cos(this.turn * Math.PI));
    let art = this.turn < 0.5 ? backOf(!still || (time * 1.7) % 2 < 1.2, time) : faceOf(this.card, this.blinkAt < 0);
    if (this.peep && this.turn < 0.5) art = bent(this.card, art);
    if (open < 0.97) art = squeeze(art, Math.max(1, Math.round(CARD_W * open)));
    s.shadow(art, x + 1 + lift * 0.25, this.y.value + 2 + lift * 0.35, { skew });
    s.blit(art, x, y, { skew, map: this.flash > 0 ? FLASH : this.dim ? DARKER : null });
  }
}
