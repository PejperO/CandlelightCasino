/*
 * Dokładne szanse. Nic tu nie jest losowane: liczymy wszystkie możliwe karty gracza i krupiera przy znanym składzie talii.
 *
 * Gdy krupier ma asa albo dziesiątkę, to już sprawdził, że nie ma blackjacka. Ta wiedza zmienia szanse na zakrytą kartę,
 * a przez nią także na każdą kartę, którą dobierze gracz, więc oba rozkłady ją uwzględniają.
 */
import { DECKS, worth } from '../deck.js';

/** Tyle jest na początku kart jednej wartości. Dziesiątek i figur razem cztery razy więcej. */
const EACH = 4 * DECKS;
/** Wagi do klucza składu talii: każda wartość ma w nim miejsce na wszystkie swoje karty. */
const WEIGHT = Array.from({ length: 11 }, (_, c) => (c ? (EACH + 1) ** (c - 1) : 0));

const counts = new Uint8Array(11); // ile kart danej wartości jeszcze nie widać (razem z zakrytą krupiera)
let left = 0, key = 0, begun = { sum: 0, ace: false }, barred = 0, houses = new Map();

const take = (c) => { counts[c]--; left--; key -= WEIGHT[c]; };
const put = (c) => { counts[c]++; left++; key += WEIGHT[c]; };

const score = (sum, ace) => (ace && sum <= 11 ? sum + 10 : sum);

/**
 * Wszystkie ręce, przez które krupier może przejść od tego, co już widać, od najkrótszych. Te same karty w innej kolejności to ta sama ręka,
 * więc liczy się ją raz, a nie po kilkanaście razy. W steps każde dobranie to cztery liczby: z której ręki, jaka karta, ile takich
 * ta ręka już ma i dokąd prowadzi. Poniżej zera są wyniki: -1 to 17, a -6 bust.
 */
function routes({ sum: first, ace: soft }) {
  const hands = [{ sum: first, ace: soft, drawn: Array(11).fill(0) }], places = new Map(), sizes = [0], steps = [];
  for (let from = 0; from < hands.length; from++) {
    const { sum, ace, drawn } = hands[from];
    for (let c = 1; c <= 10; c++) {
      const next = { sum: sum + c, ace: ace || c === 1, drawn: drawn.map((n, i) => (i === c ? n + 1 : n)) }, points = score(next.sum, next.ace), name = next.drawn.join();
      if (points < 17 && !places.has(name)) { places.set(name, hands.push(next) - 1); sizes.push(sizes[from] + 1); }
      steps.push(from, c, drawn[c], points < 17 ? places.get(name) : 16 - Math.min(points, 22));
    }
  }
  return { sizes, steps: Int16Array.from(steps), reach: new Float64Array(hands.length) };
}
const ROUTES = [];

/** Rozkład wyników krupiera przy obecnym składzie talii: 17, 18, 19, 20, 21, bust. */
function house() {
  const known = houses.get(key);
  if (known) return known;
  const out = new Float64Array(6), points = score(begun.sum, begun.ace);
  if (points > 16) { out[points - 17] = 1; return out; } // obie karty widać i krupier już nie dobiera
  const { sizes, steps, reach } = (ROUTES[begun.sum * 2 + begun.ace] ||= routes(begun));
  reach.fill(0);
  reach[0] = 1;
  for (let i = 0; i < steps.length; i += 4) {
    const from = steps[i], c = steps[i + 1], n = counts[c] - steps[i + 2], to = steps[i + 3];
    if (n <= 0 || (!from && c === barred)) continue;
    const p = (reach[from] * n) / (left - (from ? sizes[from] : barred && counts[barred]));
    if (to < 0) out[-1 - to] += p; else reach[to] += p;
  }
  houses.set(key, out);
  return out;
}

/** Szansa, że następna karta gracza ma wartość c. */
function chance(c) {
  if (!barred) return counts[c] / left;
  if (c === barred) return counts[c] / (left - 1);
  const pool = left - counts[barred];
  return (counts[c] * (pool - 1)) / (pool * (left - 1));
}

const outcome = (win = 0, push = 0, lose = 0, ev = win - lose) => ({ win, push, lose, ev });
const add = (to, from, p) => { to.win += from.win * p; to.push += from.push * p; to.lose += from.lose * p; to.ev += from.ev * p; };
const LOST = outcome(0, 0, 1);

function standing(points) {
  const h = house();
  let win = h[5], lose = 0;
  for (let i = 0; i < 5; i++) if (i + 17 < points) win += h[i]; else if (i + 17 > points) lose += h[i];
  return outcome(win, points >= 17 ? h[points - 17] : 0, lose);
}

