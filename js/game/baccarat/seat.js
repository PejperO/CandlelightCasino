/* Miejsce przy bakaracie: zakład na gracza, bank albo remis i prowizja liczona co do pół monety. */
import { spell } from '../deck.js';
import { SpotSeat } from '../seat.js';
import { SPOTS, play } from './round.js';

/** Tyle ostatnich wyników mieści tablica. */
const BOARD = 48;

export class BaccaratSeat extends SpotSeat {
  get game() { return 'baccarat'; }

  restore(saved) {
    super.restore(saved);
    // połówki monet z prowizji, które stół jeszcze pobierze
    this.owed = saved.owed === 0.5 ? 0.5 : 0;
    this.board = [saved.board].flat().filter((winner) => winner in SPOTS).slice(-BOARD);
    this.last = null;
  }

  get state() { return { ...super.state, owed: this.owed, board: this.board }; }

  isSpot(spot) { return Object.hasOwn(SPOTS, spot); }

  fits({ player, banker, bets }) { return typeof player === 'string' && typeof banker === 'string' && Boolean(bets); }

  /** Koniec obstawiania. cards: ułożona talia do testów. */
  play(cards) {
    const total = this.total, bets = this.stake(), full = (winner) => (winner === 'tie' ? (bets.tie || 0) * (SPOTS.tie.pays + 1) + (bets.player || 0) + (bets.banker || 0) : (bets[winner] || 0) * 2);
    this.pour();
    const round = cards ? play(cards) : this.fate(() => play(), ({ winner }) => full(winner)), { winner } = round;
    let pay = full(winner), fee = 0;
    if (winner === 'banker' && pay) {
      const all = bets.banker / 20 + this.owed; // pięć procent, a stawki są co dziesięć, więc wychodzi co do pół monety
      fee = Math.floor(all);
      this.owed = all - fee;
      pay -= fee;
    }
    const net = pay - total, due = -Object.entries(bets).reduce((sum, [spot, bet]) => sum + bet * SPOTS[spot].edge, 0);
    this.last = { ...round, bets, total, pay, net, fee };
    this.board = [...this.board, winner].slice(-BOARD);
    this.finish(pay, { bet: total, net, due, notes: [], player: spell(round.player), banker: spell(round.banker), winner, natural: round.natural, bets });
    return this.last;
  }
}
