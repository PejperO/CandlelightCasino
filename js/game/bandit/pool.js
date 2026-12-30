/*
 * Wspólna pula u bandyty. Dokłada się do niej gracz, z każdej stawki po trochu, i reszta gości zamku, którzy ciągną za rękę
 * także wtedy, gdy gra jest zamknięta. Tych gości liczy zegar: na każdą chwilę wypada z góry wiadomo ile, więc po powrocie
 * pula jest dokładnie taka, jaka byłaby, gdyby ktoś cały czas na nią patrzył.
 */
import { secure } from '../deck.js';

/**
 * seed: od tylu pula zaczyna po każdej wygranej, odds: moneta postawiona raz na tyle trafia całą pulę, times: ile razy grubiej
 * dokładają goście, full: powyżej tej kwoty dorzuca już tylko gracz.
 */
export const POOLS = {
  bandit: { seed: 2000, odds: 60000, times: 1, full: 30000 },
  'deep-bandit': { seed: 20000, odds: 600000, times: 4, full: 150000 },
};
/** Taka część każdej stawki idzie do puli. */
export const SHARE = 0.02;
/** Co tyle ms ktoś może pociągnąć za rękę. */
const TURN = 8000;
/** Ile wtedy wpada do puli. */
const DROPS = [1, 1, 1, 1, 2];
/** Pule większe niż ta część całego portfela świata nie mają sensu, a z uszkodzonego zapisu przychodzą różne rzeczy. */
const LIMIT = 1e12;

const hash = (n) => { let h = Math.imul(n ^ 0x5bd1e995, 374761393); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
/** Ile dorzucili inni w danej chwili. Wieczorem w zamku jest tłoczniej. */
function drop(turn, shift) {
  const hour = (((turn * TURN) / 3600e3 + shift) % 24 + 24) % 24, busy = hour >= 18 || hour < 2 ? 0.3 : 0.14, h = hash(turn);
  return (h % 1000) / 1000 < busy ? DROPS[(h >>> 12) % DROPS.length] : 0;
}

export class Pool {
  constructor(store, id) { Object.assign(this, { store, id, rules: POOLS[id] }); this.load(); }

  load(now = Date.now()) {
    const { sum, at } = this.store.get('pools')?.[this.id] || {}, { seed } = this.rules, turn = Math.floor(now / TURN);
    this.sum = sum >= seed && sum < LIMIT ? sum : seed;
    // kto jest tu pierwszy raz, zastaje pulę, do której ktoś już od paru dni dorzuca
    this.at = Number.isSafeInteger(at) && at > 0 ? at : turn - 3 * 24 * 450;
    this.grow(now);
  }

  save() { const { store, id, sum, at } = this; store.set({ pools: { ...store.get('pools'), [id]: { sum, at } } }); }

  /** Dolicza to, co wpadło od ostatniego razu. Cofnięty zegar niczego nie zmienia. Zwraca, ile doszło. */
  grow(now = Date.now()) {
    const { rules: { times, full } } = this, turn = Math.floor(now / TURN), shift = -new Date(now).getTimezoneOffset() / 60, before = this.sum;
    if (turn <= this.at) return 0;
    for (let i = this.at + 1; i <= turn && this.sum < full; i++) this.sum += drop(i, shift) * times;
    this.at = turn;
    return this.sum - before;
  }

  /** Tyle widać na tablicy. */
  get shown() { return Math.floor(this.sum); }

  /** Szansa na całą pulę przy takiej stawce. */
  chance(bet) { return Math.min(0.2, bet / this.rules.odds); }

  /** Ile pula dokłada średnio do każdej postawionej monety. */
  get bonus() { return this.sum / this.rules.odds; }

  /** Czy to pociągnięcie trafia pulę. */
  draws(bet, random = secure) { return random(1e9) < this.chance(bet) * 1e9; }

  /** Część stawki wpada do puli. */
  feed(bet) { this.sum = Math.min(LIMIT, Math.round((this.sum + bet * SHARE) * 100) / 100); }

  /** Oddaje całą pulę i zaczyna od nowa. */
  take() { const all = this.shown; this.sum = this.rules.seed; return all; }
}
