/* Miejsce przy hold'emie: ante, jedna decyzja po flopie, ocena i historia. */
import { spell } from '../deck.js';
import { BetSeat } from '../seat.js';
import { BLUNDER, CALL, CLOSE, EDGE, survey } from './odds.js';
import { Round, deck } from './round.js';

export class HoldemSeat extends BetSeat {
  get game() { return 'holdem'; }

  get need() { return 1 + CALL; }

  restore(saved) {
    super.restore(saved);
    this.notes = [saved.notes].flat().filter((note) => note?.grade);
    this.round = Round.from(saved.round);
    this.view = null;
  }

  get state() { const { bet, notes, round } = this; return { bet, notes, round: this.playing ? round : null }; }

  fits({ mine, board, house, result }) { return [mine, board, house, result].every((text) => typeof text === 'string'); }

  get playing() { return Boolean(this.round) && this.round.phase !== 'done'; }

  deal(cards) {
    if (this.playing || this.broke) throw new Error('Nie można teraz rozdać');
    this.fit();
    this.pour();
    cards ??= this.fate(() => deck(), (it) => { const round = new Round({ ante: 1, deck: [...it] }); round.start(); round.go(); return round.net; });
    this.balance -= this.bet;
    this.round = new Round({ ante: this.bet, deck: cards });
    this.notes = [];
    this.view = null;
    const events = this.round.start();
    this.save();
    return events;
  }

  /** Liczy kawałek szans. Zwraca, czy zostało jeszcze coś do policzenia. */
  think() {
    const { round } = this;
    if (this.view || round?.phase !== 'play') return false;
    if (this.work?.round !== round) this.work = { round, steps: survey(round.mine, round.board) };
    const { done, value: odds } = this.work.steps.next();
    if (!done) return true;
    this.work = null;
    this.view = { ...odds, best: odds.ev > odds.fold ? 'call' : 'fold', close: Math.abs(odds.ev - odds.fold) < CLOSE };
    return false;
  }

  /** Szanse po flopie i lepszy z dwóch ruchów. Czego stół nie zdążył policzyć, to dolicza się tutaj. */
  get advice() { while (this.think()); return this.round?.phase === 'play' ? this.view : null; }

  act(move) {
    const { round, advice } = this;
    if (!advice) throw new Error('Nie ma czego sprawdzać');
    const gap = Math.abs(advice.ev - advice.fold), wrong = move !== advice.best && !advice.close, loss = wrong ? gap : 0;
    this.notes.push({ move, best: advice.best, loss, grade: !wrong ? 'good' : loss < BLUNDER ? 'slip' : 'blunder', win: move === 'call' ? advice.win : 0 });
    if (move === 'call') this.balance -= round.ante * CALL;
    const events = move === 'call' ? round.go() : round.fold();
    this.view = null;
    const { ante, result } = round;
    this.finish(round.pay, {
      bet: ante, net: round.net, due: -ante * EDGE, stake: round.stake, notes: this.notes, result, qualifies: round.qualifies,
      mine: spell(round.mine), house: spell(round.house), board: spell(round.board), kind: result === 'fold' ? null : round.best.kind,
    });
    return events;
  }

  get worst() { return this.notes[0]?.grade || 'good'; }
}
