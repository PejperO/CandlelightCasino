/*
 * Miejsce przy kościach. Runda trwa kilka rzutów, a między nimi można dokładać i zdejmować wszystko oprócz linii, więc monety schodzą
 * z portfela przy każdym rzucie osobno. Przerwana runda czeka w zapisie z punktem i żetonami.
 */
import { SpotSeat } from '../seat.js';
import { POINTS, SPOTS, TOP, chance, cost, roll, settle } from './dice.js';

/** Tyle ostatnich sum mieści tablica. */
const BOARD = 14;
const CAPS = { pass: 500, dont: 500, field: 200 };
const LINE = ['pass', 'dont'];
const sumOf = (bets) => Object.values(bets).reduce((sum, bet) => sum + bet, 0);
const only = (bets, test) => Object.fromEntries(Object.entries(bets).filter(([spot]) => test(spot)));
const isDie = (n) => Number.isInteger(n) && n > 0 && n < 7;
const isRoll = (pair) => Array.isArray(pair) && pair.length === 2 && pair.every(isDie);

export class CrapsSeat extends SpotSeat {
  get game() { return 'craps'; }

  restore(saved) {
    this.round = null;
    super.restore(saved);
    const { round } = saved, laid = this.sane(round?.bets);
    this.extras = this.sane(saved.extras);
    this.board = [saved.board].flat().filter((sum) => Number.isInteger(sum) && sum > 1 && sum < 13).slice(-BOARD);
    this.crumbs = Number.isInteger(saved.crumbs) && saved.crumbs > 0 && saved.crumbs < 6 ? saved.crumbs : 0; // szóste części monety, które stół jest jeszcze winien
    if (round && POINTS.includes(round.point) && LINE.some((spot) => laid[spot]) && [round.rolls].flat().length && round.rolls.every(isRoll) && ['put', 'got', 'due'].every((name) => Number.isFinite(round[name]))) this.round = { ...structuredClone(round), bets: laid };
    // bez rundy na numerach nic nie leży, a w trakcie linia jest nietykalna
    this.bets = this.round ? { ...only(this.bets, (spot) => !LINE.includes(spot)), ...only(laid, (spot) => LINE.includes(spot)) } : only(this.bets, (spot) => this.opens(spot));
    if (this.bets.odds > this.cap('odds')) delete this.bets.odds;
    this.last = null;
  }

  get state() { const { extras, board, crumbs, round } = this; return { ...super.state, extras, board, crumbs, round }; }

  isSpot(spot) { return SPOTS.includes(spot); }

  /** Dokładka zależy od linii: najwyżej trzy razy tyle. */
  cap(spot) { return spot === 'odds' ? (this.bets?.pass ? this.bets.pass * TOP : this.max) : this.deep ? this.max : CAPS[spot] ?? 200; }

  /** Czy na to pole wolno teraz coś położyć: linia tylko przed pierwszym rzutem, a numery i dokładka dopiero, gdy jest punkt. */
  opens(spot) { return spot === 'field' || (LINE.includes(spot) ? !this.round : Boolean(this.round) && (spot !== 'odds' || Boolean(this.bets.pass))); }

  get playing() { return Boolean(this.round); }

  get point() { return this.round?.point ?? null; }

  /** Tyle z tego, co leży, zeszło już z portfela. */
  get paidFor() { return this.round ? sumOf(this.round.bets) : 0; }

  get spare() { return this.balance - (this.total - this.paidFor); }

  /** Rzucać może tylko ten, kto stoi na linii. */
  get armed() { return LINE.some((spot) => this.bets[spot]); }

  /** Czy leży tylko to, czego i tak nie da się zdjąć. */
  get bare() { return this.round ? Object.keys(this.bets).every((spot) => LINE.includes(spot)) : !this.total; }

  fits({ rolls, bets }) { return Array.isArray(rolls) && rolls.length > 0 && rolls.every(isRoll) && Boolean(bets); }

  fit() { if (!this.round) super.fit(); }

  place(spot, value) { return this.opens(spot) ? super.place(spot, value) : 0; }

  clear() { this.bets = this.round ? only(this.bets, (spot) => LINE.includes(spot)) : {}; this.steps = []; this.save(); }

