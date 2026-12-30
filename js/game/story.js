/* Historia za drzwiami: rachunek za pobyt i to, ile razy ktoś już wyszedł. Bez grafiki. */

/** Za co Bolec wystawia rachunek. Pierwsza pozycja to worek z pierwszego wieczoru, czyli START z guest.js. */
export const BILL = [['bag', 1000], ['interest', 1000], ['bed', 500], ['coat', 500], ['snow', 2000], ['life', 5000]];
export const TOTAL = BILL.reduce((sum, [, price]) => sum + price, 0);

/** Na hakach od początku wiszą dwa płaszcze, a więcej niż tyle się nie zmieści, choćby ktoś wychodził bez końca. */
export const COATS = { first: 2, most: 5 };

export class Story {
  constructor(store) { this.store = store; this.load(); }

  load() {
    const { exits = 0, known = false } = this.store.get('story') || {};
    // exits: ile razy ktoś obejrzał zakończenie, known: Bolec już się do tego odniósł
    Object.assign(this, { exits: Math.max(0, Math.floor(exits) || 0), known: Boolean(known) });
  }

  save() { const { exits, known } = this; this.store.set({ story: { exits, known } }); }

  /** Rachunek płaci się raz. */
  get free() { return this.exits > 0; }

  get coats() { return Math.min(COATS.most, COATS.first + this.exits); }

  /** Koniec: czas się cofnął, więc w portfelu jest tyle, ile było przed rachunkiem. */
  end() { this.exits++; this.known = false; this.save(); }

  /** Czy Bolec ma teraz powiedzieć, że skądś zna to imię. Mówi to raz po każdym wyjściu. */
  recall() {
    if (!this.exits || this.known) return false;
    this.known = true;
    this.save();
    return true;
  }
}
