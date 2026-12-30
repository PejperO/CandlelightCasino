/* Bolec, czyli Joker: wychyla się zza krawędzi, mruga, gada w dymku, a dzwonki bujają się za ruchem. */
import { FINGER, HORNS, drawJoker } from '../art/joker.js';
import { look } from '../art/look.js';
import { drawBubble, layoutSpeech, speechLength } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Spring, ease } from '../core/anim.js';
import { opener, quip } from '../i18n/index.js';

/** Co ile sekund Bolec może zmienić pozę. Przy 15 na sekundę wyglądał, jakby gra się przycinała. */
const FRAME = 1 / 30;
/** Ręce do nastroju: [rękawiczka, odstęp od środka twarzy, w dół]. front: ta od strony stołu. */
const HANDS = {
  idle: {},
  smug: { front: ['aim', 21, 6] },
  happy: { right: ['thumb', 22, 5] },
  wink: { front: ['aim', 21, 6] },
  shock: { left: ['open', 22, 8], right: ['open', 22, 8] },
  angry: {},
  sad: { left: ['open', 22, 14], right: ['open', 22, 14] },
  rude: { right: ['finger', 19, -2] },
  cheeky: { right: ['finger', 19, -2] },
};
/** Ruch dłoni w sekundę po odezwaniu się: [rysunek, o ile w dół]. */
const GESTURES = {
  // najpierw wjeżdża pięść, a potem palec wysuwa się z niej jak na korbkę
  finger(t) {
    const rise = 24 * (1 - ease.out(Math.min(1, t / 0.14))), out = Math.max(0, Math.round(FINGER * ease.back(Math.min(1, Math.max(0, t - 0.12) / 0.34))));
    return [`finger${Math.min(FINGER + 3, out)}`, rise + FINGER - out];
  },
  // pistolet odskakuje po strzale
  aim: (t) => ['aim', t > 0.12 && t < 0.26 ? -4 : 0],
};

export class JokerActor {
  constructor({ tilt = 7 } = {}) {
    this.show = new Spring(0, { stiffness: 120, damping: 13 });
    this.sway = HORNS.map(() => [new Spring(0, { stiffness: 90, damping: 5 }), new Spring(0, { stiffness: 90, damping: 5 })]);
    this.hop = new Spring(0, { stiffness: 260, damping: 12 });
    this.mood = 'idle';
    this.time = 0;
    this.tick = 0;
    this.blinkAt = 2;
    this.speech = null;
    this.typed = 0;
    this.tilt = tilt;
    this.width = 110;
    this.since = 0;
    this.prods = 0;
    this.prodAt = -99;
  }

  get talking() { return Boolean(this.speech) && this.typed < this.length; }

  get busy() { return this.show.moving || this.talking || this.hop.moving; }

  get here() { return this.show.target > 0; }

  enter() { if (!this.here) { this.show.target = 1; audio.play('bells'); } }

  leave() { this.show.target = 0; this.hush(); }

  /** Natychmiast znika, np. przy wejściu na scenę. */
  vanish() { this.show.jump(0); this.hush(); }

  /** Szturchnięcie: dzwonki podskakują. */
  poke(force = 90) {
    for (const [x, y] of this.sway) { x.speed += (Math.random() - 0.5) * force * 2; y.speed -= force * (0.5 + Math.random()); }
    this.hop.speed = force * 0.5;
    audio.play('bells');
  }

  /** Odpowiedź na szturchanie. Kto nie przestaje, dostaje ją bez słów. */
  prodded(topic) {
    this.prods = this.time - this.prodAt < 8 ? this.prods + 1 : 1;
    this.prodAt = this.time;
    return this.prods % 4 ? { topic, mood: 'angry' } : { topic: 'finger.poke', mood: 'cheeky' };
  }

  /** Kwestia na temat: { topic, mood, params }. first: najlepsza z listy, na pierwszy raz. */
  quip({ topic, mood = 'idle', params, first = false }) { this.say(first ? opener(topic, params) : quip(topic, params), mood); }

  say(text, mood = 'idle') {
    this.mood = mood;
    this.text = text;
    this.typed = 0;
    this.quiet = 0;
    this.since = 0;
    this.setWidth(this.width);
    this.poke(40);
    if (HANDS[mood].right?.[0] === 'finger') audio.play('crank');
  }

