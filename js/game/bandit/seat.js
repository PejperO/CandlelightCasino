/* Miejsce przed jednorękim bandytą: jedna stawka na wszystkie linie. Wynik jest w portfelu, zanim bębny staną. */
import { BetSeat } from '../seat.js';
import { SIZE, odds, pull, settle, teased } from './reels.js';

const isStop = (stops) => Array.isArray(stops) && stops.length === 3 && stops.every((n) => Number.isInteger(n) && n >= 0 && n < SIZE);

export class BanditSeat extends BetSeat {
  get game() { return 'bandit'; }

  /** Bębny stoją tak, jak je ktoś zostawił. */
  restore(saved) { super.restore(saved); this.stops = isStop(saved.stops) ? saved.stops : [15, 1, 10]; this.last = null; }

  get state() { const { bet, stops } = this; return { bet, stops }; }

  fits({ stops }) { return isStop(stops); }

  /** Pociągnięcie za ramię. stops: ustawiony wynik do testów. */
  play(stops = pull()) {
    const { bet, guest } = this, { wins, times } = settle(stops), pay = bet * times, tease = teased(stops), near = Boolean(tease) && !wins.some(({ line, symbol, count }) => count === 3 && line >= 0 && symbol !== 'shoe');
    guest.balance -= bet;
    this.stops = stops;
    this.last = { stops, bet, wins, times, pay, net: pay - bet, near };
    this.finish(pay, { bet, net: pay - bet, due: -bet * (1 - odds().rtp), notes: [], stops, times, lines: wins.length, top: Math.max(0, ...wins.map((win) => win.times)) });
    return this.last;
  }
}
