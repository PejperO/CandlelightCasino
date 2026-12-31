/* Miejsce przy znaku: stawka, odpowiedzi i zapis przerwanego rozdania. */
import { spell } from '../deck.js';
import { BetSeat } from '../seat.js';
import { Round, deck } from './flames.js';

export class FlamesSeat extends BetSeat {
  get game() { return 'flames'; }

  restore(saved) { super.restore(saved); this.round = Round.from(saved.round); }

  get state() { const { bet, round } = this; return { bet, round: this.playing ? round : null }; }

  get playing() { return this.round?.phase === 'choose'; }

  deal(pile) {
    if (this.playing || this.broke) throw new Error('Nie można teraz rozdać');
    this.fit();
    this.balance -= this.bet;
    this.round = new Round({ bet: this.bet, deck: pile ?? deck() });
    const events = this.round.start();
    this.save();
    return events;
  }

  guess(way) { return this.after(this.round.guess(way)); }

  take() { return this.after(this.round.take()); }

  after(events) {
    const { round: { bet, pay, net, due, lit, result, seen } } = this;
    if (this.playing) this.save(); else this.finish(pay, { bet, net, due, stake: bet, notes: [], result, lit, cards: spell(seen) });
    return events;
  }
}
