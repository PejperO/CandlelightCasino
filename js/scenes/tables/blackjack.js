/*
 * Stół do blackjacka: prowadzi rozdanie od stawki do wypłaty. Zasady i portfel ma game/blackjack.
 * Fazy poza wspólnymi: insurance (krupier pyta) i play (ruch gracza).
 */
import { CARD_H } from '../../art/cards.js';
import { royal10, small7 } from '../../art/font.js';
import { audio } from '../../core/audio.js';
import { LABEL, cameo, hint, insuranceQuip, reaction, verdict } from '../../game/blackjack/coach.js';
import { insuranceOdds } from '../../game/blackjack/odds.js';
import { spell, total, worth } from '../../game/deck.js';
import { brief, signed } from '../../game/talk.js';
import { find, t } from '../../i18n/index.js';
import { LOOKS, pile } from '../felt.js';
import { StrategySheet } from '../sheets/blackjack.js';
import { StakeTable } from './stake.js';

const MOVES = [['hit', 'e', 'h'], ['stand', 'r', 's'], ['double', 'g', 'd'], ['split', 'b', 'p']];

export class Blackjack extends StakeTable {
  get name() { return 'blackjack'; }

  /** Cylinder i szufler blisko krupiera są tylko tutaj, więc i dwie scenki więcej. */
  get acts() { return ['coin', 'moth', 'hat', 'mouse']; }

  /** Czy krupier pyta o ubezpieczenie. */
  get asks() { return this.phase === 'insurance'; }

  get question() { return this.asks ? t('dealer.insurance') : ''; }

  /** Ręka przerwana zamknięciem strony wraca na stół dokładnie taka, jaka była. */
  resume() {
    const { round } = this.seat;
    this.hands = round.hands.map(({ cards }) => { const hand = pile(); this.put(hand, cards); return hand; });
    this.put(this.dealer, round.dealer, 1);
    this.dealer.cards[1].peep = Boolean(this.seat.hole);
    this.active = round.active;
    for (const hand of this.hands.slice(0, this.active)) this.close(hand);
    this.focused = round.hands.length > 1;
    this.pot = round.stake;
    this.open('busy');
  }

  /* ---------- przebieg ręki ---------- */

  get steps() { return STEPS; }

  proceed() {
    if (this.seat.round.phase === 'insurance') this.ask();
    else this.turn();
  }

  turn() {
    const { round } = this.seat, { cards } = round.hand;
    this.open('play');
    this.voice = [round.hands.length > 1 ? t('voice.split', { n: round.active + 1, of: round.hands.length }) : '',
      t('voice.hand', { cards: spell(cards), sum: total(cards).sum, up: round.up.rank }), this.seat.hole ? t('voice.hole', { cards: spell([this.seat.hole]) }) : ''].join(' ').trim();
    if (this.hints) this.advise();
  }

  /** Procenty przy kartach i rada w dymku. */
  advise() {
    if (this.phase === 'insurance') { this.tease(); return; }
    const { advice, round } = this.seat, percent = (p) => `${t('ui.bust')} ${Math.round(p * 100)}%`;
    if (advice.bust > 0) Object.assign(this.hands[this.active], { note: percent(advice.bust), ink: advice.bust > 0.5 ? 'r5' : 'i2' });
    Object.assign(this.dealer, { note: percent(advice.dealerBust), ink: advice.dealerBust > 0.35 ? 'e5' : 'i2' });
    this.suggest(this.seat.hole ? { topic: 'owl.move', mood: 'smug', params: { hole: spell([this.seat.hole]), best: LABEL[advice.best] } } : hint(round, advice));
  }

  async act(move) {
    const { seat, hints } = this;
    if (this.phase !== 'play' || this.game.time < this.guard || !seat.options()[move]) return;
    const events = seat.act(move), { grade } = seat.notes.at(-1);
    this.open('busy');
    this.quiet();
    if (hints) this.react(reaction(grade));
    if (move === 'stand') audio.play('stand');
    await this.run(events);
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
    const { guest: { store }, seat: { round, hole } } = this, first = !store.get('asked');
    if (hole) { this.speak({ topic: worth(hole) === 10 ? 'owl.yes' : 'owl.no', mood: 'wink' }); return; }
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
    this.conclude();
    await this.collect(round, round.natural);
    this.reward();
  }

