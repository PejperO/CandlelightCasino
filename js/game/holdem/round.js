/*
 * Jedno rozdanie casino hold'em. Tak jak w blackjacku każde działanie zwraca listę zdarzeń, które scena po kolei pokazuje.
 * Karty idą z góry talii: dwie gracza, dwie krupiera, trzy wspólne, a po CALL jeszcze dwie.
 */
import { freshDeck, isCard, stackedDeck } from '../deck.js';
import { QUALIFY, hand } from './hands.js';
import { CALL, PAYS } from './odds.js';

export const deck = (random) => freshDeck(random, 1);
export const stacked = (text) => stackedDeck(text, undefined, 1);

export class Round {
  constructor({ ante, deck: cards }) { Object.assign(this, { ante, deck: cards, mine: [], house: [], board: [], call: 0, phase: 'deal', result: null, open: false }); }

  /** Przerwane rozdanie z zapisu albo null, gdy czegoś w nim brakuje. */
  static from(saved) {
    const pile = (cards, n) => Array.isArray(cards) && cards.length === n && cards.every(isCard);
    const whole = saved?.phase === 'play' && Number.isSafeInteger(saved.ante) && saved.ante > 0 && pile(saved.mine, 2) && pile(saved.house, 2) && pile(saved.board, 3) && Array.isArray(saved.deck) && saved.deck.length > 1 && saved.deck.every(isCard);
    return whole ? Object.assign(Object.create(Round.prototype), structuredClone(saved)) : null;
  }

  draw(to, more = {}) {
    const card = this.deck.pop();
    this[to].push(card);
    return { type: 'card', to, card, ...more };
  }

  start() {
    const events = [this.draw('mine'), this.draw('mine'), this.draw('house', { hidden: true }), this.draw('house', { hidden: true })];
    for (let i = 0; i < 3; i++) events.push(this.draw('board'));
    this.phase = 'play';
    return events;
  }

  /** PAS: ante przepada, krupier nie pokazuje kart. */
  fold() { this.phase = 'done'; this.result = 'fold'; return [{ type: 'fold' }, { type: 'settle' }]; }

  /** CALL: dwa razy tyle, co ante, dwie ostatnie karty i porównanie. */
  go() {
    this.call = this.ante * CALL;
    const events = [this.draw('board', { slow: true }), this.draw('board', { slow: true }), { type: 'reveal' }];
    this.open = true;
    this.phase = 'done';
    const { best, his } = this;
    this.result = his.value < QUALIFY ? 'idle' : best.value > his.value ? 'win' : best.value < his.value ? 'lose' : 'push';
    return [...events, { type: 'settle' }];
  }

  /** Najlepsza piątka gracza i krupiera z tego, co leży na stole. */
  get best() { return hand([...this.mine, ...this.board]); }
  get his() { return hand([...this.house, ...this.board]); }

  /** Czy krupier miał z czym grać, także gdy gracz spasował i nikt tego nie widział. */
  get qualifies() {
    const missing = 5 - this.board.length, board = missing ? [...this.board, ...this.deck.slice(-missing)] : this.board;
    return hand([...this.house, ...board]).value >= QUALIFY;
  }

  get stake() { return this.ante + this.call; }

  /** Ile razy ante płaci układ gracza. */
  get pays() { return PAYS[this.best.kind]; }

  /** Ile wraca do gracza razem ze stawką. */
  get pay() {
    const { ante, call, result } = this;
    if (result === 'win') return ante * (this.pays + 1) + call * 2;
    if (result === 'idle') return ante * (this.pays + 1) + call;
    return result === 'push' ? ante + call : 0;
  }

  get net() { return this.pay - this.stake; }
}
