/*
 * Układy pokerowe z pięciu, sześciu albo siedmiu kart. Karty leżą w czterech maskach, po jednej na kolor, a bit to wysokość karty,
 * więc jedno porównanie to kilkanaście działań i da się policzyć milion rozdań na raz.
 */
import { RANKS, SUITS } from '../deck.js';

/** Od najsłabszego. Numer układu to pierwsza część jego wartości. */
export const NAMES = ['high', 'pair', 'twoPair', 'trips', 'straight', 'flush', 'full', 'quads', 'straightFlush', 'royal'];

const ALL = 1 << 13, COUNT = new Uint8Array(ALL), RUN = new Uint8Array(ALL), HEAD = new Uint16Array(ALL);
const top = (mask) => (mask ? 1 << (31 - Math.clz32(mask)) : 0);
/** Najwyższe n bitów. */
const best = (mask, n) => { let out = 0; for (let i = 0; i < n && mask; i++) { const bit = top(mask); out |= bit; mask ^= bit; } return out; };
for (let mask = 0; mask < ALL; mask++) {
  COUNT[mask] = COUNT[mask >> 1] + (mask & 1);
  HEAD[mask] = best(mask, 5);
  // strit: RUN to numer najwyższej karty plus jeden, a as liczy się też od dołu
  for (let high = 12; high >= 3 && !RUN[mask]; high--) { const need = high === 3 ? 0b1000000001111 : 0b11111 << (high - 4); if ((mask & need) === need) RUN[mask] = high + 1; }
}

const PLACE = 2 ** 13;
const worth = (kind, a = 0, b = 0) => (kind * PLACE + a) * PLACE + b;

/** Wartość układu z masek czterech kolorów. Większa wygrywa, równe to remis. */
export function measure(a, b, c, d) {
  const suit = COUNT[a] > 4 ? a : COUNT[b] > 4 ? b : COUNT[c] > 4 ? c : COUNT[d] > 4 ? d : 0;
  if (suit && RUN[suit]) return worth(RUN[suit] === 13 ? 9 : 8, RUN[suit]);
  const any = a | b | c | d, quads = a & b & c & d;
  if (quads) return worth(7, quads, top(any & ~quads));
  const pairs = (a & b) | (c & d) | ((a | b) & (c | d)), trips = top((a & b & (c | d)) | (c & d & (a | b)));
  if (trips && pairs & ~trips) return worth(6, trips, top(pairs & ~trips));
  if (suit) return worth(5, HEAD[suit]);
  if (RUN[any]) return worth(4, RUN[any]);
  if (trips) return worth(3, trips, best(any & ~trips, 2));
  if (!pairs) return worth(0, HEAD[any]);
  const first = top(pairs), second = top(pairs & ~first);
  return second ? worth(2, first | second, top(any & ~first & ~second)) : worth(1, first, best(any & ~first, 3));
}

const rankOf = ({ rank }) => (rank === 'A' ? 12 : RANKS.indexOf(rank) - 1);
/** Karta jako liczba od 0 do 51: kolor razy 13 i wysokość od dwójki do asa. */
export const code = (card) => SUITS.indexOf(card.suit) * 13 + rankOf(card);

export function masks(codes) {
  const out = [0, 0, 0, 0];
  for (const n of codes) out[Math.floor(n / 13)] |= 1 << (n % 13);
  return out;
}

export const kindOf = (value) => Math.floor(value / (PLACE * PLACE));

/** Układ z podanych kart: { value, kind, name, cards }. cards to te, które go tworzą, bez zapychaczy. */
export function hand(cards) {
  const value = measure(...masks(cards.map(code))), kind = kindOf(value), a = Math.floor(value / PLACE) % PLACE;
  const used = () => {
    if (kind === 4 || kind >= 8) {
      const high = a - 1, ranks = Array.from({ length: 5 }, (_, i) => (high - i + 13) % 13), run = high === 3 ? [3, 2, 1, 0, 12] : ranks;
      const pool = kind >= 8 ? SUITS.map((suit) => cards.filter((card) => card.suit === suit)).find((list) => list.length > 4 && run.every((rank) => list.some((card) => rankOf(card) === rank))) : cards;
      return run.map((rank) => pool.find((card) => rankOf(card) === rank));
    }
    if (kind === 5) {
      const suited = SUITS.map((suit) => cards.filter((card) => card.suit === suit)).find((list) => list.length > 4);
      return suited.filter((card) => a & (1 << rankOf(card)));
    }
    const mask = kind === 6 ? a | (value % PLACE) : a, chosen = cards.filter((card) => mask & (1 << rankOf(card)));
    if (kind === 0) return chosen.filter((card) => rankOf(card) === 31 - Math.clz32(a));
    // trójka w fulu z dwóch trójek: z niższej liczą się tylko dwie karty
    return kind === 6 ? [...chosen.filter((card) => a & (1 << rankOf(card))), ...chosen.filter((card) => !(a & (1 << rankOf(card)))).slice(0, 2)] : chosen;
  };
  return { value, kind, name: NAMES[kind], cards: used() };
}

/** Wysokość najważniejszej karty układu, np. K przy parze króli. */
export const lead = ({ value }) => { const a = Math.floor(value / PLACE) % PLACE, kind = kindOf(value), n = kind === 4 || kind >= 8 ? a - 1 : 31 - Math.clz32(a); return n === 12 ? 'A' : RANKS[n + 1]; };

/** Krupier gra od pary czwórek. */
export const QUALIFY = worth(1, 1 << 2);
