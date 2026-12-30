/*
 * Bakarat, zasady punto banco: osiem talii, dwie albo trzy karty na rękę, liczy się ostatnia cyfra sumy.
 * Nikt o niczym nie decyduje, więc całe rozdanie jest gotowe od razu, a scena tylko je pokazuje.
 */
import { freshDeck, stackedDeck, worth } from '../deck.js';

export const DECKS = 8;
export const deck = (random) => freshDeck(random, DECKS);
/** Karty z góry: gracz, bank, gracz, bank, trzecia gracza, trzecia banku. */
export const stacked = (text) => stackedDeck(text, undefined, DECKS);

/** Zero dla dziesiątek i figur, jeden dla asa. */
export const value = (card) => worth(card) % 10;
export const points = (cards) => cards.reduce((sum, card) => sum + value(card), 0) % 10;

/** Czy bank dobiera. third: wartość trzeciej karty gracza albo null, gdy gracz stoi. */
export function draws(bank, third) {
  if (third === null) return bank <= 5;
  if (bank <= 2) return true;
  return { 3: third !== 8, 4: third >= 2 && third <= 7, 5: third >= 4 && third <= 7, 6: third === 6 || third === 7 }[bank] ?? false;
}

/** Zakłady: [ile razy stawkę płacą, szansa, średnia strata z jednej monety]. Policzone dla ośmiu pełnych talii. */
export const SPOTS = {
  player: { pays: 1, chance: 0.446247, edge: 0.012351 },
  tie: { pays: 8, chance: 0.095156, edge: 0.143596 },
  banker: { pays: 0.95, chance: 0.458597, edge: 0.010579 },
};
/** Całe rozdanie: { player, banker, steps, winner, natural }. steps to kolejność kart: [strona, karta, dlaczego]. */
export function play(cards = deck()) {
  const player = [], banker = [], steps = [], draw = (side, why = 'deal') => {
    const card = cards.pop();
    (side === 'player' ? player : banker).push(card);
    steps.push([side, card, why]);
    return card;
  };
  for (const side of ['player', 'banker', 'player', 'banker']) draw(side);
  const natural = points(player) >= 8 || points(banker) >= 8;
  if (!natural) {
    const third = points(player) <= 5 ? value(draw('player', 'player')) : null;
    if (draws(points(banker), third)) draw('banker', 'banker');
  }
  const [a, b] = [points(player), points(banker)];
  return { player, banker, steps, natural, winner: a > b ? 'player' : a < b ? 'banker' : 'tie' };
}

/**
 * Szanse w trakcie rozdania, gdy na stole leżą już te karty. Liczone dokładnie: wszystkie możliwe dalsze karty z tego, co zostało.
 * known: { player, banker } z kartami w kolejności; brakujące uzupełnia według zasad.
 */
export function chances({ player, banker }) {
  const left = Array.from({ length: 10 }, (_, v) => DECKS * 4 * (v ? 1 : 4)), out = { player: 0, banker: 0, tie: 0 };
  let count = DECKS * 52;
  const mine = player.map(value), his = banker.map(value);
  for (const v of [...mine, ...his]) { left[v]--; count--; }
  const sum = (list) => list.reduce((a, b) => a + b, 0) % 10;
  const each = (p, then) => { for (let v = 0; v < 10; v++) if (left[v]) { const q = (p * left[v]) / count; left[v]--; count--; then(v, q); left[v]++; count++; } };
  const end = (a, b, p) => { out[a > b ? 'player' : a < b ? 'banker' : 'tie'] += p; };
  const go = (a, b, p) => {
    if (a.length < 2 && a.length <= b.length) { each(p, (v, q) => go([...a, v], b, q)); return; }
    if (b.length < 2) { each(p, (v, q) => go(a, [...b, v], q)); return; }
    const x = sum(a.slice(0, 2)), y = sum(b.slice(0, 2));
    if (x >= 8 || y >= 8) { end(x, y, p); return; }
    if (x <= 5 && a.length === 2) { each(p, (v, q) => go([...a, v], b, q)); return; }
    if (b.length === 2 && draws(y, a.length === 3 ? a[2] : null)) { each(p, (v, q) => end(sum(a), (y + v) % 10, q)); return; }
    end(sum(a), sum(b), p);
  };
  go(mine, his, 1);
  return out;
}
