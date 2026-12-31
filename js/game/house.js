/* Całe kasyno z jednego zapisu: gość z portfelem i miejsca przy stołach. Miejsce powstaje dopiero, gdy ktoś podejdzie do stołu. */
import { BaccaratSeat } from './baccarat/seat.js';
import { BanditSeat } from './bandit/seat.js';
import { BlackjackSeat } from './blackjack/seat.js';
import { CrapsSeat } from './craps/seat.js';
import { FlamesSeat } from './flames/seat.js';
import { FortuneSeat } from './fortune/seat.js';
import { Guest } from './guest.js';
import { HoldemSeat } from './holdem/seat.js';
import { GAMES } from './ledger.js';
import { OracleSeat } from './oracle/seat.js';
import { RouletteSeat } from './roulette/seat.js';

const SEATS = { blackjack: BlackjackSeat, roulette: RouletteSeat, baccarat: BaccaratSeat, holdem: HoldemSeat, bandit: BanditSeat, fortune: FortuneSeat, craps: CrapsSeat, oracle: OracleSeat, flames: FlamesSeat };

/** Komplet stołów, o których w sali się nie mówi. */
export const DEEP = [...GAMES, 'flames'];
/** Stoły na wieży. */
export const LOFTY = ['blackjack', 'roulette', 'baccarat', 'holdem', 'oracle'];

export class House {
  constructor(store) {
    this.guest = new Guest(store);
    this.seats = {};
    this.recent = null; // ostatnie zamknięte posiedzenie: { game, count, net }
  }

  /** Po podmianie całego zapisu: stoły biorą wszystko od nowa. */
  renew() { this.seats = {}; this.recent = null; this.guest.load(); }

  /** floor: '' to sala, 'tower' wieża, 'deep' ten drugi komplet stołów. */
  seat(game, floor = '') { return this.seats[(floor && `${floor}-`) + game] ||= new SEATS[game](this.guest, { floor }); }

  /** Gra, przy której czeka przerwane rozdanie, albo null. */
  held(floor = '') { return ({ tower: LOFTY, deep: DEEP }[floor] ?? GAMES).find((game) => this.seat(game, floor).playing) ?? null; }

  /** Zamyka posiedzenie: następna gra przy tym stole to już nowe. */
  close(game, floor = '') {
    const seat = this.seat(game, floor), { count, net } = seat.session;
    this.recent = { game, count, net };
    seat.newSession();
  }
}
