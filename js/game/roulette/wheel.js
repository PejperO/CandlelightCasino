/*
 * Ruletka europejska: koło, pola na suknie i wypłaty. Pole ma nazwę z rodzaju i numerów, np. n17, split-8-11, dozen-2, red,
 * i po tej samej nazwie leżą na nim żetony w zapisie.
 */
import { secure } from '../deck.js';

/** Numery na kole, zgodnie z ruchem wskazówek zegara. */
export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const colorOf = (n) => (n === 0 ? 'green' : RED.has(n) ? 'red' : 'black');

/** Ile razy stawkę płaci pole, które obejmuje tyle numerów. Zawsze 36 / ile - 1, a że numerów jest 37, resztę ma kasyno. */
export const pays = (numbers) => 36 / numbers.length - 1;
/** Tyle z każdego żetonu zabiera średnio stół. */
export const EDGE = 1 / 37;

const range = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const name = (kind, numbers) => `${kind}-${numbers.join('-')}`;

/** Wszystkie pola: { nazwa: { kind, numbers } }. Numery w kolumnach po trzy: 1 2 3, a obok 4 5 6. */
export const SPOTS = (() => {
  const spots = {}, add = (id, kind, numbers) => { spots[id] = { kind, numbers }; };
  for (const n of range(0, 36)) add(`n${n}`, 'straight', [n]);
  const lot = (kind, numbers) => add(name(kind, numbers), kind, numbers);
  for (const n of range(1, 3)) lot('split', [0, n]);
  lot('street', [0, 1, 2]);
  lot('street', [0, 2, 3]);
  lot('corner', [0, 1, 2, 3]);
  for (const n of range(1, 36)) {
    if (n % 3) lot('split', [n, n + 1]);
    if (n <= 33) lot('split', [n, n + 3]);
    if (n % 3 && n <= 33) lot('corner', [n, n + 1, n + 3, n + 4]);
  }
  for (const n of range(1, 34, 3)) {
    lot('street', [n, n + 1, n + 2]);
    if (n < 34) lot('line', range(n, n + 5));
  }
  for (const i of [1, 2, 3]) {
    add(`dozen-${i}`, 'dozen', range(i * 12 - 11, i * 12));
    add(`column-${i}`, 'column', range(i, 36, 3));
  }
  const all = range(1, 36);
  for (const [id, test] of Object.entries({ low: (n) => n <= 18, even: (n) => n % 2 === 0, red: (n) => RED.has(n), black: (n) => !RED.has(n), odd: (n) => n % 2 === 1, high: (n) => n > 18 })) add(id, 'even', all.filter(test));
  return spots;
})();

/** Pola w środku stołu, na których obowiązuje niższa najwyższa stawka. */
export const inside = (spot) => ['straight', 'split', 'street', 'corner', 'line'].includes(SPOTS[spot].kind);

/** Rzut kulką. */
export const spin = (random = secure) => random(37);

/** Rozliczenie: ile wraca z tacki na tackę razem ze stawką i które pola wygrały. */
export function settle(bets, number) {
  const won = Object.keys(bets).filter((spot) => SPOTS[spot].numbers.includes(number));
  return { won, pay: won.reduce((sum, spot) => sum + bets[spot] * (pays(SPOTS[spot].numbers) + 1), 0) };
}

/** Ile numerów daje wypłatę, ile daje zysk, a ile średnio kosztuje ten rzut. */
export function outlook(bets) {
  const total = Object.values(bets).reduce((sum, bet) => sum + bet, 0), nets = range(0, 36).map((n) => settle(bets, n).pay - total);
  return { total, covered: nets.filter((net) => net > -total).length, winning: nets.filter((net) => net > 0).length, best: Math.max(...nets), worst: Math.min(...nets), cost: total * EDGE };
}

/** Sąsiedzi numeru na kole. */
export const neighbours = (n) => { const i = WHEEL.indexOf(n); return [WHEEL[(i + 36) % 37], WHEEL[(i + 1) % 37]]; };