  verdict() { return verdict(this.seat); }

  cameo() { return cameo(this.seat); }

  celebrate(round, house) {
    const { net, bet, hands, natural } = round, big = natural || net >= bet * 3 || net >= this.feast;
    this.show(natural ? 'natural' : hands.some((hand) => hand.doubled) ? 'double' : house > 21 ? 'houseBust' : 'win', { hold: natural ? 1.9 : 1 });
    audio.play(natural ? 'blackjack' : 'win', this.seat.session.streak);
    this.party(big);
  }

  fail(round) {
    if (round.hands.length === 1 && round.hands[0].result === 'bust') return; // napis i dźwięk już były
    const house = round.dealerNatural;
    this.show(house ? 'house' : 'lose', { look: LOOKS.lose, hold: 0.85 });
    audio.play('lose');
    this.gloomy(house);
  }

  tie(round) {
    this.show(round.hands.length > 1 || round.cover ? 'even' : 'push', { look: LOOKS.push, hold: 0.8 });
    audio.play('push');
    this.game.buzz(20);
  }

  /* ---------- klatka ---------- */

  reading() { return new StrategySheet(this); }

  drawPrint(s) {
    if (this.dealer.cards.length || this.gone.length) return;
    const { at, ink } = this, y = Math.round((at.dealerY + at.playerY + CARD_H) / 2) - 12;
    royal10.center(s, t('felt.title'), at.cx, y - 6, ink);
    small7.center(s, t('felt.pays'), at.cx, y + 10, ink);
    small7.center(s, t('felt.stands'), at.cx, y + 21, ink);
    this.drawPlace(s, y + 37, ink);
  }

  drawPanel(s, ui) { if (this.phase === 'bet') this.drawBets(s, ui); else if (this.phase === 'insurance') this.drawInsurance(s, ui); else this.drawMoves(s, ui); }

  /** Które ruchy działają, jakie mają szanse i nad którym jest korona. */
  choices() {
    const { seat, hints, phase } = this, play = phase === 'play', advice = hints && play ? seat.advice : null;
    return { can: play ? seat.options() : {}, advice, wanted: advice?.best };
  }

  drawMoves(s, ui) {
    const { can, advice, wanted } = this.choices(), slots = this.slots(4);
    MOVES.forEach(([move, ramp, key], i) => {
      const off = !can[move], [label, sub] = find(`moves.${move}`), percent = advice && !off ? Math.round(advice.moves[move].win * 100) : null;
      this.drawMove(s, ui, slots[i], { id: move, ramp, key, label, sub, percent, best: !off && wanted === move, off, act: () => this.act(move) });
    });
  }

  drawInsurance(s, ui) {
    const { seat, hints } = this, { round } = seat, slots = this.slots(2), odds = hints ? Math.round(insuranceOdds(round.hands[0].cards).win * 100) : null;
    [['insure', 'n', 'i', true], ['decline', 'r', 'n', false]].forEach(([id, ramp, key, yes], i) => {
      const [label, sub] = [0, 1].map((n) => find(`moves.${id}`)[n].replace('{cost}', brief(round.bet / 2)));
      this.drawMove(s, ui, slots[i], { id, ramp, key, label, sub, percent: odds === null ? null : yes ? odds : 100 - odds, best: hints && !yes, act: () => this.insure(yes) });
    });
  }
}

/** Jak pokazać kolejne zdarzenia z game/blackjack/round.js. */
const STEPS = {
  async card(table, { to, card, hidden, slow }) {
    await table.give(to === 'dealer' ? table.dealer : table.hands[to], card, { hidden, slow });
    if (hidden && table.seat.hole) Object.assign(table.dealer.cards[1], { peep: true });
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
