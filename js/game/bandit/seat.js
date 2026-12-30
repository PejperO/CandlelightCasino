/* Miejsce przed jednorękim bandytą: jedna stawka na wszystkie linie. Wynik jest w portfelu, zanim bębny staną. */
import { BetSeat } from '../seat.js';
import { Pool } from './pool.js';
import { SIZE, odds, probe, pull, settle, teased } from './reels.js';

const isStop = (stops) => Array.isArray(stops) && stops.length === 3 && stops.every((n) => Number.isInteger(n) && n >= 0 && n < SIZE);

export class BanditSeat extends BetSeat {
  get game() { return 'bandit'; }

  /** Bębny stoją tak, jak je ktoś zostawił. */
  restore(saved) { super.restore(saved); this.stops = isStop(saved.stops) ? saved.stops : [15, 1, 10]; this.last = null; this.pool = new Pool(this.store, this.key); }

  get state() { const { bet, stops } = this; return { bet, stops }; }

  fits({ stops }) { return isStop(stops); }

  save() { this.pool.save(); super.save(); }

  /** Liczy kawałek szans, zanim ktoś pociągnie za ramię. */
  think() { return probe(); }

  /** Ile wraca z każdej stawki, razem z tym, co jest teraz w puli. */
  get back() { return odds().rtp + this.pool.bonus; }

  /** Pociągnięcie za ramię. stops: ustawiony wynik do testów, a z jackpot: true pada też cała pula. Wspólna pula losuje się osobno. */
  play(stops) {
    this.pour();
    stops ??= this.fate(() => pull(), (it) => settle(it).times);
    const { bet, guest } = this, { wins, times } = settle(stops), pay = bet * times, tease = teased(stops), near = Boolean(tease) && !wins.some(({ line, symbol, count }) => count === 3 && line >= 0 && symbol !== 'shoe');
    const { pool } = this, due = bet * (this.back - 1), jackpot = stops.jackpot ?? pool.draws(bet);
    guest.balance -= bet;
    pool.feed(bet);
    this.stops = [...stops];
    const prize = jackpot ? pool.take() : 0, all = pay + prize;
    this.last = { stops: this.stops, bet, wins, times, pay, prize, net: all - bet, near: near && !prize };
    this.finish(all, { bet, net: all - bet, due, prize, notes: [], stops: this.stops, times, lines: wins.length, top: Math.max(0, ...wins.map((win) => win.times)) });
    return this.last;
  }
}
