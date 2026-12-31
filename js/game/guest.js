/*
 * Gość kasyna: wspólny portfel, zdrapki, karta stałego gościa, szafa i teczka. Przy stołach siada przez game/seat.js.
 * Bez grafiki. Każda zmiana od razu trafia do zapisu.
 */
import { Bar } from './bar/bar.js';
import { DRINKS, MAGIC } from './bar/drinks.js';
import { EXTRA, GOALS, Ledger, gameDay } from './ledger.js';
import { Story, TOTAL } from './story.js';
import { SOUL, ticket } from './ticket.js';
import { RESERVE, SHELVES, Wardrobe } from './wardrobe.js';

/** Tyle monet dostaje się na wejściu. */
export const START = 1000;
/** Najniższa stawka w sali. Kto nie ma nawet na nią, dostaje zdrapkę ratunkową. */
export const LEAST = 10;
/** Co tyle rozdań dostaje się zdrapkę, wszystko jedno przy którym stole. */
export const TICKET_EVERY = 21;
/** Premia za odznakę, wypłacana raz. */
export const PREMIUM = 500;
/** Karta stałego gościa: ile monet jest wart każdy kolejny dzień. Z ostatnim polem przychodzi też zdrapka. */
export const PRIZES = [300, 400, 500, 600, 800, 1000, 1777];

/** Liczba monet z zapisu albo fallback, gdy leży tam coś, czego nie da się wydać. */
export const whole = (value, fallback) => { const n = Math.floor(value); return n >= 0 && n <= Number.MAX_SAFE_INTEGER ? n : fallback; };

/**
 * Klucz do wieży i ile po jego kupnie musi zostać w portfelu: dziesięć najniższych stawek z góry. Przy tej cenie wychodzi mniej więcej
 * dziesięć wieczorów, a przy 50 tysiącach ktoś, kto gra krótko, czekałby prawie trzy tygodnie (docs/decyzje.md).
 */
export const KEY = { price: 30000, reserve: 5000 };

export class Guest {
  constructor(store) {
    this.store = store;
    this.ledger = new Ledger(store);
    this.wardrobe = new Wardrobe(store);
    this.bar = new Bar(store);
    this.story = new Story(store);
    this.load();
  }

  /** Bierze z zapisu to, co w nim jest. */
  load() {
    const { store } = this;
    this.balance = whole(store.get('balance'), START);
    this.played = whole(store.get('played'), 0);
    this.tickets = whole(store.get('tickets'), 0);
    this.key = store.get('key') === true;
    this.sold = store.get('sold') === true; // dusza, raz na zawsze
    this.ledger.load();
    this.wardrobe.load();
    this.bar.load();
    this.story.load();
    this.shopped();
  }

  /**
   * Dla kogo był ten egzemplarz (imię bez polskich znaków albo numer), gdy gra zaczęła się od zapisu dla testera, inaczej null. Siedzi w znaku zapisu, więc idzie za grą
   * do każdego następnego pliku i znika dopiero razem z nią. Nic nie blokuje, tylko widać, że te monety nie są wygrane.
   */
  get tester() { return /^tester-([a-z\d]+)-/.exec(this.store.get('mark'))?.[1] ?? null; }

  /** Czy starczy na klucz do wieży, a po zakupie zostanie za co tam zagrać. */
  get worthy() { return !this.key && this.balance >= KEY.price + KEY.reserve; }

  /** Kupuje klucz do wieży, raz na zawsze. */
  unlock() {
    if (!this.worthy) return false;
    this.balance -= KEY.price;
    this.key = true;
    this.ledger.earn('key');
    this.save();
    return true;
  }

  /** Sprzedaje duszę. Drobne zostają u kupca, więc w portfelu jest dokładnie tyle, ile kosztują drzwi. */
  sell() { this.sold = true; this.balance = TOTAL; this.save(); }

  /** Czyta zapis jeszcze raz, bo mogła go zmienić druga karta z grą. */
  reload() { this.store.read(); this.load(); }

  save() {
    const { balance, played, tickets, key, sold } = this;
    this.store.set({ balance, played, tickets, key, sold });
  }

  /** Skończone rozdanie przy dowolnym stole przybliża do zdrapki. */
  tick() {
    this.played++;
    if (this.played % TICKET_EVERY === 0) this.tickets++;
  }

  /** Czy należy się dzisiejsza pieczątka. Ktoś, kto jest tu pierwszy raz w życiu, najpierw niech zagra. */
  get due() { return this.played > 0 && this.ledger.visit !== gameDay(); }

  /** Podbija kartę stałego gościa i daje monety. Zwraca numer pola, od zera. */
  sign() {
    const field = this.ledger.sign();
    if (field === PRIZES.length - 1) this.tickets++;
    this.gift(PRIZES[field]);
    return field;
  }

  /** Monety spoza gry, np. ze zdrapki. Nie liczą się do wyniku przy stole. */
  gift(amount) { this.balance = Math.min(this.balance + amount, Number.MAX_SAFE_INTEGER); this.save(); }

  /** Wypłaca premię za tyle odznak, za które kasyno jeszcze nie zapłaciło. Zwraca, ile to monet. */
  premium(count = this.ledger.unpaid) {
    this.ledger.paid += count;
    this.ledger.save();
    this.gift(count * PREMIUM);
    return count * PREMIUM;
  }

