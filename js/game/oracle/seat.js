/* Miejsce przed wyrocznią: stawka, karty do zatrzymania, ocena wyboru i historia. */
import { cards, spell } from '../deck.js';
import { BetSeat } from '../seat.js';
import { EDGE, Round, deck, ponder, wisest } from './draw.js';

/** Tak mała różnica między dwoma wyborami to żaden błąd. */
const CLOSE = 0.005;
/** Od takiej straty, liczonej w stawkach, błąd jest gruby. */
const BLUNDER = 0.25;

export class OracleSeat extends BetSeat {
  get game() { return 'oracle'; }

  restore(saved) {
    super.restore(saved);
    this.notes = [];
    this.round = Round.from(saved.round);
    this.view = null;
  }

  get state() { const { bet, round } = this; return { bet, round: this.playing ? round : null }; }

  fits({ dealt, final, kept }) { return [dealt, final].every((text) => typeof text === 'string' && cards(text).length === 5) && Number.isInteger(kept); }

  get playing() { return Boolean(this.round) && this.round.phase !== 'done'; }

  deal(pile) {
    if (this.playing || this.broke) throw new Error('Nie można teraz rozdać');
    this.fit();
    this.pour();
    this.balance -= this.bet;
    this.round = new Round({ bet: this.bet, deck: pile ?? deck() });
    this.notes = [];
    this.view = null;
    const events = this.round.start();
    this.save();
    return events;
  }

  keep(i) { this.round.keep(i); this.save(); }

  /** Zatrzymuje dokładnie te karty. */
  hold(mask) { if (this.playing) this.round.kept = mask; this.save(); }

  /** Liczy kawałek rady. Zwraca, czy zostało jeszcze coś do policzenia. */
  think() {
    const { round } = this;
    if (this.view || round?.phase !== 'choose') return false;
    if (this.work?.round !== round) this.work = { round, steps: ponder(round.dealt) };
    const { done, value: list } = this.work.steps.next();
    if (!done) return true;
    const best = wisest(list);
    this.view = { list, best, ...list[best] };
    this.work = null;
    return false;
  }

  /** Rada: wszystkie wybory i najlepszy z nich. Czego nie zdążył policzyć stół, to dolicza się tutaj. */
  get advice() { while (this.think()); return this.round?.phase === 'choose' ? this.view : null; }

  draw() {
    const { round, advice } = this;
    if (!advice) throw new Error('Nie ma czego wymieniać');
    const { list, best } = advice, gap = list[best].ev - list[round.kept].ev, wrong = gap > CLOSE, loss = wrong ? gap : 0;
    this.notes = [{ move: round.kept, best, loss, grade: !wrong ? 'good' : loss < BLUNDER ? 'slip' : 'blunder' }];
    const events = round.draw(), { bet, net, result, kept, dealt, five } = round;
    this.finish(round.pay, { bet, net, due: -bet * EDGE, stake: bet, notes: this.notes, result, kept, dealt: spell(dealt), final: spell(five), kind: round.best.kind });
    this.view = null;
    return events;
  }

  get worst() { return this.notes[0]?.grade || 'good'; }
}
