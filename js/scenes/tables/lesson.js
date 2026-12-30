/*
 * Samouczek blackjacka: Bolec uczy gry w siedmiu krótkich scenach. To prawdziwy stół z prawdziwymi zasadami,
 * tylko talia jest ułożona, a portfel na niby. Gracz klika te same przyciski, co później w grze.
 */
import { CardActor } from '../../actors/card.js';
import { CARD_H, CARD_W } from '../../art/cards.js';
import { button } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { Store, memory } from '../../core/store.js';
import { BlackjackSeat } from '../../game/blackjack/seat.js';
import { cards, stackedDeck } from '../../game/deck.js';
import { Guest } from '../../game/guest.js';
import { find, quip, t } from '../../i18n/index.js';
import { pile } from '../felt.js';
import { Blackjack } from './blackjack.js';

/** Karty na wystawie: karta, ile jest warta, kwestia i mina Bolca. */
const SHOWCASE = [['7♠', '7', 'number', 'smug'], ['K♥', '10', 'face', 'wink'], ['A♦', '1/11', 'ace', 'happy']];

/** Scenariusz. Talia: gracz, krupier, gracz, krupier zakryta, a dalej karty dobierane po kolei. */
const PLOT = [
  /** Cel gry, od razu z hukiem. */
  async (lesson) => {
    lesson.exhibit = true;
    await lesson.clock.wait(420);
    lesson.headline('goal');
    lesson.tell('goal', 'happy');
    await lesson.next();
    lesson.dropHeadline();
  },
  /** Ile są warte karty. */
  async (lesson) => {
    await lesson.showcase();
    await lesson.next();
  },
  /** HIT, STAND i krupier, który musi dobierać. */
  async (lesson) => {
    await lesson.hand('5♣ 7♠ 4♦ 9♥ J♥ K♦');
    lesson.tell('hit', 'smug');
    await lesson.move('hit');
    lesson.tell('stand', 'happy');
    await lesson.move('stand', { then: ['dealer', 'smug'], slow: 1700, end: ['won', 'happy'] });
    await lesson.next();
  },
  /** BUST. */
  async (lesson) => {
    await lesson.hand('K♣ 9♠ 6♥ 8♦ Q♦');
    lesson.tell('danger', 'sad');
    await lesson.move('hit', { end: ['lost', 'shock'] });
    await lesson.next();
  },
  /** BLACKJACK. */
  async (lesson) => {
    await lesson.hand('A♠ 6♦ K♥ 9♣', { then: ['best', 'wink'], end: ['natural', 'shock'] });
    await lesson.next();
  },
  async (lesson) => {
    await lesson.hand('6♠ 5♦ 5♥ J♣ 10♥ 4♠');
    lesson.tell('double', 'happy');
    await lesson.move('double', { end: ['doubled', 'shock'] });
    await lesson.next();
  },
  async (lesson) => {
    await lesson.hand('A♠ 6♣ A♦ 10♦ 9♣ 8♥ 7♥');
    lesson.tell('split', 'wink');
    await lesson.move('split', { end: ['splitted', 'happy'] });
    await lesson.next();
  },
];

export class Lesson extends Blackjack {
  /** Portfel na niby, żeby nauka nic nie kosztowała. */
  get seat() { return this.sandbox; }

  get guest() { return this.sandbox.guest; }

  get hints() { return true; }

  get progress() { return this.step / PLOT.length; }

  get exitLabel() { return t('ui.skip'); }

  /** Podczas nauki nikt nie rozprasza. */
  get playful() { return false; }

  /** Ściąga przyjdzie później, najpierw podstawy. */
  get help() { return {}; }

  /** Portfel jest na niby, więc premia za dyplom czeka przy prawdziwym stole. */
  get generous() { return false; }

  enter() {
    this.sandbox = new BlackjackSeat(new Guest(new Store(memory())));
    this.clean();
    this.settleDown();
    this.candles.light();
    this.joker.vanish();
    Object.assign(this, {
      paper: null, sheet: null, tip: null, keep: false, dared: new Set(), voice: '', staked: 0, step: 0, ending: false, aside: false, told: null,
      want: null, lines: {}, waiting: null, onNext: null, onShown: null, nudge: 0,
    });
    this.open('bet');
    audio.scene('lesson');
    this.play();
  }