  /** To, co powtarza przycisk: przed rzutem linia, a przy punkcie numery i dokładka. */
  get usual() {
    const list = only(this.round ? this.extras : this.before, (spot) => this.opens(spot));
    if (list.odds > this.cap('odds')) list.odds = this.cap('odds');
    return list;
  }

  get encore() { return sumOf(this.usual); }

  get repeats() { const sum = this.encore; return sum > 0 && this.bare && sum <= this.spare; }

  repeat() {
    if (!this.repeats) return [];
    const step = Object.entries(this.usual);
    this.bets = { ...this.bets, ...Object.fromEntries(step) };
    this.steps = [step];
    this.save();
    return step;
  }

  /** Podwajać da się to, co wolno teraz dokładać. */
  get movable() { return only(this.bets, (spot) => this.opens(spot)); }

  get doubles() { const { movable } = this, sum = sumOf(movable); return sum > 0 && sum <= this.spare && Object.entries(movable).every(([spot, bet]) => bet * 2 <= this.cap(spot)); }

  double() {
    if (!this.doubles) return [];
    const step = Object.entries(this.movable);
    for (const [spot, sum] of step) this.bets[spot] = sum * 2;
    this.steps.push(step);
    this.save();
    return step;
  }

  /** Rzut. dice: ustawione kostki do testów. Zwraca, co się stało; over mówi, że runda się skończyła i jest rozliczona. */
  play(dice) {
    if (!this.armed) throw new Error('Na linii nic nie leży');
    const fresh = !this.round, added = this.total - this.paidFor;
    this.guest.balance -= added;
    if (fresh) {
      this.before = { ...this.bets };
      this.pour();
      this.round = { point: null, rolls: [], bets: {}, put: 0, got: 0, due: 0 };
    } else this.extras = only(this.bets, (spot) => !LINE.includes(spot));
    const { round } = this, { point } = round, bets = { ...this.bets };
    const worth = ([a, b]) => { const { won, gains, lost, next } = settle(bets, point, a + b), hope = next && !point ? (chance(next) * 2 - 1) * ((bets.pass || 0) - (bets.dont || 0)) : 0; return won.reduce((sum, spot) => sum + gains[spot] / 6, 0) - lost.reduce((sum, spot) => sum + bets[spot], 0) + hope; };
    const pair = dice ?? this.fate(() => roll(), worth), sum = pair[0] + pair[1], { won, lost, back, gains, over, next } = settle(bets, point, sum);
    round.put += added;
    round.due -= cost(bets, point);
    round.rolls.push(pair);
    this.board = [...this.board, sum].slice(-BOARD);
    // 7 za 6 rzadko wychodzi równo: końcówki czekają, aż uzbiera się cała moneta
    const sixths = this.crumbs + won.reduce((all, spot) => all + gains[spot], 0), gain = Math.floor(sixths / 6), left = { ...bets };
    this.crumbs = sixths % 6;
    for (const spot of lost) delete left[spot];
    const pay = gain + (over ? sumOf(left) : 0);
    round.got += pay;
    this.last = { roll: pair, sum, point, next, over, bets, won, lost, back, gains, gain, pay, total: added, left: over ? {} : left, net: gain - lost.reduce((all, spot) => all + bets[spot], 0), count: round.rolls.length };
    this.steps = [];
    if (over) { this.close(pay); return this.last; }
    this.guest.balance = Math.min(this.guest.balance + pay, Number.MAX_SAFE_INTEGER);
    Object.assign(round, { point: next, bets: left });
    this.bets = { ...left };
    this.save();
    return this.last;
  }

  /** Koniec rundy: wszystko schodzi ze stołu. */
  close(pay) {
    const { round: { rolls, put, got, due, point }, last } = this, { bets, sum } = last, net = got - put, made = Boolean(point) && sum === point;
    Object.assign(this, { round: null, bets: {} });
    Object.assign(last, { net, whole: put });
    this.finish(pay, { bet: put, net, due, notes: [], rolls, point, made, bets, natural: !point && (sum === 7 || sum === 11) });
  }
}
