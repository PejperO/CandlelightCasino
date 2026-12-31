/*
 * Wspólna scena stołu: komnata przy świecach, krupier, karty, żetony i efekty.
 * Rozmowy, portfel i zdrapki dokłada table.js, a samą grę pliki z tables/.
 */
import { Candles } from '../actors/candles.js';
import { CardActor } from '../actors/card.js';
import { Shuffler } from '../actors/cat.js';
import { DealerActor } from '../actors/dealer.js';
import { JokerActor } from '../actors/joker.js';
import { Skits } from '../actors/skits.js';
import { CARD_H, CARD_W } from '../art/cards.js';
import { CHIPS, chipSide, chipTop, restack } from '../art/chips.js';
import { royal10, small7 } from '../art/font.js';
import { Particles, drawBanner, rays } from '../art/fx.js';
import { drawPurse } from '../art/purse.js';
import { look } from '../art/look.js';
import { chamber } from '../art/castle.js';
import { weave } from '../art/luxury.js';
import { panel, shades, table } from '../art/room.js';
import { CLOTHS, DYES } from '../art/styles.js';
import { drawWhisper, plaque, tag } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Clock, Spring, ease } from '../core/anim.js';
import { total } from '../game/deck.js';
import { brief } from '../game/talk.js';
import { find } from '../i18n/index.js';
import { swap } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { spread, tableLayout } from './layout.js';

export const tops = CHIPS.map(chipTop);
const sides = CHIPS.map((chip) => [0, 3, 5].map((turn) => chipSide(chip, turn)));
/** Kolory napisu na środku. */
export const LOOKS = { lose: swap({ g: 'n' }), bust: swap({ g: 'r', r: 'n' }), push: swap({ g: 'b', r: 'b' }) };

/** Komnaty namalowane dla bieżącego rozmiaru ekranu, z każdym suknem, które leżało na stole. Samouczek i sklepik dzielą komnatę z blackjackiem. */
const painted = { key: null, rooms: {} };
/** Podmiana kolorów sukna, które teraz leży na stole, albo null. */
export const dye = () => CLOTHS[look.cloth];

export const pile = () => ({ cards: [], closed: false, shown: '', result: '', tone: 'neutral', note: '', ink: 'i2', pop: 0, x: 0, y: 0, width: CARD_W, shownWidth: CARD_W });

/** Ładna suma: "7/17" dla miękkiej ręki, a gdy jest już skończona (closed), po prostu "17". */
function score(cards, closed) {
  const { sum, soft } = total(cards);
  return soft && sum < 21 && cards.length > 1 && !closed ? `${sum - 10}/${sum}` : String(sum);
}

/** Te same sale z innym suknem. Każdy odcień farbuje się dopiero, gdy jest potrzebny, więc zmiana sukna nie zatrzymuje gry. */
export function dyed({ glow, ...rest }, cloth) {
  const lazy = (rooms, beat) => { const out = {}; for (const [name, room] of Object.entries(rooms)) { let art; Object.defineProperty(out, name, { enumerable: true, get: () => (art ||= weave(room, cloth, DYES[cloth], beat ? Number(name) : 0)) }); } return out; };
  return Object.assign(lazy(rest, false), { glow: lazy(glow, true) });
}

export class Felt {
  /** crest: znak na chorągwiach w komnacie, face: kto siedzi za stołem. */
  constructor(game, { crest = 'spade', face } = {}) {
    Object.assign(this, { game, crest });
    this.clock = new Clock();
    this.fx = new Particles();
    this.cat = new Shuffler();
    this.house = new DealerActor(face);
    this.candles = new Candles(2);
    this.joker = new JokerActor();
    this.skits = new Skits(this);
    this.duck = new Spring(0, { stiffness: 90, damping: 14 });
    this.pop = new Spring(0, { stiffness: 300, damping: 11 }); // podskok licznika monet
    this.clean();
  }

