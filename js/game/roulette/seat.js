/* Miejsce przy ruletce: żetony na polach, rzut i ostatnie numery. Wynik jest w portfelu, zanim kulka spadnie. */
import { SpotSeat } from '../seat.js';
import { EDGE, SPOTS, colorOf, inside, neighbours, settle, spin } from './wheel.js';

/** Tyle ostatnich numerów wisi na tablicy. */
const BOARD = 14;

export class RouletteSeat extends SpotSeat {
  get game() { return 'roulette'; }

  restore(saved) {
    super.restore(saved);
    this.board = [saved.board].flat().filter((n) => Number.isInteger(n) && n >= 0 && n <= 36).slice(-BOARD);
    this.last = null;
  }

  get state() { return { ...super.state, board: this.board }; }

  isSpot(spot) { return Object.hasOwn(SPOTS, spot); }

  /** Na numerach w środku stołu wolno mniej, bo płacą nawet 35 do 1. */
  cap(spot) { return this.deep || !inside(spot) ? this.max : this.max / 5; }

  fits({ number, bets }) { return Number.isInteger(number) && Boolean(bets) && Object.keys(bets).every((spot) => this.isSpot(spot)); }

  /** Koniec obstawiania: kulka leci. number: ustawiony wynik do testów. */
  play(number) {
    const total = this.total, bets = this.stake(), before = this.board.at(-1);
    this.pour();
    number ??= this.fate(() => spin(), (n) => settle(bets, n).pay);
    const { won, pay } = settle(bets, number);
    // color: czy trafiony kolor, null, gdy nikt na niego nie stawiał, near: kulka wpadła tuż obok obstawionego numeru
    const again = before === number, color = bets.red || bets.black ? Boolean(bets[colorOf(number)]) : null, near = !bets[`n${number}`] && neighbours(number).some((n) => bets[`n${n}`]);
    this.last = { number, bets, won, pay, total, net: pay - total, again, near };
    this.board = [...this.board, number].slice(-BOARD);
    this.finish(pay, { bet: total, net: pay - total, due: -total * EDGE, notes: [], number, bets, hits: won, again, near, color });
    return this.last;
  }
}
