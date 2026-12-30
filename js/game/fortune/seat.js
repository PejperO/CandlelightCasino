/*
 * Miejsce przy kole fortuny: żetony na polach, rzut i przygody. Liczby rozliczają się od razu, a przygoda czeka na decyzję gracza
 * i trafia do zapisu, więc przerwaną da się dokończyć.
 */
import { SpotSeat } from '../seat.js';
import { FIELDS, NUMBERS, PAYS, WHEEL, back, begin, decide, sound, spin } from './wheel.js';

/** Tyle ostatnich pól wisi na tablicy. */
const BOARD = 14;
/** Najwyższe stawki w sali: im więcej pole płaci, tym mniej wolno na nim położyć. */
const CAPS = { n1: 500, n2: 500, n5: 500, n8: 200, n10: 200, joust: 100, vault: 100, dragon: 100 };
const isStop = (n) => Number.isInteger(n) && n >= 0 && n < WHEEL.length;

export class FortuneSeat extends SpotSeat {
  get game() { return 'fortune'; }

  restore(saved) {
    super.restore(saved);
    const { round } = saved, whole = round && isStop(round.stop) && FIELDS.includes(round.call?.field) && round.call.times > 1 && sound(round.trial) && this.sane(round.bets)[WHEEL[round.stop]] > 0 && WHEEL[round.stop] === round.trial.kind;
    this.board = [saved.board].flat().filter((id) => FIELDS.includes(id)).slice(-BOARD);
    this.round = whole ? structuredClone(round) : null;
    this.last = null;
  }

  get state() { return { ...super.state, board: this.board, round: this.round }; }

  isSpot(spot) { return FIELDS.includes(spot); }

  cap(spot) { return this.deep ? this.max : CAPS[spot]; }

  /** Przygoda czeka na decyzję. */
  get playing() { return Boolean(this.round); }

  get trial() { return this.round?.trial ?? null; }

  fits({ stop, bets, call }) { return isStop(stop) && Boolean(bets) && FIELDS.includes(call?.field) && Object.keys(bets).every((spot) => this.isSpot(spot)); }

  /** Koniec obstawiania. Zwraca wynik, a gdy wypadła obstawiona przygoda, tylko to, co już wiadomo. */
  play(rolled) {
    const total = this.total, bets = this.stake();
    this.pour();
    const { stop, call } = rolled ?? this.fate(() => spin(), ({ stop: at, call: { field, times } }) => { const id = WHEEL[at]; return (bets[id] || 0) * (1 + PAYS[id] * (field === id ? times : 1)); });
    const field = WHEEL[stop];
    this.round = { stop, call, bets, total };
    this.last = { ...this.round, field, boost: call.field === field ? call.times : 1, trial: null };
    if (!NUMBERS.includes(field) && bets[field]) {
      this.last.trial = this.round.trial = begin(field);
      this.save();
      return this.last;
    }
    return this.close(PAYS[field]);
  }

  /** Ruch w przygodzie. Zwraca wynik całego rzutu albo null, gdy przygoda trwa. */
  choose(choice, random) {
    const prize = decide(this.trial, choice, random);
    if (prize === null) { this.save(); return null; }
    return this.close(prize);
  }

  /** Rozlicza rzut. prize: ile do jednego płaci pole, na którym stanęło koło. */
  close(prize) {
    const { round: { stop, call, bets, total, trial } } = this, field = WHEEL[stop], boost = call.field === field ? call.times : 1, bet = bets[field] || 0;
    const pay = bet ? bet * (1 + prize * boost) : 0, due = -Object.entries(bets).reduce((sum, [spot, chips]) => sum + chips * (1 - back(spot)), 0);
    this.last = { stop, call, bets, total, field, boost, trial, prize: bet ? prize : 0, won: bet ? [field] : [], pay, net: pay - total };
    this.board = [...this.board, field].slice(-BOARD);
    this.round = null;
    const top = trial?.kind === 'dragon' && !trial.woke && trial.step === 5;
    this.finish(pay, { bet: total, net: pay - total, due, notes: [], stop, call, bets, prize: this.last.prize, boosted: boost > 1 && bet > 0, trial: trial?.kind ?? null, top });
    return this.last;
  }
}
