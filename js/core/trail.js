/*
 * Wstecz na telefonie cofa o jeden krok w grze: ściąga, stół, podsumowanie, sala. Dopiero z sali wychodzi z gry.
 * Na każdy krok leży w historii przeglądarki jeden wpis. Safari i Chrome pomijają wpisy, które strona dodała bez udziału
 * gracza, więc dokładamy je tylko zaraz po dotknięciu, z góry na całą drogę do sali, a nigdy w odpowiedzi na Wstecz.
 */

/** Ile razy Wstecz cofa z każdej sceny, zanim dojdzie do sali. To, co leży na wierzchu, to jeden krok więcej. */
export const STEPS = { tower: 1, 'tower-blackjack': 3, 'tower-roulette': 3, 'tower-baccarat': 3, 'tower-holdem': 3, 'tower-oracle': 3, bar: 1, crypt: 1, folder: 1, hello: 1, prologue: 2, glimpse: 3, porch: 1, epilogue: 6, shop: 1, summary: 1, lesson: 3, blackjack: 2, roulette: 2, baccarat: 2, holdem: 2, bandit: 2, fortune: 2, craps: 2, 'deep-blackjack': 2, 'deep-roulette': 2, 'deep-baccarat': 2, 'deep-holdem': 2, 'deep-bandit': 2, 'deep-fortune': 2, 'deep-craps': 2, 'deep-flames': 2 };
/** Tyle ms po dotknięciu wolno dołożyć wpis. Safari uznaje to za udział gracza przez 10 sekund. */
const FRESH = 5000;

export class Trail {
  constructor(history) { Object.assign(this, { history, depth: history.state?.depth || 0, heading: null, touched: -FRESH }); }

  /** Gracz dotknął ekranu albo klawisza. */
  touch(now) { this.touched = now; }

  /** Przeglądarka zmieniła wpis. Zwraca, czy to gracz nacisnął Wstecz, bo sami też zdejmujemy zbędne wpisy. */
  moved() {
    const { depth, heading } = this;
    this.depth = this.history.state?.depth || 0;
    this.heading = null;
    this.touched = -FRESH; // po cofnięciu Chrome czeka na nowe dotknięcie
    return this.depth < depth && this.depth !== heading;
  }

  /** Pilnuje, żeby do sali było tyle kroków, ile trzeba. */
  keep(steps, now) {
    if (this.heading !== null) return; // zdejmowanie wpisów jeszcze trwa
    if (this.depth > steps) {
      this.heading = steps;
      this.history.go(steps - this.depth);
    } else if (now - this.touched < FRESH) {
      while (this.depth < steps) this.history.pushState({ depth: ++this.depth }, '');
    }
  }
}
