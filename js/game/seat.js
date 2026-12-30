/*
 * Miejsce przy stole: stawki, trwające rozdanie, przełącznik podpowiedzi i historia posiedzenia. Portfel należy do gościa (game/guest.js),
 * więc wszystkie stoły wydają te same monety. Każda gra dziedziczy po Seat i dokłada swoje zasady.
 */
import { MAGIC } from './bar/drinks.js';
import { GOALS } from './ledger.js';
import { Session } from './session.js';

/** Po takiej przerwie (w ms) siada się do stołu na nowo, więc podsumowanie dotyczy jednego posiedzenia, a nie całego tygodnia. */
export const BREAK = 6 * 3600e3;
/** Najniższa stawka przy stołach, o których w sali się nie mówi. */
export const FEE = 1000;
/** Najniższa i najwyższa stawka na każdym piętrze. '' to sala, a tower to wieża: zaczyna tam, gdzie sala kończy. */
const STAKES = { '': [10, 500], tower: [500, 5000], deep: [FEE, Infinity] };

export class Seat {
  /** floor: na którym piętrze stoi ten stół. Na wieży wszystko liczy się tak samo jak w sali, tylko stawki są wyższe. */
  constructor(guest, { floor = '', now = Date.now() } = {}) {
    Object.assign(this, { guest, floor });
    this.load(now);
  }

  /** Nazwa gry; po niej poznaje się teksty i zapis. */
  get game() { throw new Error('Każda gra ma swoją nazwę'); }

  get key() { return this.floor ? `${this.floor}-${this.game}` : this.game; }

  /** Ten drugi komplet stołów. Tam nic nie liczy się do posiedzenia ani do zdrapek. */
  get deep() { return this.floor === 'deep'; }

  get store() { return this.guest.store; }
  get ledger() { return this.guest.ledger; }
  get balance() { return this.guest.balance; }
  set balance(sum) { this.guest.balance = sum; }

  get min() { return STAKES[this.floor][0]; }
  get max() { return STAKES[this.floor][1]; }

  /** Ile monet trzeba mieć, żeby zagrać za najniższą stawkę. */
  get entry() { return this.min; }

  /** To, co stół zapamiętał. */
  get saved() { const saved = this.store.get('tables')?.[this.key]; return saved && typeof saved === 'object' ? saved : {}; }

  load(now = Date.now()) {
    const { saved, deep } = this;
    this.restore(saved);
    // brew: napój z baru, który działa w tym rozdaniu, extra: co po nim zostało: { id, sum }
    Object.assign(this, { brew: this.playing && MAGIC.includes(saved.brew) ? saved.brew : null, extra: null });
    const old = !this.playing && now - (Number.isFinite(saved.last) ? saved.last : now) > BREAK;
    this.session = new Session(deep || old ? null : saved.session, (record) => this.fits(record));
    this.hints = saved.hints !== false;
    this.fit();
  }

  save() {
    const { session, hints, deep, store, key } = this;
    this.guest.save();
    store.set({ tables: { ...store.get('tables'), [key]: { ...this.state, brew: this.playing ? this.brew : null, hints, session: deep ? null : session, last: Date.now() } } });
  }

  /** Podpowiedzi przy tym stole: Bolec siedzi obok i liczy procenty. */
  toggle() { this.hints = !this.hints; this.save(); return this.hints; }

  /** Czy od ostatniego rozdania minęło tyle czasu, że to już nowe posiedzenie. */
  get rested() { return !this.playing && this.session.count > 0 && Date.now() - (this.saved.last ?? Date.now()) > BREAK; }

  /** Nie ma nawet na najniższą stawkę. */
  get broke() { return !this.playing && this.balance < this.entry; }

  /** Czy Bolec widzi, co się tu wyprawia. */
  get watched() { return !this.deep; }

  /* ---------- co podaje każda gra ---------- */

  /** Bierze z zapisu stawkę i przerwane rozdanie. */
  restore() {}
  /** Co zapisać, żeby dało się wrócić. */
  get state() { return {}; }
  /** Czy rozdanie jest w toku. */
  get playing() { return false; }
  /** Dopasowuje stawkę do portfela. */
  fit() {}
  /** Czy zapisane rozdanie ma wszystko, czego potrzebuje podsumowanie. */
  fits() { return true; }

  /* ---------- napoje z baru ---------- */

  /** Rozdanie rusza z tym, co gracz akurat wypił. Kto zamówi coś w jego trakcie, poczeka do następnego.
   * Działa tylko w sali: przy stawkach z wieży zwrot za jeden kufel byłby wart więcej niż cały wieczór. */
  pour() { this.brew = this.floor ? null : this.guest.bar.pour(this.game); this.extra = null; }

  /** Losuje. Po eliksirze z koniczyny los próbuje dwa razy i zostaje to, co lepsze dla gracza. */
  fate(draw, worth) {
    if (this.brew !== 'clover') return draw();
    const [one, two] = [draw(), draw()];
    return worth(two) > worth(one) ? two : one;
  }

  /* ---------- koniec rozdania ---------- */

  /** Wypłata i wpis do historii. record: wspólne pola opisuje Session.add. */
  finish(pay, record) {
    const { guest, session, ledger, watched, brew } = this;
    guest.balance = Math.min(guest.balance + pay, Number.MAX_SAFE_INTEGER);
    if (brew) {
      const sum = guest.bar.taste(brew, record.net, guest.balance);
      this.extra = sum ? { id: brew, sum } : null;
      guest.balance += sum;
      Object.assign(record, { brew, net: record.net + sum });
      this.brew = null;
    }
    if (!this.deep) { guest.tick(); guest.bar.note(this.game, record); }
    session.add(record);
    ledger.add(this.game, record, { wealth: guest.balance, watched, floor: this.floor });
    if (watched && session.count >= GOALS.top && session.grade === 'S') ledger.earn('top');
    this.fit();
    this.save();
  }

