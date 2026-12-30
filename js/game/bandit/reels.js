/*
 * Jednoręki bandyta: trzy bębny po 32 pola, pięć linii i jedna stawka na wszystkie. Każda linia płaci wielokrotność całej stawki,
 * więc nie ma tu wygranych mniejszych od tego, co się postawiło. Na każdym bębnie leży tyle samo tych samych znaków.
 */
import { secure } from '../deck.js';

/** Ile razy stawkę płacą trzy takie same na linii, od najlepszych. Bolec zastępuje każdy znak, a pajęczyna nie płaci nigdy. */
export const PAYS = { bolec: 200, crown: 50, bell: 20, swords: 10, shield: 5, goblet: 3, shoe: 2 };
/** Dwie podkowy od lewej: stawka wraca. */
export const PAIR = 1;
const LETTERS = { W: 'bolec', C: 'crown', B: 'bell', S: 'swords', H: 'shield', G: 'goblet', U: 'shoe', x: 'web' };
/** Taśmy bębnów, od lewej. */
export const STRIPS = ['GxUGSxUWHBUxGUxBGCHxSUHxUSxGUxHU', 'UCGUxWUxHUxGBUxHGUSxBGUxSUxHGxSH', 'xSUxHUxBGxUSxHUGxUCWGxUHSGHUBxUG'].map((strip) => [...strip].map((letter) => LETTERS[letter]));
export const SIZE = STRIPS[0].length;
/** Linie: w którym rzędzie, od góry, leży znak z każdego bębna. */
export const LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];

/** Gdzie staną bębny: numer pola w górnym rzędzie na każdym z nich. */
export const pull = (random = secure) => STRIPS.map(() => random(SIZE));

/** Wynik do testów: '6 8 16' to pola w środkowym rzędzie, słowo ustawia tam trzy takie same znaki, np. 'crown', a gwiazdka na końcu daje całą pulę. */
export function staged(text) {
  const plain = String(text).replace('*', '').trim(), stops = (/\d/.test(plain) ? plain.split(' ').map(Number) : STRIPS.map((strip) => strip.indexOf(plain))).map((n) => (n - 1 + SIZE) % SIZE);
  return Object.assign(stops, { jackpot: String(text).includes('*') });
}

/** Znak na bębnie w danym rzędzie. */
export const at = (stops, reel, row) => STRIPS[reel][(stops[reel] + row) % SIZE];

/** Co płacą trzy znaki obok siebie: { symbol, count, times } albo null. */
export function judge(three) {
  const real = three.filter((symbol) => symbol !== 'bolec'), first = real[0] ?? 'bolec', shoe = (symbol) => symbol === 'shoe' || symbol === 'bolec';
  if (first in PAYS && real.every((symbol) => symbol === first)) return { symbol: first, count: 3, times: PAYS[first] };
  return shoe(three[0]) && shoe(three[1]) ? { symbol: 'shoe', count: 2, times: PAIR } : null;
}

/** Wynik: trafione linie i ile razy stawkę płacą razem. */
export function settle(stops) {
  const wins = LINES.flatMap((rows, line) => { const won = judge(rows.map((row, reel) => at(stops, reel, row))); return won ? [{ line, ...won }] : []; });
  return { wins, times: wins.reduce((sum, { times }) => sum + times, 0) };
}

/** Dwa cenne znaki stoją na linii, a trzeciego zabrakło. Dlatego ostatni bęben hamuje dłużej. */
export const teased = (stops) => LINES.find((rows) => { const [a, b] = rows.map((row, reel) => at(stops, reel, row)); return PAYS[judge([a, b, 'bolec'])?.symbol] >= PAYS.swords; }) || null;

let known = null;
const ALL = SIZE ** 3, tally = { i: 0, back: 0, hit: 0, lines: Object.fromEntries([...Object.keys(PAYS), 'pair'].map((id) => [id, 0])) };
/** Sprawdza następne ustawienia bębnów. Zwraca, czy jakieś zostały. */
export function probe(count = 512) {
  for (const end = Math.min(ALL, tally.i + count); tally.i < end; tally.i++) {
    const { i } = tally, { wins, times } = settle([Math.floor(i / SIZE / SIZE), Math.floor(i / SIZE) % SIZE, i % SIZE]);
    tally.back += times;
    if (times) tally.hit++;
    for (const id of new Set(wins.map(({ symbol, count: n }) => (n === 2 ? 'pair' : symbol)))) tally.lines[id]++;
  }
  return tally.i < ALL;
}
/** Dokładne szanse ze wszystkich 32 768 ustawień: rtp (ile wraca), hit (cokolwiek), lines: { znak: szansa na taką linię }. Liczone raz, zwykle po kawałku, gdy bandyta czeka na monetę. */
export function odds() {
  if (known) return known;
  while (probe());
  return known = { rtp: tally.back / ALL, hit: tally.hit / ALL, lines: Object.fromEntries(Object.entries(tally.lines).map(([id, n]) => [id, n / ALL])) };
}