  /** Pusty stół. */
  clean() {
    this.dealer = pile();
    this.hands = [pile()];
    this.active = 0;
    this.focused = false; // czy wyróżniać aktywną z kilku rąk
    this.exhibit = false; // karty na wystawie: pośrodku stołu, z podpisem pod spodem
    this.gone = [];
    this.labels = [];
    this.chips = new Set();
    this.banner = null;
    this.whisper = '';
    this.pot = 0; // monety w grze: stawka z tym, co doszło po drodze
    this.heap = []; // żetony, które widać w stosiku
    this.counted = this.jolt = 0;
    this.shine = this.bright = this.gloom = 0;
    this.hurry = false;
  }

  get piles() { return [this.dealer, ...this.hands]; }

  get busy() {
    return this.clock.busy || this.jolt > 0 || this.fx.busy || this.joker.busy || this.cat.busy || this.house.busy || this.candles.busy || this.skits.busy || Boolean(this.banner) || this.shine > 0
      || this.labels.length > 0 || this.gone.length > 0 || this.piles.some((hand) => hand.pop > 0 || hand.cards.some((card) => card.moving));
  }

  leave() { this.clock.clear(); this.skits.stop(); this.joker.hush(); }

  /* ---------- sala ---------- */

  resize(screen) {
    this.skits.stop();
    this.screen = screen;
    const at = this.at = this.layout(screen);
    at.spawn = [at.shuffler[0] - 4, at.shuffler[1] + 2];
    this.chamber = this.build(screen, at);
    this.cat.flip = at.shuffler[0] < at.cx; // głową zawsze do krupiera
    this.joker.setWidth(at.bubble.width);
    this.arrange(true);
  }

  /** Miejsca na stole. Gra, która potrzebuje innych, zmienia to, co jej nie pasuje. */
  layout(screen) { return tableLayout(screen); }

  build(screen, at) {
    if (painted.key !== screen.key) Object.assign(painted, { key: screen.key, rooms: {} });
    return painted.rooms[this.crest] ||= { emerald: this.paint(screen, at) };
  }

  get rooms() { return this.roomsWith(look.cloth); }

  /** Sala z suknem ze sklepiku. Światło jest już namalowane, więc wystarczy podmienić kolory. */
  roomsWith(cloth) {
    return this.chamber[cloth] ||= DYES[cloth] ? dyed(this.chamber.emerald, cloth) : this.chamber.emerald;
  }

  paint({ w, h }, at) {
    const raw = new Surface(w, h), [cx, mid] = [at.cx, (at.dealerY + at.panelY) / 2];
    chamber(raw, w, at.arcY + at.sag + 12, this.crest, at);
    table(raw, { arcY: at.arcY, sag: at.sag, bottom: at.panelY, seam: at.seam });
    const lights = [
      ...at.candles.map(([x, y]) => ({ x: x + 14, y: y + 2, rx: 118, ry: 92, power: 0.8 })),
      { x: cx, y: mid, rx: w * 0.46, ry: (at.panelY - at.arcY) * 0.6, power: 0.64 },
    ];
    // płomienie drżą, więc sala ma trzy odcienie światła, a do tego mrok po przegranej i blask po wygranej
    return shades(raw, lights, [[0.94, 0.29], [1, 0.3], [1.05, 0.31], [0.55, 0.2], [1.25, 0.42]], [0, 0, w, at.panelY], (room) => panel(room, at.panelY, h - at.panelY));
  }

  /** Gdzie w poziomie siedzi krupier: na środku ekranu, o ile gra nie sadza go gdzie indziej. */
  get host() { return this.at.host ?? this.at.cx; }

  /** Górna krawędź kart na wystawie. */
  get middle() { const { at } = this; return Math.round((at.dealerY + at.playerY) / 2); }