  newSession() { this.session = new Session(); this.save(); }
}

/** Stawka jedną kwotą, dokładana żetonami: blackjack i hold'em. */
export class BetSeat extends Seat {
  restore({ bet }) { this.bet = Math.max(this.min, Math.min(this.max, Math.floor((Number.isFinite(bet) && bet > 0 ? bet : this.floor ? this.min : 50) / 10) * 10)); }

  /** Ile razy stawkę trzeba mieć w portfelu, żeby zagrać rozdanie do końca. */
  get need() { return 1; }

  get entry() { return this.min * this.need; }

  get limit() { return Math.min(this.max, Math.floor(this.balance / this.need / 10) * 10); }

  /** Stawka na miarę portfela, ale nie niższa niż najniższa. W trakcie rozdania czeka, bo część monet leży na stole. */
  fit() { if (!this.playing) this.bet = Math.max(this.min, Math.min(this.bet, this.limit)); }

  raise(value) {
    const next = Math.min(this.limit, this.bet + value), changed = next !== this.bet;
    this.bet = next;
    this.save();
    return changed;
  }

  clearBet() { this.bet = this.min; this.save(); }
}

/**
 * Żetony na wielu polach stołu: ruletka i bakarat. bets: { pole: kwota }. Leżą na suknie, zanim ruszy rozdanie, więc monety
 * schodzą z portfela dopiero wtedy. Cofnięcie oddaje ostatni żeton, a powtórka kładzie to samo, co ostatnio.
 */
export class SpotSeat extends Seat {
  restore({ bets, before, chip }) {
    this.bets = this.sane(bets);
    this.before = this.sane(before);
    this.chip = Number.isInteger(chip) && chip >= 0 ? chip : 0;
    this.steps = [];
  }

  get state() { const { bets, before, chip } = this; return { bets, before, chip }; }

  /** Tylko prawdziwe pola i kwoty z zapisu. */
  sane(bets) { return Object.fromEntries(Object.entries(bets && typeof bets === 'object' ? bets : {}).filter(([spot, sum]) => this.isSpot(spot) && Number.isSafeInteger(sum) && sum > 0 && sum <= this.cap(spot))); }

  isSpot() { return false; }

  /** Najwyższa kwota na polu. */
  cap() { return this.max; }

  /** Czy na stole jest dość, żeby zacząć. */
  get armed() { return this.total > 0; }

  /** Czy nie leży nic, co dałoby się zdjąć. */
  get bare() { return !this.total; }

  get total() { return Object.values(this.bets).reduce((sum, bet) => sum + bet, 0); }

  /** Ile monet jeszcze można położyć. */
  get spare() { return this.balance - this.total; }

  /** Gdy portfel schudł, stare żetony schodzą ze stołu w całości. */
  fit() { if (this.total > this.balance) { this.bets = {}; this.steps = []; } }

  /** Kładzie żeton. Zwraca, ile naprawdę doszło: mniej, gdy pole albo portfel ma już dość. */
  place(spot, value) {
    const now = this.bets[spot] || 0, room = Math.min(this.cap(spot) - now, Math.floor(this.spare / 10) * 10), sum = Math.min(value, room);
    if (!this.isSpot(spot) || sum <= 0 || now + sum < this.min) return 0;
    this.bets[spot] = now + sum;
    this.steps.push([[spot, sum]]);
    this.save();
    return sum;
  }

  /** Zdejmuje to, co położył ostatni ruch. Zwraca [[pole, kwota], ...]. */
  undo() {
    const step = this.steps.pop() || [];
    for (const [spot, sum] of step) { this.bets[spot] -= sum; if (this.bets[spot] <= 0) delete this.bets[spot]; }
    if (step.length) this.save();
    return step;
  }

  clear() { this.bets = {}; this.steps = []; this.save(); }

  /** Ile kosztuje powtórzenie ostatnich zakładów. */
  get encore() { return Object.values(this.before).reduce((a, b) => a + b, 0); }

  /** Czy da się położyć to samo, co ostatnio: portfel na to pozwala, a na stole jest pusto. */
  get repeats() { const sum = this.encore; return sum > 0 && sum <= this.balance && !this.total; }

  /** Kładzie to samo, co ostatnio. */
  repeat() {
    if (!this.repeats) return [];
    this.bets = { ...this.before };
    this.steps = [Object.entries(this.bets)];
    this.save();
    return this.steps[0];
  }

  /** Czy można podwoić wszystko, co leży. */
  get doubles() { return this.total > 0 && this.total <= this.spare && Object.entries(this.bets).every(([spot, sum]) => sum * 2 <= this.cap(spot)); }

  /** Dokłada drugie tyle na każde pole. */
  double() {
    if (!this.doubles) return [];
    const step = Object.entries(this.bets);
    for (const [spot, sum] of step) this.bets[spot] = sum * 2;
    this.steps.push(step);
    this.save();
    return step;
  }

  /** Monety schodzą z portfela, żetony zostają na polach do rozliczenia. Zwraca położone zakłady. */
  stake() {
    if (!this.total) throw new Error('Na stole nic nie leży');
    const bets = { ...this.bets };
    this.guest.balance -= this.total;
    Object.assign(this, { before: bets, bets: {}, steps: [] });
    return bets;
  }
}
