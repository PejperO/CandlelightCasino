/*
 * Pięć płomieni: karta i pytanie, czy następna będzie wyższa, czy niższa. Każde trafienie zapala płomień i podnosi nagrodę, a po każdym
 * można ją zabrać. Równa karta to przegrana. Mnożnik liczy się z tych kart, które naprawdę zostały w talii, więc żaden wybór nie jest
 * lepszy od innego: każdy płomień kosztuje średnio jeden procent.
 */
import { cards as read, freshDeck, isCard, secure } from '../deck.js';

export const TIPS = 5;
/** Tyle z każdego płomienia zostaje dla domu. */
export const EDGE = 0.01;
const ORDER = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const height = ({ rank }) => ORDER.indexOf(rank);
const same = (a, b) => a.rank === b.rank && a.suit === b.suit;

/** Szansa i mnożnik obu odpowiedzi, gdy z talii zeszły już te karty, a na wierzchu leży ostatnia. Zero: takiej karty już nie ma. */
export function chances(seen) {
  const top = height(seen.at(-1)), left = 52 - seen.length, ways = { up: 0, down: 0 };
  ORDER.forEach((_, n) => { if (n !== top) ways[n > top ? 'up' : 'down'] += 4 - seen.filter((card) => height(card) === n).length; });
  return Object.fromEntries(Object.entries(ways).map(([way, n]) => [way, { chance: n / left, times: n ? ((1 - EDGE) * left) / n : 0 }]));
}

export const deck = (random = secure) => freshDeck(random, 1);
/** Talia do testów: podane karty idą pierwsze, a reszta jest potasowana. */
export function staged(text) { const first = read(text); return [...first, ...deck().filter((card) => !first.some((other) => same(card, other)))]; }

export class Round {
  /** deck: talia, z której idzie sześć kart: pierwsza i po jednej na każdy płomień. */
  constructor({ bet, deck: pile }) { Object.assign(this, { bet, pile: pile.slice(0, TIPS + 1), lit: 0, pot: bet, due: 0, phase: 'deal', result: '' }); }

  /** Przerwane rozdanie z zapisu albo null, gdy coś się w nim nie zgadza. Nagroda liczy się od nowa, bo zapis zna tylko odpowiedzi. */
  static from(saved) {
    const { bet, pile, ways } = saved || {};
    if (!Number.isSafeInteger(bet) || bet <= 0 || !Array.isArray(pile) || pile.length !== TIPS + 1 || !pile.every(isCard) || !Array.isArray(ways) || ways.length >= TIPS) return null;
    if (pile.some((card, i) => pile.findIndex((other) => same(card, other)) !== i)) return null;
    const round = new Round({ bet, deck: pile.map(({ rank, suit }) => ({ rank, suit })) });
    round.start();
    for (const way of ways) if (round.phase !== 'choose' || !round.odds[way]?.times || !round.guess(way)[0].hit) return null;
    return round;
  }

  toJSON() { const { bet, pile, ways } = this; return { bet, pile, ways }; }

  get stake() { return this.bet; }

  /** Karty, które widać. */
  get seen() { return this.pile.slice(0, this.lit + 1 + (this.result === 'lose' ? 1 : 0)); }

  get card() { return this.pile[this.lit]; }

  get odds() { return chances(this.pile.slice(0, this.lit + 1)); }

  start() { this.phase = 'choose'; this.ways = []; this.prizes = []; return [{ type: 'card', card: this.card }]; }

  /** way: 'up' albo 'down'. */
  guess(way) {
    const { times } = this.odds[way], next = this.pile[this.lit + 1], rise = height(next) - height(this.card), hit = way === 'up' ? rise > 0 : rise < 0;
    if (this.phase !== 'choose' || !times) throw new Error('Nie ma teraz czego zgadywać');
    this.due -= this.pot * EDGE;
    if (!hit) { Object.assign(this, { phase: 'done', result: 'lose', pot: 0 }); return [{ type: 'next', card: next, hit }, { type: 'settle' }]; }
    this.lit++;
    this.ways.push(way);
    this.pot = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(this.pot * times + 1e-6));
    this.prizes.push(this.pot);
    const events = [{ type: 'next', card: next, hit }, { type: 'flame', lit: this.lit, pot: this.pot }];
    return this.lit < TIPS ? events : [...events, ...this.stop()];
  }

  /** Zabiera to, co już jest. Przed pierwszym płomieniem nie ma czego. */
  take() {
    if (this.phase !== 'choose' || !this.lit) throw new Error('Nie ma jeszcze czego zabrać');
    return this.stop();
  }

  stop() { Object.assign(this, { phase: 'done', result: 'win' }); return [{ type: 'settle' }]; }

  get pay() { return this.result === 'win' ? this.pot : 0; }
  get net() { return this.pay - this.bet; }
}
