/* Miejsce przy stole do blackjacka: rozdanie, rady, ocena ruchów. Przerwana ręka czeka w zapisie dokładnie taka, jaka była. */
import { freshDeck, secure, spell } from '../deck.js';
import { BetSeat } from '../seat.js';
import { insuranceOdds } from './odds.js';
import { RULES, Round } from './round.js';
import { BLUNDER, CLOSE, advise, chart, judge, locate } from './strategy.js';

/** Średni wynik bezbłędnej gry według naszych zasad, w stawkach na rozdanie. Na minusie, bo przewagę ma stół. */
export const EDGE = -0.004;

/** Jak skończy się rozdanie z tą talią, gdy gra się prosto z tabeli. */
function rehearse(deck) {
  const round = new Round({ bet: 2, deck: [...deck] });
  round.start();
  if (round.phase === 'insurance') round.insure(false);
  while (round.phase === 'play') round.act(chart(round.hand.cards, round.up, round.options(Infinity)));
  return round.net;
}

/** Pierwsza karta gracza to figura, wzięta z tej samej talii. */
function crown(deck) {
  const faces = deck.flatMap(({ rank }, i) => ('JQK'.includes(rank) ? [i] : [])), at = faces[secure(faces.length)], top = deck.length - 1;
  [deck[at], deck[top]] = [deck[top], deck[at]];
}

export class BlackjackSeat extends BetSeat {
  get game() { return 'blackjack'; }

  restore(saved) {
    super.restore(saved);
    this.notes = [saved.notes].flat().filter((note) => note?.grade);
    this.round = Round.from(saved.round);
    this.view = null;
  }

  get state() { const { bet, notes, round } = this; return { bet, notes, round: this.playing ? round : null }; }

  fits({ hands, dealer }) { return Array.isArray(hands) && hands.length > 0 && hands.every((hand) => typeof hand?.cards === 'string') && typeof dealer === 'string'; }

  get playing() { return Boolean(this.round) && this.round.phase !== 'done'; }

  deal(deck) {
    if (this.playing || this.broke) throw new Error('Nie można teraz rozdać');
    this.fit();
    this.pour();
    deck ??= this.fate(() => freshDeck(), rehearse);
    if (this.brew === 'royal') crown(deck);
    this.balance -= this.bet;
    this.round = new Round({ bet: this.bet, deck });
    this.notes = [];
    const events = this.round.start();
    // bez monet na ubezpieczenie kasyno nawet nie pyta
    if (this.round.phase === 'insurance' && this.balance < this.bet / 2) events.push(...this.round.insure(false));
    return this.after(events);
  }

  /** Zakryta karta krupiera, gdy sowia nalewka pozwala ją podejrzeć. */
  get hole() { const { round, brew, playing } = this; return brew === 'owl' && playing && !round.open ? round.dealer[1] : null; }

  insure(yes) {
    const { round, hole } = this, { win, ev } = insuranceOdds(round.hands[0].cards, hole), loss = yes ? Math.max(0, -ev) : 0;
    this.notes.push({
      hand: 0, cards: spell(round.hands[0].cards), move: yes ? 'insure' : 'decline', best: 'decline',
      loss: loss < CLOSE ? 0 : loss, grade: yes ? (!loss ? 'good' : loss < BLUNDER ? 'slip' : 'blunder') : 'good', win: yes ? win : 1 - win,
    });
    if (yes) this.balance -= round.bet / 2;
    return this.after(round.insure(yes));
  }

  options() { return this.round ? this.round.options(this.balance) : {}; }

  /** Szanse i rada dla bieżącej decyzji. Liczone raz na decyzję. */
  get advice() {
    const { round, hole } = this;
    if (!round || round.phase !== 'play') return null;
    this.view ||= advise({
      cards: round.hand.cards, dealer: round.up, hole, can: this.options(),
      others: round.hands.flatMap((hand, i) => (i === round.active ? [] : hand.cards)),
      splits: RULES.hands - round.hands.length,
    });
    return this.view;
  }

  act(move) {
    if (!this.options()[move]) throw new Error(`Ruch niedozwolony: ${move}`);
    const { round, advice, hole } = this, { cards, bet } = round.hand, { loss, grade } = judge(advice, move), { row, column } = locate(cards, round.up, this.options());
    this.notes.push({
      hand: round.active, cards: spell(cards), move, best: advice.best, loss, grade, win: advice.moves[move].win, top: advice.moves[advice.best].win,
      house: advice.dealerBust, field: hole ? -1 : row * 10 + column, // ruch z podejrzaną kartą to nie jest ćwiczenie tabeli
    });
    if (move === 'double' || move === 'split') this.balance -= bet;
    return this.after(round.act(move));
  }

  after(events) {
    this.view = null;
    const { round, notes } = this;
    if (round.phase !== 'done') { this.save(); return events; }
    this.finish(round.pay, {
      bet: round.bet, net: round.net, due: round.bet * EDGE, stake: round.stake, insurance: round.insurance, dealer: spell(round.dealer), notes,
      hands: round.hands.map(({ cards, bet, result, doubled }) => ({ cards: spell(cards), bet, result, doubled })),
    });
    return events;
  }

  /** Najgorszy ruch zakończonego rozdania: good, slip albo blunder. */
  get worst() { return ['blunder', 'slip'].find((grade) => this.notes.some((note) => note.grade === grade)) || 'good'; }
}