  leave() { super.leave(); this.waiting = this.onNext = this.onShown = null; }

  exit() { this.game.go('blackjack'); }

  async play() {
    for (const scene of PLOT) { await scene(this); this.step++; }
    this.settleDown();
    this.sweep();
    this.pot = this.staked = 0;
    this.exhibit = this.ending = true;
    this.open('bet');
    this.headline('done');
    this.party(true);
    this.shine = Infinity;
    this.tell('finale', 'happy');
    this.game.guest.ledger.earn('course');
  }

  /* ---------- narzędzia scenariusza ---------- */

  tell(topic, mood) {
    this.told = { text: quip(`lesson.${topic}`), mood };
    this.aside = false;
    this.joker.enter();
    this.joker.say(this.told.text, mood);
  }

  /** Wielki napis z promieniami, który zostaje, aż gracz pójdzie dalej. */
  headline(name) {
    this.show(name, { hold: Infinity, top: 3 });
    this.shine = Infinity;
    this.fx.confetti(this.at.cx, this.at.playerY, 34);
    audio.play('win', 4);
    this.game.shake(4, 0.35);
    this.game.buzz([30, 40, 60]);
  }

  dropHeadline() { this.banner.hold = this.banner.age; this.shine = 0.3; }

  /** Czeka na DALEJ. */
  next() { this.open('bet'); return new Promise((done) => { this.onNext = done; }); }

  forward() {
    const go = this.onNext;
    if (!go || this.game.time < this.guard) return;
    this.onNext = null;
    go();
  }

  /** Czeka, aż po wszystkich animacjach stół znowu czegoś chce od gracza. */
  ready() { return new Promise((done) => { this.waiting = done; }); }

  open(phase) {
    super.open(phase);
    if (phase === 'busy' || !this.waiting) return;
    const go = this.waiting;
    this.waiting = null;
    go();
  }

  /** Rozdanie z ułożonej talii. lines: then to kwestia na początek, end po wyniku. */
  async hand(pack, lines = {}) {
    Object.assign(this, { pack, lines, guard: 0 });
    const ready = this.ready();
    this.deal();
    if (lines.then) this.tell(...lines.then);
    await ready;
  }

  /** Korona nad jednym ruchem. lines: then to kwestia po kliknięciu, end po wyniku, slow pauza, zanim krupier dobierze. */
  async move(name, lines = {}) {
    Object.assign(this, { want: name, lines });
    await this.ready();
  }

  /** Trzy zakryte karty; każdą trzeba odkryć. */
  async showcase() {
    this.sweep();
    this.exhibit = true;
    this.hands = SHOWCASE.map(() => pile());
    this.open('bet');
    for (const [i, [card]] of SHOWCASE.entries()) {
      const actor = new CardActor(cards(card)[0], ...this.at.spawn);
      this.hands[i].cards.push(actor);
      this.arrange();
      audio.play('slide');
      actor.bump(120);
      await this.clock.wait(170);
    }
    this.tell('values', 'wink');
    await new Promise((done) => { this.onShown = done; });
  }

  async uncover(i) {
    const hand = this.hands[i], [actor] = hand.cards, [, label, topic, mood] = SHOWCASE[i];
    if (actor.turn > 0 && actor.turn < 1) return;
    this.tell(topic, mood);
    if (actor.turn === 1) { actor.bump(120); return; }
    audio.play('flip');
    await actor.flip(this.clock, 220);
    Object.assign(hand, { shown: label, pop: 1, tone: 'gold' });
    this.fx.sparks(hand.x, hand.y, CARD_W, CARD_H, 14);
    audio.play('count', i * 2 + 1);
    if (this.hands.some((other) => !other.shown)) return;
    this.onShown?.();
    this.onShown = null;
  }

  /* ---------- co przy stole działa inaczej ---------- */

  deck() { return stackedDeck(this.pack); }

  act(move) {
    if (move !== this.want) return undefined;
    this.want = null;
    return super.act(move);
  }

  /** Krupier dobiera dopiero, gdy Bolec zdąży wytłumaczyć dlaczego. */
  beat({ type, to }) { return this.lines.slow && type === 'card' && to === 'dealer' ? this.clock.wait(this.lines.slow) : undefined; }

  react() { if (this.lines.then) this.tell(...this.lines.then); else super.react(null); }