  /** Rozkłada karty rąk; sprężyny dowiozą je na miejsce. */
  arrange(now = false) {
    if (!this.at) return;
    const { at } = this, n = this.dealer.cards.length;
    const step = n < 2 ? 0 : n === 2 ? CARD_W + 3 : Math.min(20, Math.floor((at.fan.limit - CARD_W) / (n - 1))), width = CARD_W + step * Math.max(0, n - 1);
    const seat = (hand, box, y, raise) => {
      Object.assign(hand, { x: box.x, y, width: box.width, shownWidth: box.shown ?? box.width });
      hand.cards.forEach((card, i) => {
        card.moveTo(box.x + i * box.step, y);
        card.raise.target = raise;
        if (now) card.settle();
      });
    };
    seat(this.dealer, { x: Math.round(at.cx - width / 2), step, width }, at.dealerY, 0);
    // karty na wystawie stoją ciut dalej od dymka
    const boxes = spread(this.hands.map((hand) => hand.cards.length), this.active, this.exhibit ? { ...at, cx: at.cx + 12 } : at), many = this.hands.length > 1;
    const y = this.exhibit ? this.middle : at.playerY;
    this.hands.forEach((hand, i) => {
      seat(hand, boxes[i], y, many && i === this.active && this.focused ? 4 : 0);
      for (const card of hand.cards) card.dim = many && this.focused && i !== this.active;
    });
  }

  /* ---------- karty ---------- */

  /** Karta z szuflera na stół. slow: karta po double, odkrywana z napięciem. */
  async give(hand, card, { hidden = false, slow = false } = {}) {
    const actor = new CardActor(card, ...this.at.spawn);
    hand.cards.push(actor);
    this.arrange();
    this.house.look((actor.x.target - this.host) / 50, 1);
    audio.play('slide');
    actor.bump(120);
    this.clock.wait(240).then(async () => {
      audio.play('land');
      this.dust(actor);
      if (hidden) return;
      if (slow) {
        audio.play('tension');
        actor.raise.target = 6;
        await this.clock.wait(520);
        actor.raise.target = 0;
      }
      await this.reveal(hand, actor, slow ? 320 : 200);
    });
    await this.clock.wait(slow ? 1180 : hidden ? 140 : 190); // następna karta rusza, zanim ta się odwróci
  }

  /** Karta siada na suknie i wzbija trochę kurzu. */
  dust({ x, y }) { this.fx.puff(x.target, y.target + CARD_H - 2, CARD_W); }

  async reveal(hand, actor, ms = 200) {
    audio.play('flip');
    await actor.flip(this.clock, ms);
    this.count(hand);
    audio.play('count', hand === this.dealer ? hand.cards.length - 3 : hand.cards.length - 1);
  }

  /** Przelicza sumę z odkrytych kart. */
  count(hand) {
    const open = hand.cards.filter((card) => card.turn >= 1).map((card) => card.card);
    hand.shown = open.length ? this.value(open, hand.closed) : '';
    hand.pop = 1;
  }

  /** Ile warte są odkryte karty, słowem albo liczbą. */
  value(cards, closed) { return score(cards, closed); }

  /** Skończona ręka: as nie ma już dwóch wartości, więc "8/18" zamienia się w "18". Zakryta karta niczego nie zdradza. */
  close(hand) {
    hand.closed = true;
    if (hand.shown.includes('/') && hand.cards.every((card) => card.turn >= 1)) this.count(hand);
  }

  /** Karty od razu na stole, bez animacji. */
  put(hand, cards, hidden = -1) {
    hand.cards = cards.map((card, i) => Object.assign(new CardActor(card, 0, 0), { turn: i === hidden ? 0 : 1 }));
    this.count(hand);
    hand.pop = 0;
  }

  /** Stare karty zjeżdżają ze stołu. */
  sweep() {
    const cards = this.piles.flatMap((hand) => hand.cards);
    cards.forEach((card, i) => { card.moveTo(-90 - i * 6, this.at.dealerY - 30); card.raise.target = 0; card.dim = false; });
    this.gone.push(...cards);
    if (cards.length) audio.play('slide');
    this.dealer = pile();
    this.hands = [pile()];
    this.active = 0;
    this.focused = this.exhibit = false;
    this.labels = [];
    if (this.banner) this.banner.hold = Math.min(this.banner.hold, this.banner.age);
  }