  setWidth(width) {
    this.width = width;
    if (!this.text) return;
    this.speech = layoutSpeech(this.text, width);
    this.length = speechLength(this.speech);
    this.letters = this.speech.lines.flat().map((word) => word.text).join(' ');
  }

  hush() { this.speech = null; this.text = null; }

  update(dt) {
    this.time += dt;
    this.since += dt;
    this.show.update(dt);
    this.hop.update(dt);
    if (this.talking) {
      const before = Math.floor(this.typed);
      this.typed = Math.min(this.length, this.typed + dt * 52);
      const at = Math.floor(this.typed);
      if (at > before && at % 2 === 0 && /[\p{L}\d]/u.test(this.letters[at] || '')) audio.play('voice', this.letters.charCodeAt(at));
    } else this.quiet = (this.quiet || 0) + dt;
    this.sway.forEach(([x, y], i) => {
      x.target = Math.sin(this.time * 1.5 + i * 1.9) * 1.3 - this.show.speed * 1.6 + (this.talking ? Math.sin(this.time * 13 + i) * 1.2 : 0);
      y.target = Math.sin(this.time * 2.1 + i) * 0.7 + (this.talking ? Math.cos(this.time * 15 + i) : 0);
      x.update(dt);
      y.update(dt);
    });
    this.blinkAt -= dt;
    if (this.blinkAt < -0.13) this.blinkAt = 1.8 + Math.random() * 3.4;
    this.tick += dt;
    // z zapasem, bo dwie klatki ekranu to raz trochę mniej, a raz trochę więcej niż 1/30 s
    if (this.tick > FRAME * 0.85 || !this.frame) {
      this.tick = 0;
      if (this.here || this.show.moving || !this.frame) this.render();
    }
  }

  render() {
    const mouth = this.talking ? ['talk', 'small', 'talk', null][Math.floor(this.time * 11) % 4] : null;
    const limit = (v) => Math.max(-9, Math.min(9, Math.round(v)));
    const { front, ...hands } = HANDS[this.mood];
    if (front) hands[this.tilt < 0 ? 'left' : 'right'] = front;
    for (const [side, [name, gap, down]] of Object.entries(hands)) {
      const [glove, by] = GESTURES[name]?.(this.since) || [name, 0];
      hands[side] = [glove, gap, down + Math.round(by)];
    }
    const blink = this.blinkAt < 0, sway = this.sway.map(([x, y]) => [limit(x.value), limit(y.value)]);
    const tilt = Math.round((this.tilt + Math.max(-6, Math.min(6, this.show.speed * 2.2))) * 4) / 4;
    // namalowanie Bolca trwa osiem razy dłużej niż cała reszta stołu, więc tej samej pozy nie maluje się drugi raz
    const pose = JSON.stringify([look.suit, this.mood, mouth, blink, sway, hands, tilt]);
    if (pose === this.pose && this.frame) return;
    this.pose = pose;
    this.frame = drawJoker({ mood: this.mood, mouth, blink, sway, ...hands }).rotated(tilt, 52, 100);
  }

  /** (x, y): gdzie ma być środek twarzy, gdy Bolec jest w pełni wychylony; from: skąd wyjeżdża. */
  draw(s, x, y, from = [-70, 10], options) {
    if (!this.frame || (this.show.value < 0.02 && !this.here)) return;
    const hidden = 1 - this.show.value, bob = Math.round(Math.sin(this.time * 2.3) * 1.2) - Math.round(Math.max(-3, this.hop.value));
    s.blit(this.frame, x - 52 + from[0] * hidden, y - 62 + from[1] * hidden + bob, options);
  }

  /** Dymek rośnie w górę od bottom, więc krótka kwestia zostaje przy ustach. mouth: wysokość ust na ekranie. */
  drawSpeech(s, { x, bottom, tail, tailAt }, mouth) {
    if (!this.speech || this.show.value < 0.6) return;
    const h = this.speech.height + 14, y = bottom - h;
    drawBubble(s, x, y, this.speech, { shown: Math.floor(this.typed), tail, tailAt: tailAt ?? Math.max(9, Math.min(h - 14, mouth - y)) });
  }

  hit(jx, jy, x, y) { return this.here && Math.abs(x - jx) < 28 && y > jy - 48 && y < jy + 34; }
}