  comment() { if (this.lines.end) this.tell(...this.lines.end); return null; }

  choices() { return { can: this.phase === 'play' && this.want ? { [this.want]: true } : {}, advice: null, wanted: this.want }; }

  advise() {}
  ante() {}
  warm() {}
  reward() {}
  drawPrint() {}
  drawSlot() {}

  /** Po żarcie na boku Bolec wraca do lekcji. */
  listen() {
    const { joker, told } = this;
    if (!this.aside || !told || joker.talking || joker.quiet < 1.8) return;
    this.aside = false;
    joker.say(told.text, told.mood);
    joker.typed = joker.length;
  }

  remark(line) { this.joker.quip(line); this.aside = true; }

  /* ---------- klatka ---------- */

  update(dt) {
    super.update(dt);
    // zakryta karta podskakuje, żeby było wiadomo, w co stukać
    this.nudge += dt;
    if (!this.onShown || this.nudge < 0.7) return;
    this.nudge = 0;
    const closed = this.hands.map((hand) => hand.cards[0]).filter((card) => card.turn === 0);
    closed[Math.floor(this.game.time / 0.7) % Math.max(1, closed.length)]?.bump(110);
  }

  drawPanel(s, ui) {
    if (this.onShown) this.drawTargets(ui);
    if (this.ending) this.drawEnding(s, ui);
    else if (this.phase === 'bet') this.drawNext(s, ui);
    else this.drawMoves(s, ui);
  }

  /** Karty na wystawie są przyciskami. */
  drawTargets(ui) {
    this.hands.forEach((hand, i) => {
      if (hand.cards.length) ui.button(`card-${i}`, [hand.x, hand.y, CARD_W, CARD_H], t('ui.flip', { n: i + 1 }), () => this.uncover(i), { keys: [String(i + 1)] });
    });
  }

  drawNext(s, ui) {
    const { at } = this, w = 150, box = [Math.round(at.cx - w / 2), at.panelY + 12, w, 31], off = !this.onNext;
    const state = ui.button('next', box, t('ui.next'), () => this.forward(), { off, keys: [' ', 'enter'] });
    s.blit(button({ w, h: 31, ramp: 'g', label: t('ui.next'), off, best: !off && !state.down && this.game.time % 1.8 < 0.16, ...state }), box[0], box[1]);
    this.drawSteps(s, box[0] + w + 48, box[1] + 11);
  }

  /** Paciorki postępu: ile scen za nami. */
  drawSteps(s, cx, y) {
    const x0 = Math.round(cx - (PLOT.length * 10 - 3) / 2);
    PLOT.forEach((_, i) => {
      const now = i === this.step, done = i < this.step, up = now ? Math.round(Math.abs(Math.sin(this.game.time * 3.4)) * 1.6) : 0, [edge, fill] = done ? ['g2', 'g4'] : now ? ['g4', 'r4'] : ['n3', 'n1'];
      s.panel(x0 + i * 10, y - up, 7, 7, 'n0', 2).panel(x0 + i * 10 + 1, y + 1 - up, 5, 5, edge, 1).rect(x0 + i * 10 + 2, y + 2 - up, 3, 3, fill);
      if (done) s.set(x0 + i * 10 + 2, y + 2, 'g5');
    });
  }

  /** Prosto do prawdziwego stołu, z podpowiedziami albo bez. */
  graduate(hints) {
    const seat = this.game.seat('blackjack');
    if (seat.hints !== hints) seat.toggle();
    this.game.go('blackjack', { graduate: true });
  }

  /** Koniec lekcji: prosto do stołu. */
  drawEnding(s, ui) {
    const { at } = this, w = 150, x = at.cx - w - 2;
    [['helped', 'e', true], ['wild', 'r', false]].forEach(([id, ramp, hints], i) => {
      const [label, sub] = find(`ui.${id}`), box = [x + i * (w + 4), at.panelY + 12, w, at.row];
      const state = ui.button(id, box, `${label}: ${sub}`, () => this.graduate(hints), { keys: i ? ['2'] : ['1', 'enter', ' '] });
      s.blit(button({ w: box[2], h: box[3], ramp, label, best: !i && this.game.time % 1.8 < 0.16, ...state }), box[0], box[1]);
    });
  }
}