  /* ---------- żetony i efekty ---------- */

  /** Numer najgrubszego żetonu, jakim się tu gra. */
  get highest() { return 3; }

  /** Ile monet leży w stosiku. */
  get onTable() { return this.pot; }

  /** Stosik zawsze idzie za kwotą, więc nie ma drugiego miejsca, o którym można zapomnieć. */
  stackUp() {
    const amount = this.onTable;
    if (amount === this.counted) return;
    this.heap = restack(this.heap, amount, this.highest);
    if (amount > this.counted) this.jolt = 1;
    this.counted = amount;
  }

  /** Żeton leci łukiem i ląduje w stosie albo na tacce. */
  async toss(index, from, to, ms = 240) {
    const chip = { index, x: from[0], y: from[1] };
    this.chips.add(chip);
    await this.clock.run(ms, (u) => {
      chip.x = from[0] + (to[0] - from[0]) * u;
      chip.y = from[1] + (to[1] - from[1]) * u - Math.sin(u * Math.PI) * 26;
    }, ease.inOut);
    this.chips.delete(chip);
    audio.play('chip');
  }

  /** Napis ulatujący nad kartami: złota liczba albo, gdy ma ton, plakietka. */
  label(text, x, y, tone = '') { this.labels.push({ text, x, y, tone, age: 0 }); }

  /** Wielki napis na środku stołu. top: największa skala liter. */
  show(name, { look = null, hold = 1.15, top = 2 } = {}) { this.banner = { lines: find(`banner.${name}`), age: 0, hold, look, top }; }

  /** Wygrana nabija się po kolei: karta, karta, suma. */
  async tally(hand, { slow = false, step = 0 } = {}) {
    for (const card of hand.cards) {
      card.bump(150);
      card.flash = 0.07;
      this.label(`+${points(card.card)}`, card.x.target + CARD_W / 2, card.y.target - 6);
      audio.play('count', step++);
      await this.clock.wait(slow ? 170 : 95);
    }
    hand.tone = 'gold';
    hand.pop = 1;
    this.fx.sparks(hand.x, hand.y, hand.width, CARD_H, slow ? 26 : 12);
    return step;
  }

  /** Święto: promienie, konfetti i świece strzelające w górę. */
  party(big = false) {
    this.shine = big ? 2.6 : 1.1;
    this.bright = big ? 1.6 : 0.7;
    this.candles.blaze(big ? 2 : 0.9);
    if (!big) return;
    this.game.shake(5, 0.4);
    this.game.buzz([30, 40, 70]);
    this.fx.confetti(this.at.cx, this.at.playerY + 10, 46);
    this.cat.wake(3);
    if (this.cat.loving) this.fx.hearts(this.at.shuffler[0] + 14, this.at.shuffler[1] - 14);
    this.house.feel('wide', 2.4);
  }

  /** Porażka: mrok, a czasem gaśnie świeca. */
  gloomy(hard = false) {
    this.gloom = hard ? 0.5 : 0.3;
    this.house.feel('smile', 2);
    if (hard) { this.game.shake(3, 0.3); this.game.buzz(60); }
    if (hard || Math.random() < 0.3) this.candles.snuff();
  }

  /* ---------- klatka ---------- */

  update(dt) {
    const step = this.hurry ? dt * 2.6 : dt;
    this.clock.update(step);
    this.fx.update(dt);
    this.cat.update(dt);
    this.house.update(dt);
    this.candles.update(dt);
    this.skits.update(dt);
    this.joker.update(dt);
    this.duck.target = this.leeway;
    this.duck.update(dt);
    for (const name of ['shine', 'bright', 'gloom']) this[name] = Math.max(0, this[name] - dt);
    this.jolt = Math.max(0, this.jolt - dt * 5);
    this.stackUp();
    for (const hand of this.piles) {
      hand.pop = Math.max(0, hand.pop - dt * 5);
      for (const card of hand.cards) card.update(step);
    }
    for (const card of this.gone) card.update(dt);
    this.gone = this.gone.filter((card) => card.x.value > -60);
    for (const label of this.labels) label.age += dt;
    this.labels = this.labels.filter((label) => label.age < 0.75);
    if (this.banner) this.banner.age += step;
  }

