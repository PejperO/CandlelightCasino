/* Całe kasyno z jednego zapisu: gość z portfelem i miejsca przy stołach. Miejsce powstaje dopiero, gdy ktoś podejdzie do stołu. */
import { BaccaratSeat } from './baccarat/seat.js';
import { BanditSeat } from './bandit/seat.js';
import { BlackjackSeat } from './blackjack/seat.js';
import { CrapsSeat } from './craps/seat.js';
import { FortuneSeat } from './fortune/seat.js';
import { Guest } from './guest.js';
import { HoldemSeat } from './holdem/seat.js';
import { GAMES } from './ledger.js';
import { RouletteSeat } from './roulette/seat.js';

const SEATS = { blackjack: BlackjackSeat, roulette: RouletteSeat, baccarat: BaccaratSeat, holdem: HoldemSeat, bandit: BanditSeat, fortune: FortuneSeat, craps: CrapsSeat };

export class House {
  constructor(store) {
    this.guest = new Guest(store);
    this.seats = {};
    this.recent = null; // ostatnie zamknięte posiedzenie: { game, count, net }
  }

  /** Po podmianie całego zapisu: stoły biorą wszystko od nowa. */
  renew() { this.seats = {}; this.recent = null; this.guest.load(); }

  /** deep: ten drugi komplet stołów. */
  seat(game, deep = false) { return this.seats[(deep ? 'deep-' : '') + game] ||= new SEATS[game](this.guest, { deep }); }

  /** Gra, przy której czeka przerwane rozdanie, albo null. */
  held(deep = false) { return GAMES.find((game) => this.seat(game, deep).playing) ?? null; }

  /** Zamyka posiedzenie: następna gra przy tym stole to już nowe. */
  close(game) {
    const seat = this.seat(game), { count, net } = seat.session;
    this.recent = { game, count, net };
    seat.newSession();
  }
}
