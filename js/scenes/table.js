/*
 * Stół: prowadzi rozdanie od stawki do wypłaty. Zasady i portfel ma game/seat.js, salę i efekty felt.js.
 * Fazy: bet (stawka, także zaraz po wyniku), busy (lecą karty), insurance (krupier pyta), play (ruch gracza).
 */
import { CARD_H } from '../art/cards.js';
import { CHIPS, COIN, change } from '../art/chips.js';
import { royal10, small7 } from '../art/font.js';
import { award } from '../art/badges.js';
import { pip } from '../art/suits.js';
import { TICKET_ICON, ticketSlot, ticketStack } from '../art/ticket.js';
import { button, iconButton, plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Spring, ease } from '../core/anim.js';
import { brief, cameo, hint, insuranceQuip, reaction, signed, verdict, welcome } from '../game/coach.js';
import { spell, total } from '../game/deck.js';
import { insuranceOdds } from '../game/odds.js';
import { PRIZES, TICKET_EVERY } from '../game/seat.js';
import { find, quip, t } from '../i18n/index.js';
import { C, DARKER, LIGHTER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { corner } from './corner.js';
import { Felt, LOOKS, dye, pile, tops } from './felt.js';
import { Scratch } from './scratch.js';
import { Sheet } from './sheet.js';
import { Visit } from './visit.js';

const MOVES = [['hit', 'e', 'h'], ['stand', 'r', 's'], ['double', 'g', 'd'], ['split', 'b', 'p']];
/** Tyle sekund wisi nad stołem nowa odznaka. */
const AWARD = 2.8;
const MUTE = { button: () => ({ hot: false, down: false }), announce() {} };

export class Table extends Felt {
  constructor(game) {
    super(game);
    this.flying = new Set();
    this.phase = 'bet';
    this.shown = this.staked = 0;
    this.still = 0; // od ilu klatek na stole nic się nie dzieje
    this.voice = '';
  }

  get seat() { return this.game.seat; }

  get busy() { return super.busy || this.pop.moving || this.flying.size > 0 || Boolean(this.prize || this.paper?.busy || this.sheet?.moving); }

  enter({ school = false, graduate = false } = {}) {
    const { seat } = this, first = !seat.store.get('met');
    this.settleDown();
    this.clean();
    this.candles.light();
    Object.assign(this, { school, paper: null, sheet: null, tip: null, aside: false, keep: false, asked: 0, lost: false, hinted: false, joked: false, dared: new Set() });
    this.joker.vanish();
    this.open('bet');
    const hello = graduate ? { topic: 'welcome.graduate', mood: 'happy' } : welcome(seat, { first });
    this.warm();
    if (seat.playing) this.resume();
    this.arrange(true);
    this.stackUp();
    this.jolt = 0; // stosik już leżał, nikt go teraz nie dokłada
    if (seat.due) { this.visit(); return; }
    if (seat.broke) { this.rescue(); return; }
    if (!school) { if (seat.playing) this.proceed(); return; }
    seat.store.set({ met: true });
    this.clock.wait(450).then(() => {
      this.joker.enter();
      this.joker.quip(hello);
      return this.clock.wait(seat.playing ? 2400 : 0);
    }).then(() => { if (seat.playing && this.phase === 'busy') this.proceed(); });
  }

  leave() { super.leave(); this.settleDown(); this.prize = null; }

  /** Przerywa animacje, które dotyczą tylko wyglądu, i pokazuje stan końcowy. */
  settleDown() {
    this.clock.clear();
    this.flying.clear();
    this.chips?.clear();
    this.pop.jump(0);
    const { seat } = this;
    this.shown = seat.balance;
    this.pot = seat.playing ? seat.round.stake : 0;
    this.staked = seat.broke ? 0 : seat.bet;
  }

  /** Ręka przerwana zamknięciem strony wraca na stół dokładnie taka, jaka była. */
  resume() {
    const { round } = this.seat;
    this.hands = round.hands.map(({ cards }) => { const hand = pile(); this.put(hand, cards); return hand; });
    this.put(this.dealer, round.dealer, 1);
    this.active = round.active;
    for (const hand of this.hands.slice(0, this.active)) this.close(hand);
    this.focused = round.hands.length > 1;
    this.pot = round.stake;
    this.open('busy');
  }

  open(phase) {
    // palec, który stukał w poprzedni guzik albo poganiał karty, nie trafi przypadkiem w nowy
    this.guard = phase === 'bet' || this.hurry ? this.game.time + 0.35 : 0;
    this.phase = phase;
    this.hurry = false;
  }

  /** Muzyka gęstnieje z każdą wygraną z rzędu. */
  warm() { audio.scene('table', Math.max(0, Math.min(3, this.seat.session.streak - 1))); }

  /** Dotknięcie w trakcie rozdawania przyspiesza karty. */
  rush() { if (this.phase === 'busy' && !this.sheet?.open) this.hurry = true; }

  /* ---------- stawka ---------- */

  /** Między rękami w stosiku leży stawka na następną, ale dopiero, gdy zejdą z niego żetony z poprzedniej. */
  get onTable() { return this.pot || (this.phase === 'bet' ? this.staked : 0); }

  /** Wierzch stosiku, tu ląduje żeton. */
  get top() { const [x, y] = this.at.stack; return [x + 11, y - (this.heap.length + this.chips.size) * 4]; }

  chip(i, box) {
    if (this.phase !== 'bet' || this.game.time < this.guard) return;
    const changed = this.seat.raise(CHIPS[i].value);
    if (!changed) { audio.play('push'); return; }
    const { bet } = this.seat;
    audio.play('chip');
    this.toss(i, [box[0] + 13, box[1] + 14], this.top, 200).then(() => { this.staked = Math.max(this.staked, Math.min(bet, this.seat.bet)); });
    if (bet === this.seat.max) this.dare('bets.max', 'shock');
  }

  /** Stawka na następną rękę wraca z portfela na stół. */
  async ante() {
    const { seat, at: { hud: [x, y] } } = this;
    if (seat.broke || this.staked >= seat.bet) return;
    await this.toss(change(seat.bet, this.highest)[0], [x + 12, y + 10], this.top, 230);
    this.staked = seat.bet;
  }

  clearBet() {
    if (this.phase !== 'bet' || this.game.time < this.guard) return;
    this.seat.clearBet();
    this.staked = this.seat.bet;
    audio.play('chip');
  }

  async deal() {
    const { seat, school } = this;
    if (this.phase !== 'bet' || this.game.time < this.guard || this.paper) return;
    if (seat.broke) { this.rescue(); return; }
    this.settleDown();
    const all = seat.bet === seat.balance && seat.bet >= 200, events = seat.deal(this.deck());
    this.sweep();
    this.open('busy');
    this.staked = this.pot = seat.round.bet;
    this.shown -= seat.round.bet;
    this.voice = this.whisper = '';
    this.tip = null;
    this.keep = all && !school;
    if (school) this.joker.hush();
    else if (all) this.speak({ topic: 'wild.allin', mood: 'shock' });
    else if (seat.round.bet > seat.min || seat.balance < 3000 || !this.dare('bets.min', 'wink')) this.joker.leave();
    this.cat.shuffle();
    this.house.feel('calm', 0);
    audio.play('chip');
    await this.clock.wait(this.gone.length ? 330 : 240);
    await this.run(events);
  }

  /** Ustawiona talia do testów; undefined to uczciwe tasowanie. */
  deck() { return this.game.rig?.(); }

  /* ---------- przebieg ręki ---------- */

  async run(events) {
    for (const event of events) { await this.beat(event); await STEPS[event.type](this, event); }
    if (this.seat.playing) { await this.clock.wait(270); this.proceed(); }
  }

  /** Pauza przed zdarzeniem. Korzysta z niej samouczek. */
  beat() {}

  proceed() {
    if (this.seat.round.phase === 'insurance') this.ask();
    else this.turn();
  }

  turn() {
    const { seat, school } = this, { round } = seat, hand = this.hands[this.active], { cards } = round.hand;
    this.open('play');
    this.voice = [round.hands.length > 1 ? t('voice.split', { n: round.active + 1, of: round.hands.length }) : '',
      t('voice.hand', { cards: spell(cards), sum: total(cards).sum, up: round.up.rank })].join(' ');
    if (school) this.advise(hand);
  }

  /** Szkółka: procenty przy kartach i rada w dymku. */
  advise(hand) {
    const { advice, round } = this.seat, line = hint(round, advice), percent = (p) => `${t('ui.bust')} ${Math.round(p * 100)}%`;
    if (advice.bust > 0) Object.assign(hand, { note: percent(advice.bust), ink: advice.bust > 0.5 ? 'r5' : 'i2' });
    Object.assign(this.dealer, { note: percent(advice.dealerBust), ink: advice.dealerBust > 0.35 ? 'e5' : 'i2' });
    this.tip = { text: quip(line.topic, line.params), mood: line.mood };
    this.joker.enter();
    this.joker.say(this.tip.text, this.tip.mood);
  }

  async act(move) {
    const { seat, school } = this;
    if (this.phase !== 'play' || this.game.time < this.guard || !seat.options()[move]) return;
    const events = seat.act(move), { grade } = seat.notes.at(-1);
    this.open('busy');
    this.tip = null;
    for (const hand of this.piles) hand.note = '';
    if (school) this.react(grade);
    if (move === 'stand') audio.play('stand');
    await this.run(events);
  }

  /** Mina Bolca zaraz po ruchu. */
  react(grade) {
    const line = reaction(grade);
    if (line) this.joker.quip(line);
    else { this.joker.hush(); this.joker.mood = 'wink'; }
  }

  /** Krupier pyta o ubezpieczenie, a Bolec ma na ten temat zdanie w każdym trybie. */
  ask() {
    this.open('insurance');
    this.whisper = t('dealer.insurance');
    this.voice = t('voice.ask');
    this.house.feel('sharp', 60);
    this.house.look(0, 1);
    audio.play('ask');
    this.tease();
  }

  tease() {
    const { store, round } = this.seat, first = !store.get('asked');
    store.set({ asked: true });
    this.speak({ ...insuranceQuip(round.hands[0].cards), first });
  }

  async insure(yes) {
    if (this.phase !== 'insurance' || this.game.time < this.guard) return;
    const events = this.seat.insure(yes), { insurance } = this.seat.round;
    this.open('busy');
    this.whisper = '';
    this.house.feel('calm', 0);
    this.joker.quip({ topic: yes ? 'insurance.took' : 'insurance.declined', mood: yes ? 'sad' : 'happy' });
    if (yes) await this.wager(insurance);
    await this.clock.wait(420);
    await this.run(events);
  }

  /** Dokłada monety z portfela do stawki na stole. */
  async wager(amount) {
    const [bx, by] = this.at.hud;
    this.shown -= amount;
    this.pop.speed = -40;
    await this.toss(change(amount, this.highest)[0] ?? 0, [bx + 12, by + 10], this.top, 230);
    this.pot += amount;
  }

  /** Podgląd karty krupiera pod spodem, z zaglądaniem. */
  async peek(blackjack) {
    const hole = this.dealer.cards[1];
    this.house.feel('sharp', 1.4);
    this.house.look(0.3, 1);
    this.house.lean(3);
    hole.raise.target = 6;
    this.whisper = t('dealer.silence');
    audio.play('peek');
    await this.clock.wait(620);
    this.whisper = '';
    this.house.lean(0);
    hole.raise.target = 0;
    if (blackjack) this.house.feel('wide', 1.6);
    await this.clock.wait(blackjack ? 180 : 60);
  }

  async split(i) {
    const from = this.hands[i], to = pile(), { bet } = this.seat.round;
    to.cards = [from.cards.pop()];
    this.hands.splice(i + 1, 0, to);
    this.active = i;
    this.focused = true;
    for (const hand of [from, to]) this.count(hand);
    audio.play('slide');
    this.arrange();
    await this.wager(bet);
    await this.clock.wait(160);
  }

  /** Ręka przebiła 21. */
  async bust(i) {
    const hand = this.hands[i];
    hand.tone = 'bad';
    hand.pop = 1;
    for (const card of hand.cards) card.dim = true;
    audio.play('bust');
    if (this.hands.length > 1) {
      this.label(t('ui.busted'), hand.x + hand.shownWidth / 2, hand.y + 17, 'bad');
      this.game.shake(2, 0.2);
      await this.clock.wait(380);
      return;
    }
    this.show('bust', { look: LOOKS.bust, hold: 0.85 });
    this.gloomy(true);
    await this.clock.wait(420);
  }

  /* ---------- wynik ---------- */

  async settle() {
    const { seat } = this, { round } = seat, { hands, net } = round, many = hands.length > 1;
    this.focused = false;
    this.arrange();
    this.close(this.dealer);
    let step = 0;
    for (const [i, { pay, bet }] of hands.entries()) {
      const hand = this.hands[i], gain = pay - bet;
      Object.assign(hand, { note: signed(gain, brief), result: signed(gain, brief), ink: gain > 0 ? 'g4' : gain < 0 ? 'r5' : 'i3' });
      if (gain > 0) step = await this.tally(hand, { slow: round.natural, step });
      else {
        hand.tone = gain < 0 ? 'bad' : 'neutral';
        hand.pop = 1;
        for (const card of hand.cards) card.dim = gain < 0;
        if (many) { audio.play(gain < 0 ? 'stand' : 'push'); await this.clock.wait(190); }
      }
    }
    const house = total(round.dealer).sum;
    if (house > 21) Object.assign(this.dealer, { tone: 'bad', pop: 1 });
    if (net > 0) for (const card of this.dealer.cards) card.dim = true;
    this.voice = `${t('voice.house', { cards: spell(round.dealer), sum: house })} ${net ? t(net > 0 ? 'voice.win' : 'voice.lose', { net: Math.abs(net) }) : t('voice.push')} ${t('voice.balance', { balance: seat.balance })}`;

    if (net > 0) this.celebrate(round, house);
    else if (net < 0) this.fail(round);
    else this.tie(round);
    const line = this.comment();
    if (line) this.speak(line);
    // po pierwszym błędzie Bolec raz pokaże, gdzie leży ściąga
    if (this.school && seat.worst !== 'good' && !this.hinted && !seat.store.get('sheet')) this.lost = this.hinted = true;
    this.warm();
    this.keep = false;
    this.open('bet');
    this.asked = 0;
    await this.collect(round);
    this.reward();
  }

  /** Komentarz Bolca po ręce. W trybie na żywioł zwykle go nie ma. */
  comment() { return this.school ? verdict(this.seat) : cameo(this.seat); }

  /** Od takiej wygranej jest co świętować. */
  get feast() { return 400; }

  celebrate(round, house) {
    const { net, bet, hands, natural } = round, big = natural || net >= bet * 3 || net >= this.feast;
    this.show(natural ? 'natural' : hands.some((hand) => hand.doubled) ? 'double' : house > 21 ? 'houseBust' : 'win', { hold: natural ? 1.9 : 1 });
    audio.play(natural ? 'blackjack' : 'win', this.seat.session.streak);
    this.party(big);
  }

  fail(round) {
    if (round.hands.length === 1 && round.hands[0].result === 'bust') return; // napis i dźwięk już były
    const house = round.dealerNatural;
    this.show(house ? 'house' : 'lose', { look: LOOKS.lose, hold: 0.85, top: 2 });
    audio.play('lose');
    this.gloomy(house);
  }

  tie(round) {
    this.show(round.hands.length > 1 || round.cover ? 'even' : 'push', { look: LOOKS.push, hold: 0.8, top: 2 });
    audio.play('push');
    this.game.buzz(20);
  }

  /** Monety: wygrane lecą do licznika, przegrane zgarnia krupier. Na koniec wraca stawka na następną rękę. */
  async collect(round) {
    const { pay, net, natural } = round, [x, y] = this.at.stack;
    this.staked = 0;
    if (!pay) {
      const chips = this.heap.slice(0, 5);
      await this.clock.wait(260);
      this.pot = 0;
      await Promise.all(chips.map(async (chip, i) => { await this.clock.wait(i * 45); await this.toss(chip, [x + 11, y - i * 4], [this.at.cx, this.at.arcY + 4], 260); }));
    } else {
      await this.clock.wait(natural ? 620 : 260);
      await this.payout(pay, natural ? 16 : net > 0 ? 9 : 4);
    }
    await this.ante();
  }

  async payout(amount, coins, [sx, sy] = this.at.stack) {
    const from = this.shown, [bx, by] = this.at.hud;
    this.pot = 0;
    await Promise.all(Array.from({ length: coins }, async (_, i) => {
      await this.clock.wait(i * 55);
      const coin = { x: sx + 11, y: sy - 4, t: 0 }, bend = [sx + 60 + Math.random() * 50, (sy + by) / 2 - 10 + Math.random() * 30];
      this.flying.add(coin);
      await this.clock.run(430, (t) => {
        const u = 1 - t;
        coin.x = u * u * (sx + 11) + 2 * u * t * bend[0] + t * t * (bx + 9);
        coin.y = u * u * (sy - 4) + 2 * u * t * bend[1] + t * t * (by + 9);
        coin.t = t;
      });
      this.flying.delete(coin);
      this.shown = Math.round(from + (amount * (i + 1)) / coins);
      this.pop.speed = 60;
      audio.play('coin', i);
    }));
    this.shown = this.seat.balance;
  }

  /** Po rozliczeniu: zdrapka na nowy start albo za wytrwałość. */
  reward() {
    const { seat } = this;
    if (seat.broke) { this.clock.wait(500).then(() => this.rescue()); return; }
    if (seat.tickets > 0 && seat.played % TICKET_EVERY === 0) {
      audio.play('ticket');
      this.speak(seat.tickets > 1 ? { topic: 'ticket.stack', mood: 'happy', params: { n: seat.tickets } } : { topic: 'ticket.bonus', mood: 'happy', params: { n: TICKET_EVERY } });
    }
  }

  /** Pusty portfel: najpierw idą zdrapki z zapasu, a gdy ich nie ma, Bolec daje ratunkową. Każda następna tego samego dnia jest mniejsza. */
  rescue() {
    const { tickets, ledger: { fallen } } = this.seat;
    this.joker.enter();
    this.joker.quip({ topic: tickets ? 'ticket.reserve' : `ticket.${['rescue', 'again', 'scraps'][Math.min(2, fallen)]}`, mood: tickets || !fallen ? 'wink' : 'sad' });
    this.scratch(tickets ? 'bonus' : 'rescue');
  }

  scratch(kind) {
    if (this.paper) return;
    this.joker.enter();
    this.lay(new Scratch(this, kind, (sum, next) => {
      this.paper = null;
      this.seat.claim(kind, sum);
      if (next) { this.settleDown(); this.pop.speed = 90; audio.play('coin', 5); this.scratch(kind); return; }
      this.earned(sum, { topic: 'ticket.done', mood: 'happy', params: { total: sum } });
    }));
  }

  /** Karta stałego gościa, przy pierwszym siadaniu danego dnia. */
  visit() {
    const { ledger } = this.seat, { visit, visits } = ledger, away = visit ? (Date.now() - Date.parse(visit)) / 864e5 : 0, last = visits % PRIZES.length === PRIZES.length - 1;
    this.joker.enter();
    this.joker.quip({ topic: `visit.${!visits ? 'first' : last ? 'last' : away > 4 ? 'back' : 'next'}`, mood: last ? 'shock' : 'happy' });
    this.lay(new Visit(this, (field, sum) => {
      this.paper = null;
      this.earned(sum, { topic: last ? 'visit.full' : 'visit.done', mood: 'happy', params: { total: sum, next: PRIZES[(field + 1) % PRIZES.length] } });
    }));
  }

  lay(paper) { this.paper = paper; paper.resize(this.screen); }

  /** Monety z prezentu są już w portfelu, a teraz lecą do licznika. */
  earned(sum, line) {
    this.speak(line);
    this.payout(sum, 12).then(() => this.ante());
    this.open('bet');
  }

  /* ---------- odznaki ---------- */

  /** Czy przy tym stole kasyno płaci za odznaki. */
  get generous() { return true; }

  /**
   * Nowa odznaka zjeżdża z góry, gdy na stole nic się nie dzieje. Portfel wie o niej wcześniej, bo wyprzedza karty.
   * Premia jest w nim od razu, a monety lecą do licznika, gdy plakietka się schowa.
   */
  honour(dt) {
    const { generous, seat, joker, game: { seat: { ledger } } } = this;
    if (this.prize && (this.prize.age += dt) > AWARD) this.prize = null;
    // jedna pusta klatka to za mało: między dwoma krokami tej samej animacji zegar też przez chwilę nic nie ma
    this.still = this.phase !== 'bet' || this.clock.busy || this.paper ? 0 : this.still + 1;
    if (this.prize || this.still < 2) return;
    if (generous && this.shown < seat.balance) {
      this.payout(seat.balance - this.shown, 9, [this.at.cx - 11, this.at.hud[1] + 14]).then(() => this.ante());
    } else if (ledger.news.length) {
      this.prize = { id: ledger.news.shift(), age: 0, sum: generous && ledger.unpaid ? seat.premium(1) : 0 };
      audio.play('award');
      this.game.buzz([15, 40, 15]);
    } else if (generous && ledger.unpaid && !joker.talking && !(joker.speech && joker.quiet < 2)) {
      // odznaki sprzed wersji z premiami i te, których ten stół nie ogłaszał
      const total = seat.premium();
      this.speak({ topic: 'premium', mood: 'happy', params: { total } });
      this.payout(total, 12).then(() => this.ante());
    }
  }

  drawPrize(s) {
    if (!this.prize) return;
    const { id, age, sum } = this.prize, art = award(id, t('folder.earned'), find(`badges.${id}`)[0], sum), out = 1 - ease.out(Math.min(1, age / 0.3)) + ease.inOut(Math.max(0, (age - AWARD + 0.35) / 0.35));
    const x = Math.round(this.at.cx - art.w / 2), y = Math.round(this.at.hud[1] - 2 - out * (this.at.hud[1] + art.h));
    s.shadow(art, x + 2, y + 3).blit(art, x, y);
    // błysk przechodzi po medalu
    for (let i = 0; i < 25; i++) for (let j = 0; j < 4; j++) { const px = x + 4 + Math.round((age - 0.3) * 60) - i + j, py = y + 3 + i; if (px >= x + 5 && px < x + 28 && Math.hypot(px - x - 16, py - y - 15) < 11) s.set(px, py, LIGHTER[s.get(px, py)]); }
  }

  /* ---------- ściąga ---------- */

  /** Tabela strategii nad stołem, w każdej chwili. Dopóki leży, gra stoi. */
  study() {
    this.hurry = false;
    this.sheet = new Sheet(this);
    this.seat.store.set({ sheet: true });
  }

  /** Ściąga wraca pod stół, a palec, który ją zamknął, nie trafia przypadkiem w przycisk pod spodem. */
  studied() {
    this.guard = Math.max(this.guard, this.game.time + 0.35);
    if (['bet', 'play'].includes(this.phase) && (!this.joked || Math.random() < 0.25)) this.remark({ topic: 'sheet.back', mood: 'smug', first: !this.joked });
    this.joked = true;
  }

  /** Czy coś leży na wierzchu. Wstecz na telefonie najpierw to zamyka. */
  get covered() { return Boolean(this.sheet?.open); }

  /** Zamyka to, co leży na wierzchu. Zwraca, czy było co zamknąć. */
  fold() {
    if (!this.covered) return false;
    this.sheet.close();
    return true;
  }

  /* ---------- Bolec ---------- */

  speak(line) { this.joker.enter(); this.joker.quip(line); this.aside = false; }

  /** Uwaga o stawce, każda najwyżej raz na posiedzenie. */
  dare(topic, mood) {
    if (this.dared.has(topic)) return false;
    this.dared.add(topic);
    this.speak({ topic, mood });
    return true;
  }

  /** Wtrącenie: po chwili w dymku wraca rada, bo jest ważniejsza. */
  remark(line) { this.speak(line); this.aside = Boolean(this.tip) && this.phase === 'play'; }

  listen() {
    const { joker, school, phase } = this;
    if (!joker.here || joker.talking || this.paper) return;
    if (this.lost && phase === 'bet' && joker.quiet > 2.2) {
      this.lost = false;
      this.speak({ topic: 'sheet.hint', mood: 'wink' });
      return;
    }
    if (this.aside && joker.quiet > 2.4) {
      this.aside = false;
      if (this.tip && phase === 'play') { joker.say(this.tip.text, this.tip.mood); joker.typed = joker.length; }
    }
    if (!school) {
      if (!this.keep && phase !== 'insurance' && joker.quiet > (phase === 'bet' ? 4.5 : 1.3)) joker.leave();
    } else if (joker.quiet > 16 && this.asked < 3 && phase !== 'busy') {
      this.asked++;
      this.remark({ topic: 'idle', mood: 'idle' });
    }
  }

  /* ---------- klatka ---------- */

  resize(screen) { super.resize(screen); this.paper?.resize(screen); this.sheet?.resize(screen); }

  update(dt) {
    this.sheet?.update(dt);
    if (this.sheet?.open) {
      // ręka czeka w pół ruchu, a sala dalej żyje
      for (const it of [this.cat, this.candles, this.house]) it.update(dt);
      return;
    }
    if (this.sheet && !this.sheet.moving) this.sheet = null;
    super.update(dt);
    this.pop.update(dt);
    this.paper?.update(dt);
    this.honour(dt);
    this.listen();
  }

  draw(s, ui) {
    const over = this.paper || this.sheet?.open ? MUTE : ui;
    ui.announce(this.sheet?.open ? this.sheet.spoken : this.spoken);
    this.drawRoom(s);
    if (!this.dealer.cards.length && !this.gone.length) this.drawPrint(s);
    this.drawSlot(s, over);
    this.drawCards(s);
    this.drawTicket(s, over);
    this.drawSums(s);
    this.drawBeads(s);
    this.drawJoker(s);
    this.drawPanel(s, over);
    this.drawHud(s, over);
    this.drawAir(s);
    for (const { x, y, t: at } of this.flying) s.blit(COIN[Math.floor(at * 12) % 4], x - 4, y - 4);
    this.paper?.draw(s, ui);
    this.sheet?.draw(s, ui);
    this.drawPrize(s);
  }

  /** Dla czytnika ekranu: co na stole i co mówi Bolec. */
  get spoken() { return [this.voice, this.joker.text?.replaceAll('*', '')].filter(Boolean).join(' '); }

  /** Zasady nadrukowane na suknie, jak na prawdziwym stole. */
  drawPrint(s) {
    const { at } = this, y = Math.round((at.dealerY + at.playerY + CARD_H) / 2) - 12;
    const ink = dye()?.[C.e4] ?? 'e4';
    royal10.center(s, t('felt.title'), at.cx, y - 6, ink);
    small7.center(s, t('felt.pays'), at.cx, y + 10, ink);
    small7.center(s, t('felt.stands'), at.cx, y + 21, ink);
    this.drawPlace(s, y + 37, ink);
  }

  /** Imię gracza wyszyte na suknie przed jego krzesłem, między dwoma znakami kart. Długie na wąskim stole ustępuje miejsca zdrapce. */
  drawPlace(s, y, ink) {
    const { seat: { ledger: { name } }, at: { cx }, ticketBox: [x, , w] } = this, room = 2 * (cx - x - w - 1);
    if (!name) return;
    const text = name.toUpperCase(), font = royal10.measure(text) <= room ? royal10 : small7, half = font.measure(text) / 2;
    font.center(s, text, cx, y + (font === royal10 ? 0 : 2), ink);
    if (half * 2 + 26 <= room) s.blit(pip('spade', ink), Math.round(cx - half - 13), y + 2).blit(pip('heart', ink), Math.round(cx + half + 6), y + 2);
  }

  /** Ostatnie wyniki jako paciorki: widać passę, a nie trzeba nic czytać. */
  drawBeads(s) {
    const last = this.seat.session.hands.slice(-12), { at } = this;
    if (this.joker.here || !last.length || !at.portrait) return;
    const x0 = Math.round(at.cx - (last.length * 9 - 2) / 2), y = at.panelY - 14;
    last.forEach(({ net }, i) => {
      const [edge, fill] = net > 0 ? ['g2', 'g4'] : net < 0 ? ['r1', 'r3'] : ['n3', 'i1'];
      s.panel(x0 + i * 9, y, 7, 7, 'n0', 2).panel(x0 + i * 9 + 1, y + 1, 5, 5, edge, 1).rect(x0 + i * 9 + 2, y + 2, 3, 3, fill).set(x0 + i * 9 + 2, y + 2, net > 0 ? 'g5' : net < 0 ? 'r4' : 'i2');
    });
  }

  /** Dopóki nie ma zdrapki, w jej miejscu widać, za ile rozdań będzie. Stuknięcie tłumaczy, o co chodzi. */
  drawSlot(s, ui) {
    if (this.seat.tickets || this.phase !== 'bet') return;
    const [x, y] = this.at.ticket, left = TICKET_EVERY - (this.seat.played % TICKET_EVERY);
    const state = ui.button('ticket-wait', this.ticketBox, t('ticket.wait', { left }), () => this.explain(left), { keys: ['z'] });
    s.blit(ticketSlot(t('ticket.in', { left }), this.progress, this.at.portrait), x - 1, y - (state.hot ? 1 : 0) + (state.down ? 1 : 0), { map: dye() });
  }

  explain(left) {
    this.speak({ topic: 'ticket.wait', mood: 'wink', params: { n: TICKET_EVERY, left }, first: !this.explained });
    this.explained = true;
  }

  get ticketBox() { const [x, y] = this.at.ticket; return [x - 3, y - 4, TICKET_ICON.w + 6, TICKET_ICON.h + 8]; }

  drawTicket(s, ui) {
    if (!this.seat.tickets || this.phase !== 'bet') return;
    const { tickets } = this.seat, [x, y] = this.at.ticket, [left, top, w, h] = this.ticketBox, stack = ticketStack(tickets), up = TICKET_ICON.h - stack.h;
    const state = ui.button('ticket', [left, top, Math.max(w, Math.min(42, stack.w + 3)), h], `${t('ticket.title')}: ${tickets}`, () => { this.settleDown(); this.joker.hush(); this.scratch('bonus'); }, { keys: ['z'] });
    const time = this.game.time % 2.4, tilt = time < 0.5 ? Math.sin(time * 38) * 6 : 0, art = tilt ? stack.rotated(tilt) : stack;
    s.shadow(art, x + 1, y + up + 2).blit(art, x, y + up - (state.hot ? 2 : 0) + (state.down ? 1 : 0));
  }

  drawHud(s, ui) {
    this.drawWallet(s, this.shown, this.progress);
    corner(s, ui, this.game, this.at.icons, { exit: () => this.exit(), exitLabel: this.exitLabel, ...this.help });
  }

  /** Jaka część drogi do następnej zdrapki już za nami. */
  get progress() { return (this.seat.played % TICKET_EVERY) / TICKET_EVERY; }

  /** Ściąga jest tylko w Szkółce: na żywioł gra się bez podpowiedzi. */
  get help() { return this.school ? { sheet: () => this.study(), fresh: !this.seat.store.get('sheet') } : {}; }

  get exitLabel() { return t(this.seat.session.count && !this.seat.playing ? 'ui.sumLabel' : 'ui.menuLabel'); }

  exit() { this.game.go(this.seat.session.count && !this.seat.playing ? 'summary' : 'menu', { school: this.school }); }

  drawPanel(s, ui) { if (this.phase === 'bet') this.drawBets(s, ui); else if (this.phase === 'insurance') this.drawInsurance(s, ui); else this.drawMoves(s, ui); }

  /** Żetony na tacce, numerami. */
  get tray() { return [0, 1, 2, 3]; }

  /** Przycisk obok ROZDAJ, gdy jest potrzebny. */
  get second() {
    return this.seat.session.count > 0 && { id: 'sum', key: 'q', ramp: 'n', label: t('ui.sum'), spoken: t('ui.sumLabel'), act: () => { if (this.game.time > this.guard) this.game.go('summary', { school: this.school }); } };
  }

  drawBets(s, ui) {
    const { at, seat, second } = this, { portrait, rows: [r1, r2] } = at, y = at.panelY + 12;
    const inner = at.content - 12, span = portrait ? Math.min(44, Math.floor((inner - 26) / 4)) : 34, tray = span * 4 + 20;
    const sumW = second ? (portrait ? Math.round(inner * 0.4) : 88) : 0, dealW = portrait ? inner - (second ? sumW + 3 : 0) : 104;
    const all = portrait ? inner : tray + 8 + dealW + (second ? sumW + 8 : 0), left = Math.round(at.cx - all / 2);
    const x0 = portrait ? Math.round(at.cx - tray / 2) + 3 : left + (second ? sumW + 8 : 0);
    this.tray.forEach((i, place) => {
      const { value } = CHIPS[i], off = seat.bet >= seat.limit, box = [x0 + place * span, y + Math.round((r1 - 29) / 2), 26, 28];
      const state = ui.button(`chip-${value}`, box, t('ui.chip', { value }), () => this.chip(i, box), { off, keys: [String(place + 1)] });
      const up = state.down ? -1 : state.hot ? 2 : 0;
      s.shadow(tops[i], box[0] + 2, box[1] + 3).blit(tops[i], box[0] + 1, box[1] + 1 - up, { map: off ? DARKER : null });
    });
    const cx = x0 + 4 * span, cy = y + Math.round((r1 - 20) / 2), clear = ui.button('bet-clear', [cx - 3, cy - 3, 26, 26], t('ui.clear', { min: seat.min }), () => this.clearBet(), { keys: ['c', 'backspace'] });
    s.blit(iconButton('clear', clear), cx, cy);
    const line = portrait ? [y + r1 + 2, r2] : [y, r1];
    if (second) {
      const { id, key, ramp, label, spoken, act, off = false } = second, box = [left, line[0], sumW, line[1]], state = ui.button(id, box, spoken, act, { off, keys: [key] });
      s.blit(button({ w: box[2], h: box[3], ramp, label, small: true, off, ...state }), box[0], box[1]);
    }
    const box = [left + all - dealW, line[0], dealW, line[1]], state = ui.button('deal', box, t('ui.dealLabel', { bet: seat.bet }), () => this.deal(), { keys: [' ', 'enter'] });
    s.blit(button({ w: box[2], h: box[3], ramp: 'g', label: t('ui.deal'), best: !state.down && this.game.time % 2.6 < 0.16, ...state }), box[0], box[1]);
  }

  /** Miejsca na przyciski ruchów: w pionie dwa rzędy po dwa, w poziomie jeden rząd. */
  slots(count) {
    const { at } = this, { portrait, rows: [r1, r2] } = at, y = at.panelY + 12, cols = portrait ? 2 : count;
    const w = portrait ? Math.floor((at.content - 12 - 3) / 2) : Math.min(count === 2 ? 130 : 108, Math.floor((at.content - 21) / 4)), x0 = Math.round(at.cx - (w * cols + 3 * (cols - 1)) / 2);
    return Array.from({ length: count }, (_, i) => {
      const row = portrait ? i >> 1 : 0, col = portrait ? i & 1 : i;
      return [x0 + col * (w + 3), y + row * (r1 + 2), w, row ? r2 : r1];
    });
  }

  /** Które ruchy działają, jakie mają szanse i nad którym jest korona. */
  choices() {
    const { seat, school, phase } = this, play = phase === 'play', advice = school && play ? seat.advice : null;
    return { can: play ? seat.options() : {}, advice, wanted: advice?.best };
  }

  drawMoves(s, ui) {
    const { can, advice, wanted } = this.choices(), slots = this.slots(4);
    MOVES.forEach(([move, ramp, key], i) => {
      const box = slots[i], off = !can[move], [label, sub] = find(`moves.${move}`), low = this.at.portrait && i > 1;
      const percent = advice && !off ? Math.round(advice.moves[move].win * 100) : null, best = !off && wanted === move;
      const name = percent === null ? `${label}, ${sub}` : `${t('ui.odds', { label, sub, percent })}${best ? `, ${t('ui.best')}` : ''}`;
      const state = ui.button(move, box, name, () => this.act(move), { off, keys: [key] });
      s.blit(button({ w: box[2], h: box[3], ramp, label, sub: low ? '' : sub, small: low, percent, best, off, hint: this.game.hover ? key.toUpperCase() : '', ...state }), box[0], box[1]);
      if (best) this.crown(s, box);
    });
  }

  drawInsurance(s, ui) {
    const { seat, school, at } = this, { round } = seat, slots = this.slots(2), odds = school ? Math.round(insuranceOdds(round.hands[0].cards).win * 100) : null;
    [['insure', 'n', 'i', true], ['decline', 'r', 'n', false]].forEach(([id, ramp, key, yes], i) => {
      const box = slots[i], [label, sub] = [0, 1].map((n) => find(`moves.${id}`)[n].replace('{cost}', brief(round.bet / 2)));
      const percent = odds === null ? null : yes ? odds : 100 - odds;
      const state = ui.button(id, box, `${label}, ${sub}`, () => this.insure(yes), { keys: [key] });
      s.blit(button({ w: box[2], h: box[3], ramp, label, sub, percent, best: school && !yes, hint: this.game.hover ? key.toUpperCase() : '', ...state }), box[0], box[1]);
      if (school && !yes) this.crown(s, box);
    });
    if (at.portrait) small7.center(s, t('felt.cover'), at.cx, at.panelY + 12 + at.rows[0] + Math.round((at.rows[1] - 7) / 2) + 1, 'i2');
  }

  /** Korona nad ruchem zgodnym ze strategią. */
  crown(s, [x, y, w]) { s.blit(CROWN, x + Math.round(w / 2) - 6, y - 6 - Math.round(Math.abs(Math.sin(this.game.time * 4)) * 2)); }

  /* ---------- dotyk ---------- */

  tap(x, y) {
    if (this.sheet?.open) { this.sheet.press(x, y); return; }
    if (this.paper) { this.paper.press(x, y); return; }
    const what = this.touch(x, y);
    if (what === 'cat') this.seat.ledger.pet();
    const chatty = this.school && this.joker.here && this.phase !== 'busy';
    if (what === 'dealer') {
      this.whisper = t('dealer.silence');
      this.clock.wait(900).then(() => { if (this.phase !== 'insurance') this.whisper = ''; });
      if (this.phase === 'insurance') this.whisper = t('dealer.insurance');
    }
    if (what === 'joker') this.remark(this.joker.prodded('poke'));
    else if (chatty && ['cat', 'dealer', 'candle'].includes(what) && Math.random() < 0.6) this.remark({ topic: what, mood: 'wink' });
  }

  drag(x, y) { if (this.sheet?.open) this.sheet.point(x, y); else this.paper?.drag(x, y); }

  /** Mysz bez wciśniętego przycisku. */
  hover(x, y) { if (this.sheet?.open) this.sheet.point(x, y); }

  drop() { this.paper?.lift(); }
}

/** Jak pokazać kolejne zdarzenia z game/round.js. */
const STEPS = {
  async card(table, { to, card, hidden, slow }) {
    await table.give(to === 'dealer' ? table.dealer : table.hands[to], card, { hidden, slow });
    // krupier dobiera wolniej, bo wtedy jest na co patrzeć
    if (to === 'dealer' && table.seat.round.open && table.dealer.cards.length > 2) await table.clock.wait(330);
  },
  peek: (table, { blackjack }) => table.clock.wait(230).then(() => table.peek(blackjack)),
  async turn(table, { hand }) {
    if (table.hands.length < 2) return;
    if (table.active !== hand) await table.clock.wait(420);
    for (const done of table.hands.slice(0, hand)) table.close(done);
    table.active = hand;
    table.focused = true;
    table.arrange();
    await table.clock.wait(160);
  },
  split: (table, { hand }) => table.split(hand),
  double: (table, { hand }) => table.wager(table.seat.round.hands[hand].bet / 2),
  bust: (table, { hand }) => table.clock.wait(260).then(() => table.bust(hand)),
  async reveal(table) {
    for (const hand of table.hands) table.close(hand);
    table.focused = false;
    table.arrange();
    table.house.look(0, 1);
    await table.clock.wait(table.seat.round.dealer.length > 2 ? 260 : 200);
    await table.reveal(table.dealer, table.dealer.cards[1], 230);
    await table.clock.wait(260);
  },
  settle: (table) => table.settle(),
};

const CROWN = Surface.from(`
k...kk...k..
Wk.kWWk.kWk.
WWkWWWWkWWk.
WWWWYYWWWYk.
YYYYYYYYYYk.
kkkkkkkkkkk.`.replaceAll('\n', '\n.'), { k: 'n0', W: 'g4', Y: 'g3' }).outlined('n0');