  /** Ściany, stół i panel. flicker: jak mocno świecą teraz świece. */
  drawFloor(s, flicker) {
    const { glow, gloom, bright } = this.rooms;
    s.px.set((this.gloom > 0 ? gloom : this.bright > 0 ? bright : glow[flicker]).px);
  }

  drawRoom(s) {
    const { at } = this;
    this.drawFloor(s, [1, 0, 1, 2, 1, 1, 2, 0][Math.floor(this.game.time * 7) % 8]);
    this.house.draw(s, this.host, at.dealerTop, at.arcY - 1);
    this.skits.draw(s, 0);
    this.candles.draw(s, at.candles);
    this.skits.draw(s, 1);
    this.cat.draw(s, ...at.shuffler);
    this.skits.draw(s, 2);
  }

  /** Ręce od spodu: ta, którą się teraz gra, leży na wierzchu. */
  get order() { return [this.dealer, ...this.hands.filter((_, i) => i !== this.active), this.hands[this.active]]; }

  drawCards(s) {
    const { at } = this, time = this.game.time;
    if (this.shine > 0) rays(s, at.mid ?? at.cx, (this.exhibit ? this.middle : at.playerY) + CARD_H / 2, time * 0.9, Math.min(1, this.shine * 2) * 125, { bottom: at.panelY });
    this.drawPot(s);
    for (const card of this.gone) card.draw(s, time);
    for (const hand of this.order) for (const card of hand.cards) card.draw(s, time);
  }

  /** Sumy i wyniki, na wierzchu wszystkich kart. */
  drawSums(s) {
    const { at } = this, many = this.hands.length > 1;
    for (const hand of this.order) {
      if (!hand.shown) continue;
      const house = hand === this.dealer, side = house || !many;
      // przy kilku rękach suma leży na środku kart, bo niżej stoi Bolec, a po rozliczeniu zamienia się w wynik
      const below = house || this.exhibit, crowd = many && !below, text = crowd && hand.result ? hand.result : hand.shown;
      const art = tag(text, { tone: hand.tone, note: crowd && (at.tight || hand.result) ? '' : hand.note, ink: hand.ink, column: side || crowd });
      // szeroka tabliczka nie wystaje w lewo poza karty, bo tam sięga dzwonek Bolca
      const x = side ? hand.x + hand.width + 3 : Math.max(hand.x + 6, hand.x + hand.shownWidth / 2 - art.w / 2);
      const y = hand.y + (side ? (house ? 18 : 6) : crowd ? 24 : CARD_H - 9);
      const left = Math.round(Math.max(2, Math.min(s.w - art.w - 2, x))), top = Math.round(y - Math.round(hand.pop * 5));
      s.blit(art, left, top);
      hand.badge = [left, top, art.w, art.h];
    }
    this.fx.draw(s);
  }

  /** Portfel w lewym górnym rogu. part: jaka część drogi do następnej zdrapki już za nami. */
  drawWallet(s, amount, part = null) { drawPurse(s, ...this.at.hud, amount, { part, time: this.game.time, pop: this.pop, silver: Boolean(this.game.guest.tester) }); }

  /** Stosik żetonów z kwotą. Gdy coś dojdzie, górny żeton przysiada, a tabliczka podskakuje. */
  drawPot(s) { this.drawHeap(s, this.at.stack, this); }

