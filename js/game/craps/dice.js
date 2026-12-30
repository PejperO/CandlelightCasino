/*
 * Kości (craps): dwie kostki, linia, punkt i zakłady dookoła. Runda zaczyna się pierwszym rzutem, a kończy, gdy linia wygra
 * albo przegra, więc trwa od jednego rzutu do kilkunastu.
 */
import { secure } from '../deck.js';

/** Numery, które mogą zostać punktem. */
export const POINTS = [4, 5, 6, 8, 9, 10];
/** Na tyle sposobów z trzydziestu sześciu wypada ta suma. */
export const ways = (sum) => 6 - Math.abs(7 - sum);
/** Ile płacą zakłady: [za ile, stawki]. dokładka płaci dokładnie tyle, ile wynosi ryzyko. */
export const PAYS = { pass: [1, 1], dont: [1, 1], n4: [9, 5], n5: [7, 5], n6: [7, 6], n8: [7, 6], n9: [7, 5], n10: [9, 5] };
export const ODDS = { 4: [2, 1], 5: [3, 2], 6: [6, 5], 8: [6, 5], 9: [3, 2], 10: [2, 1] };
export const FIELD = { 2: 2, 3: 1, 4: 1, 9: 1, 10: 1, 11: 1, 12: 3 };
export const SPOTS = ['pass', 'dont', 'odds', 'field', ...POINTS.map((n) => `n${n}`)];
/** Tyle razy zakład na linii wolno dołożyć za nią. */
export const TOP = 3;
/** Ile z każdej monety zostaje średnio w kasynie do rozstrzygnięcia zakładu. */
export const EDGE = { pass: 7 / 495, dont: 3 / 220, field: 1 / 36, n4: 1 / 15, n5: 1 / 25, n6: 1 / 66, n8: 1 / 66, n9: 1 / 25, n10: 1 / 15, odds: 0 };
/** Szansa, że punkt wypadnie przed siódemką. */
export const chance = (point) => ways(point) / (ways(point) + 6);
const numberOf = (spot) => (/^n\d+$/.test(spot) ? Number(spot.slice(1)) : null);

export const roll = (random = secure) => [random(6) + 1, random(6) + 1];
/** Ustawiony rzut do testów: '4-2' to dwie kostki, a sama '8' to jakieś dwie, które dają osiem. */
export function staged(text) {
  const [a, b] = String(text).split('-').map(Number);
  if (b) return [a, b];
  const first = Math.max(1, a - 6) + Math.floor((Math.min(6, a - 1) - Math.max(1, a - 6)) / 2);
  return [first, a - first];
}

/** Ile płaci pole przy tej sumie i tym punkcie: [za ile, stawki], [0, 1], gdy zakład tylko wraca, albo null, gdy przepada. undefined: nic się z nim nie dzieje. */
function fate(spot, sum, point) {
  if (spot === 'field') return FIELD[sum] ? [FIELD[sum], 1] : null;
  if (spot === 'odds') return sum === point ? ODDS[point] : sum === 7 ? null : undefined;
  const number = numberOf(spot);
  if (number) return sum === number ? PAYS[spot] : sum === 7 ? null : undefined;
  if (point) return sum === point ? (spot === 'pass' ? PAYS.pass : null) : sum === 7 ? (spot === 'dont' ? PAYS.dont : null) : undefined;
  if (sum === 7 || sum === 11) return spot === 'pass' ? PAYS.pass : null;
  if (sum === 2 || sum === 3) return spot === 'dont' ? PAYS.dont : null;
  if (sum === 12) return spot === 'pass' ? null : [0, 1];
  return undefined;
}

/**
 * Rozlicza rzut. bets: { pole: kwota }, point: punkt albo null. gains to wygrane w szóstych częściach monety, bo 7 za 6 od
 * dziesięciu monet nie wychodzi równo. over: runda się skończyła, next: punkt po tym rzucie.
 */
export function settle(bets, point, sum) {
  const gains = {}, won = [], lost = [], back = [];
  for (const [spot, bet] of Object.entries(bets)) {
    const what = fate(spot, sum, point);
    if (what === undefined) continue;
    if (!what) { lost.push(spot); continue; }
    if (!what[0]) { back.push(spot); continue; }
    won.push(spot);
    gains[spot] = (bet * what[0] * 6) / what[1];
  }
  const over = point ? sum === point || sum === 7 : !POINTS.includes(sum);
  return { won, lost, back, gains, over, next: over ? null : point ?? sum };
}

/** Ile średnio zabiera kasyno w jednym rzucie. Za linię liczy się całość z góry, przy pierwszym rzucie. */
export function cost(bets, point) {
  return Object.entries(bets).reduce((sum, [spot, bet]) => {
    if (spot === 'pass' || spot === 'dont') return sum + (point ? 0 : bet * EDGE[spot]);
    const number = numberOf(spot);
    return sum + bet * EDGE[spot] * (number ? (ways(number) + 6) / 36 : 1);
  }, 0);
}