  /** Czy stać gracza na rzecz za tyle i zostanie jeszcze na grę. */
  affords(price) { return this.balance - price >= RESERVE; }

  /** Półki w sklepiku. Sukna na inne piętra pojawiają się dopiero, gdy ktoś te piętra zna. */
  get shelves() { const known = { loft: this.key, vault: this.ledger.badges[EXTRA] }; return Object.keys(SHELVES).filter((slot) => !(slot in known) || known[slot]); }

  /** Czy w sklepiku jest coś na kieszeń gracza, czego jeszcze nie ma. */
  get tempted() { return this.played > 0 && this.wardrobe.wanted(this.shelves).some((price) => this.affords(price)); }

  /** Kupuje i od razu zakłada rzecz ze sklepiku. To nie przegrana, więc nie liczy się do wyniku. */
  buy(slot, id) {
    const { wardrobe } = this, price = wardrobe.price(slot, id);
    if (wardrobe.has(slot, id) || !this.affords(price)) return false;
    wardrobe.add(slot, id);
    this.gift(-price);
    this.shopped();
    return true;
  }

  /** Odznaki za zakupy. */
  shopped() {
    const { ledger, wardrobe } = this;
    if (wardrobe.owned.size) ledger.earn('buyer');
    if (wardrobe.basics) ledger.earn('collector');
    if (wardrobe.fancy) ledger.earn('fine');
  }

  /* ---------- bar ---------- */

  /** Zamawia i wypija. Zwraca, czy się udało. */
  order(id) {
    const { bar, ledger } = this, { price } = DRINKS[id];
    if (bar.refuse(id) || (price && !this.affords(price))) return false;
    const real = bar.swallow(id);
    this.gift(-price);
    if (MAGIC.every((name) => bar.tried.includes(name))) ledger.earn('drinks');
    if (id === 'round') ledger.earn('round');
    return real;
  }

  /** Oddaje gotowe zlecenie. Za cały dzisiejszy komplet dochodzi zdrapka. Zwraca, ile to monet. */
  deliver(quest) {
    const { bar, ledger } = this, sum = bar.settle(quest);
    if (!sum) return 0;
    if (bar.cleared) this.tickets++;
    if (bar.done >= GOALS.errand) ledger.earn('errand');
    this.gift(sum);
    return sum;
  }

  /** Nagroda za wydarzenie. Zwraca, ile to monet. */
  crown() { const sum = this.bar.crown(); this.gift(sum); return sum; }

  /** Zaległa zapłata za zlecenia z poprzednich dni. */
  arrears() {
    const { bar, ledger } = this, sum = bar.back();
    if (bar.done >= GOALS.errand) ledger.earn('errand');
    this.gift(sum);
    return sum;
  }

  /** Barman coś opowiedział. */
  hear() {
    this.bar.hear();
    if (this.bar.told >= GOALS.rumours) this.ledger.earn('rumours');
  }

  /** Zdrapka z zapasu ('bonus') albo ratunkowa ('rescue'). Zapisana od razu, więc po wyjściu i powrocie to dalej ta sama. */
  scratch(kind) {
    if (kind === 'soul') return SOUL;
    const saved = this.store.get('scratch');
    if (saved?.kind === kind && saved.fields?.length === 3 && saved.total > 0) return saved;
    const { fallen, earned } = this.ledger, fresh = ticket(kind, { fallen, badges: earned });
    this.store.set({ scratch: fresh });
    return fresh;
  }

  /** Odbiera zdrapkę. */
  claim(kind, amount) {
    if (kind === 'bonus') this.tickets = Math.max(0, this.tickets - 1);
    else this.ledger.fall();
    this.ledger.scratch();
    this.store.set({ scratch: null });
    this.gift(amount);
  }

  /* ---------- zapis w pliku ---------- */

  /** Wszystko, co wie zapis, gotowe do zapieczętowania. Znak zapisu wędruje razem z nim, więc po czasie widać, że to ten sam gość. */
  pack() {
    const { store, ledger } = this;
    ledger.clockOut();
    if (typeof store.get('mark') !== 'string') store.set({ mark: Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('') });
    return { ...store.data };
  }

  /** Co zrobić z zapisem z pliku: 'broken' (nie nasz albo ruszany), 'older' (ten sam gość, ale z wcześniej), 'same' albo 'good'. */
  weigh(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data) || typeof data.mark !== 'string') return 'broken';
    const { store, played } = this, theirs = whole(data.played, 0);
    if (data.mark !== store.get('mark') || theirs > played) return 'good';
    return theirs === played && whole(data.balance, 0) === this.balance ? 'same' : 'older';
  }

  /** Bierze zapis z pliku zamiast tego, co jest. Zostaje tylko język. */
  unpack(data) {
    const { store } = this, lang = store.get('lang');
    store.data = {};
    store.set({ ...data, lang });
    this.load();
  }

  /** Zapomina wszystko oprócz języka, jakby nikt tu jeszcze nie grał. */
  forget() {
    const { store } = this, lang = store.get('lang');
    store.data = {};
    store.set({ lang });
    this.load();
  }
}