  drawHeap(s, [x, y], { counted, heap, jolt }) {
    const up = Math.round(jolt * 3);
    if (!counted) return;
    s.shadow(sides[0][0], x + 1, y + 2);
    heap.forEach((chip, i) => s.blit(sides[chip][(i * 7) % 3], x + (i % 3 === 1 ? 1 : 0), y - i * 4 - (i && i === heap.length - 1 ? up : 0)));
    const text = brief(counted), w = small7.measure(text) + 8, left = Math.max(3, Math.round(x + 11 - w / 2));
    s.blit(plaque(w, 13, { edge: jolt ? 'g4' : 'g2' }), left, y + 13 - up);
    small7.draw(s, text, left + 4, y + 16 - up, jolt ? 'g5' : 'g4');
  }

  /** Ile pikseli Bolec odsuwa się w bok, gdy na stole leży kilka rąk. */
  get leeway() {
    const { at, hands } = this;
    if (hands.length < 2 || this.exhibit) return 0;
    return Math.max(0, at.joker[0] + 50 - Math.min(...hands.map(({ x }) => x)));
  }

  /** Gdzie teraz jest twarz Bolca. */
  get face() {
    const { at: { joker: [x, y] } } = this;
    return [x - Math.round(this.duck.value), y];
  }

  drawJoker(s) { this.joker.draw(s, ...this.face, this.at.jokerFrom, { clip: [0, 0, s.w, this.at.panelY] }); }

  drawSpeech(s) {
    const { at: { bubble, joker }, face: [x, y] } = this;
    this.joker.drawSpeech(s, { ...bubble, tailAt: Math.max(16, bubble.tailAt + x - joker[0]) }, y + 10);
  }

  /** Wszystko, co lata nad stołem: żetony, liczby, napisy i dymki. */
  drawAir(s) {
    const { at } = this;
    for (const { index, x, y } of this.chips) s.shadow(tops[index], x - 11, y - 8).blit(tops[index], x - 12, y - 13);
    for (const { text, x, y, age, tone } of this.labels) {
      const up = Math.round(14 * Math.min(1, age * 4));
      if (tone) {
        const art = tag(text, { tone });
        s.blit(art, Math.max(2, Math.min(s.w - art.w - 2, x - art.w / 2)), y - up);
        continue;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) royal10.center(s, text, x + dx, y - up + dy, 'n0');
      royal10.center(s, text, x, y - up, 'g4');
    }
    if (this.whisper) drawWhisper(s, this.whisper, this.host, Math.max(at.arcY - 15, at.dealerTop + 25));
    this.drawSpeech(s);
    if (this.banner) {
      const { lines, age, look, hold, top } = this.banner;
      if (!drawBanner(s, lines, at.mid ?? at.cx, (at.dealerY + CARD_H + at.playerY) / 2, age, { map: look, hold, top })) this.banner = null;
    }
  }

  /** Dotknięcia rzeczy, które nie są przyciskami. Zwraca, co trafiono. */
  touch(x, y) {
    const { at } = this;
    if (this.cat.hit(...at.shuffler, x, y)) {
      this.cat.pet();
      if (!this.cat.loving) return 'box';
      this.fx.hearts(at.shuffler[0] + 14, at.shuffler[1] - 12);
      return 'cat';
    }
    if (this.joker.hit(...this.face, x, y)) { this.joker.poke(150); return 'joker'; }
    const card = this.piles.flatMap((hand) => hand.cards).reverse().find((actor) => actor.contains(x, y));
    if (card) { card.bump(120); audio.play('land'); return 'card'; }
    const candle = this.candles.hit(at.candles, x, y);
    if (candle >= 0) {
      audio.play(this.candles.toggle(candle) ? 'match' : 'puff');
      return 'candle';
    }
    if (this.house.hit(this.host, at.dealerTop, at.arcY, x, y)) { this.house.feel('wide', 1.2); return 'dealer'; }
    return null;
  }
}

const points = ({ rank }) => (rank === 'A' ? 11 : 'JQK'.includes(rank) ? 10 : Number(rank));