function hitting(sum, ace, memo) {
  const result = outcome();
  for (let c = 1; c <= 10; c++) {
    if (!counts[c]) continue;
    const p = chance(c);
    if (sum + c > 21) { add(result, LOST, p); continue; }
    take(c);
    add(result, playing(sum + c, ace || c === 1, memo), p);
    put(c);
  }
  return result;
}

/** Najlepsza gra samym dobieraniem i staniem. */
function playing(sum, ace, memo) {
  const known = memo.get(key);
  if (known) return known;
  const points = score(sum, ace), soft = points !== sum;
  let result;
  if (points === 21) result = standing(21);
  else {
    result = hitting(sum, ace, memo);
    // na 11 i mniej oraz na miękkim 17 i mniej stanie nigdy nie jest lepsze, więc nie warto go liczyć
    if (points >= (soft ? 18 : 12)) {
      const stay = standing(points);
      if (stay.ev >= result.ev) result = stay;
    }
  }
  memo.set(key, result);
  return result;
}

function doubling(sum, ace) {
  const result = outcome();
  for (let c = 1; c <= 10; c++) {
    if (!counts[c]) continue;
    const p = chance(c);
    if (sum + c > 21) { add(result, LOST, p); continue; }
    take(c);
    add(result, standing(score(sum + c, ace || c === 1)), p);
    put(c);
  }
  result.ev = 2 * (result.win - result.lose);
  return result;
}

/** Jedna z rozdzielonych rąk, na razie z samą kartą pair. again: ile razy wolno jeszcze rozdzielić. */
function splitting(pair, again) {
  const result = outcome(), memo = new Map();
  for (let c = 1; c <= 10; c++) {
    if (!counts[c]) continue;
    const p = chance(c), sum = pair + c, ace = pair === 1 || c === 1;
    take(c);
    let best;
    if (pair === 1) best = standing(score(sum, true));
    else {
      best = playing(sum, ace, memo);
      const double = doubling(sum, ace);
      if (double.ev > best.ev) best = double;
      // piątek i dziesiątek nikt rozsądny nie rozdziela drugi raz
      if (c === pair && again > 0 && pair !== 5 && pair !== 10) {
        const more = splitting(pair, again - 1);
        if (2 * more.ev > best.ev) best = { ...more, ev: 2 * more.ev };
      }
    }
    put(c);
    add(result, best, p);
  }
  return result;
}

/** Ustawia wszystkie talie bez kart, które widać na stole. hole: zakryta karta krupiera, gdy gracz ją zna. */
function set(visible, upCard, hole) {
  counts.fill(EACH);
  counts[0] = 0;
  counts[10] = 4 * EACH;
  left = 13 * EACH;
  key = 0;
  for (let c = 1; c <= 10; c++) key += counts[c] * WEIGHT[c];
  for (const card of visible) take(worth(card));
  const up = worth(upCard);
  if (hole) take(worth(hole));
  begun = { sum: up + (hole ? worth(hole) : 0), ace: up === 1 || Boolean(hole && worth(hole) === 1) };
  barred = hole ? 0 : up === 1 ? 10 : up === 10 ? 1 : 0;
  houses = new Map();
}

/**
 * Szanse dla każdego dozwolonego ruchu. win, push, lose: prawdopodobieństwa, ev: średni zysk w stawkach.
 * others: karty z pozostałych rozdzielonych rąk, splits: ile razy wolno jeszcze rozdzielić.
 * hole: zakryta karta krupiera, gdy gracz ją zna.
 */
export function odds({ cards, dealer, hole = null, others = [], double = true, split = false, splits = 3 }) {
  set([...cards, dealer, ...others], dealer, hole);
  const sum = cards.reduce((n, card) => n + worth(card), 0), ace = cards.some((card) => worth(card) === 1);
  const moves = { hit: hitting(sum, ace, new Map()), stand: standing(score(sum, ace)) };
  if (double) moves.double = doubling(sum, ace);
  if (split) {
    const one = splitting(worth(cards[0]), splits - 1);
    moves.split = { ...one, ev: 2 * one.ev };
  }
  let bust = 0;
  for (let c = 1; c <= 10; c++) if (sum + c > 21) bust += chance(c);
  return { moves, bust, dealerBust: house()[5] };
}

/** Szansa, że krupier z asem ma pod spodem dziesiątkę, i średni zysk z ubezpieczenia w stawkach. */
export function insuranceOdds(cards, hole = null) {
  if (hole) return worth(hole) === 10 ? { win: 1, ev: 1 } : { win: 0, ev: -0.5 };
  const tens = 4 * EACH - cards.filter((card) => worth(card) === 10).length, win = tens / (13 * EACH - 1 - cards.length);
  return { win, ev: (3 * win - 1) / 2 };
}
