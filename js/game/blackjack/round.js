/*
 * Jedno rozdanie: czysta logika bez grafiki. Każde działanie zwraca listę zdarzeń, które scena po kolei pokazuje.
 *
 * Zasady stołu: sześć talii tasowanych co rękę, krupier stoi na każdym 17 i sprawdza blackjacka, blackjack płaci 3 do 2,
 * podwajać można dowolne dwie karty, także po rozdzieleniu. Najwyżej cztery ręce, a rozdzielone asy dostają po jednej karcie.
 */
import { isCard, total, worth } from '../deck.js';

export const RULES = { hands: 4 };

const newHand = (cards, bet, more = {}) => ({ cards, bet, doubled: false, split: false, done: false, result: null, ...more });

export class Round {
  constructor({ bet, deck }) {
    Object.assign(this, { bet, deck, hands: [newHand([], bet)], dealer: [], active: 0, phase: 'deal', insurance: 0, open: false });
  }

  /** Przerwana runda z zapisu albo null, gdy czegoś w nim brakuje, np. po zmianie formatu. Szanse liczone z byle czego nie skończyłyby się nigdy. */
  static from(saved) {
    const pile = (cards, least) => Array.isArray(cards) && cards.length >= least && cards.every(isCard), coins = (n) => Number.isSafeInteger(n) && n > 0;
    const whole = ['insurance', 'play'].includes(saved?.phase) && coins(saved.bet) && pile(saved.dealer, 2) && saved.dealer.length === 2 && pile(saved.deck, 1)
      && Array.isArray(saved.hands) && saved.hands.every((hand) => coins(hand?.bet) && pile(hand.cards, 1)) && saved.hands[saved.active]?.cards.length > 1;
    return whole ? Object.assign(Object.create(Round.prototype), structuredClone(saved)) : null;
  }

  get hand() { return this.hands[this.active]; }

  get up() { return this.dealer[0]; }

  /** Dwie pierwsze karty dające 21. Po rozdzieleniu to już zwykłe 21. */
  get natural() {
    const [hand] = this.hands;
    return this.hands.length === 1 && hand.cards.length === 2 && !hand.split && total(hand.cards).sum === 21;
  }

  get dealerNatural() { return this.dealer.length === 2 && total(this.dealer).sum === 21; }

  /** Ile monet leży teraz na stole. */
  get stake() { return this.hands.reduce((sum, hand) => sum + hand.bet, 0) + this.insurance; }

  draw(to, more = {}) {
    const card = this.deck.pop();
    (to === 'dealer' ? this.dealer : this.hands[to].cards).push(card);
    return { type: 'card', to, card, ...more };
  }

  start() {
    const events = [this.draw(0), this.draw('dealer'), this.draw(0), this.draw('dealer', { hidden: true })];
    if (worth(this.up) === 1) { this.phase = 'insurance'; return events; }
    return [...events, ...this.peek()];
  }

  /** Odpowiedź na pytanie o ubezpieczenie. Kosztuje pół stawki i płaci 2 do 1, gdy krupier ma blackjacka. */
  insure(yes) {
    if (this.phase !== 'insurance') throw new Error('Nikt nie pyta o ubezpieczenie');
    this.insurance = yes ? this.bet / 2 : 0;
    return this.peek();
  }

  /** Z asem albo dziesiątką na wierzchu krupier zagląda pod zakrytą kartę, zanim ktokolwiek zagra. */
  peek() {
    const events = [], looks = worth(this.up) === 1 || worth(this.up) === 10;
    if (looks) events.push({ type: 'peek', blackjack: this.dealerNatural });
    if (this.dealerNatural || this.natural) return [...events, ...this.settle()];
    this.phase = 'play';
    return [...events, { type: 'turn', hand: 0 }];
  }

  /** Dozwolone ruchy. funds: ile monet zostało w portfelu na podwojenie albo drugą stawkę. */
  options(funds = Infinity) {
    if (this.phase !== 'play') return { hit: false, stand: false, double: false, split: false };
    const { cards, bet } = this.hand, two = cards.length === 2;
    return {
      hit: true,
      stand: true,
      double: two && funds >= bet,
      split: two && funds >= bet && worth(cards[0]) === worth(cards[1]) && this.hands.length < RULES.hands,
    };
  }

  act(move) {
    if (!this.options()[move]) throw new Error(`Ruch niedozwolony: ${move}`);
    const { hand, active } = this, events = [];
    if (move === 'split') {
      const [stays, goes] = hand.cards;
      hand.cards = [stays];
      hand.split = true;
      this.hands.splice(active + 1, 0, newHand([goes], hand.bet, { split: true }));
      return [{ type: 'split', hand: active }, ...this.serve()];
    }
    if (move === 'double') {
      hand.bet *= 2;
      hand.doubled = true;
      events.push({ type: 'double', hand: active });
    }
    if (move !== 'stand') events.push(this.draw(active, { slow: move === 'double' }));
    const { sum } = total(hand.cards);
    if (sum > 21) { hand.result = 'bust'; events.push({ type: 'bust', hand: active }); }
    if (move === 'hit' && sum < 21) return events;
    hand.done = true;
    return [...events, ...this.next()];
  }

  /** Ręka po rozdzieleniu dostaje drugą kartę dopiero, gdy przychodzi jej kolej. */
  serve() {
    const { hand, active } = this, events = [{ type: 'turn', hand: active }, this.draw(active)];
    if (worth(hand.cards[0]) === 1 || total(hand.cards).sum === 21) {
      hand.done = true;
      return [...events, ...this.next()];
    }
    return events;
  }

  /** Następna ręka gracza, a gdy ich zabraknie, kolej krupiera. */
  next() {
    if (this.active + 1 < this.hands.length) { this.active++; return this.serve(); }
    return this.settle();
  }

  /** Krupier odkrywa i dobiera do 17, potem rozliczenie. */
  settle() {
    this.phase = 'done';
    this.open = true;
    const events = [{ type: 'reveal' }], alive = this.hands.some((hand) => hand.result !== 'bust');
    if (alive && !this.natural && !this.dealerNatural) {
      while (total(this.dealer).sum < 17) events.push(this.draw('dealer'));
    }
    const house = total(this.dealer).sum;
    for (const hand of this.hands) {
      const mine = total(hand.cards).sum;
      if (hand.result !== 'bust') {
        if (this.dealerNatural) hand.result = this.natural ? 'push' : 'lose';
        else if (this.natural) hand.result = 'blackjack';
        else hand.result = house > 21 || mine > house ? 'win' : mine === house ? 'push' : 'lose';
      }
      hand.pay = hand.bet * { blackjack: 2.5, win: 2, push: 1, lose: 0, bust: 0 }[hand.result];
    }
    this.cover = this.insurance && this.dealerNatural ? this.insurance * 3 : 0;
    this.pay = this.hands.reduce((sum, hand) => sum + hand.pay, 0) + this.cover;
    this.net = this.pay - this.stake;
    return [...events, { type: 'settle' }];
  }
}
