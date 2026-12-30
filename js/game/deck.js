/* Karty i uczciwe tasowanie. Tej samej losowości używa też ruletka. */

/** Tyle talii miesza się razem przed każdym rozdaniem blackjacka. Bakarat ma swoje osiem, a hold'em jedną. */
export const DECKS = 6;

export const SUITS = ['spade', 'heart', 'diamond', 'club'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

const pool = new Uint32Array(64);
let used = pool.length;

/** Liczba całkowita od 0 do n - 1 z generatora kryptograficznego. Reszta z dzielenia nie faworyzuje żadnej karty. */
export function secure(n) {
  const limit = Math.floor(2 ** 32 / n) * n;
  for (;;) {
    if (used === pool.length) { crypto.getRandomValues(pool); used = 0; }
    const value = pool[used++];
    if (value < limit) return value % n;
  }
}

/** Wszystkie karty stołu potasowane algorytmem Fishera-Yatesa. Schodzą z końca tablicy. */
export function freshDeck(random = secure, decks = DECKS) {
  const deck = Array.from({ length: decks }, () => SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })))).flat();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Czy to prawdziwa karta, a nie śmieć z uszkodzonego zapisu. */
export const isCard = (card) => RANKS.includes(card?.rank) && SUITS.includes(card?.suit);

/** Wartość do liczenia: as to 1, figury i dziesiątka to 10. */
export const worth = ({ rank }) => (rank === 'A' ? 1 : 'JQK'.includes(rank) ? 10 : Number(rank));

/** Suma ręki. soft: as liczy się teraz jako 11. */
export function total(cards) {
  let sum = 0, ace = false;
  for (const card of cards) { sum += worth(card); ace ||= card.rank === 'A'; }
  return ace && sum <= 11 ? { sum: sum + 10, soft: true } : { sum, soft: false };
}

const SIGNS = { '♠': 'spade', '♥': 'heart', '♦': 'diamond', '♣': 'club' };
const SHORT = Object.fromEntries(Object.entries(SIGNS).map(([sign, suit]) => [suit, sign]));

/** Karty z zapisu "A♠ 10♥ K♦": do samouczka i testów. */
export const cards = (text) => text.trim().split(/\s+/).filter(Boolean).map((item) => ({ rank: item.slice(0, -1), suit: SIGNS[item.at(-1)] }));
export const spell = (list) => list.map(({ rank, suit }) => rank + SHORT[suit]).join(' ');

/** Potasowane karty, z których najpierw wyjdą podane. Tylko dla samouczka i testów. */
export function stackedDeck(text, random = secure, decks = DECKS) {
  const first = cards(text), deck = freshDeck(random, decks);
  for (const { rank, suit } of first) {
    const at = deck.findIndex((card) => card.rank === rank && card.suit === suit);
    if (at < 0) throw new Error(`Tylu takich samych kart nie ma: ${text}`);
    deck.splice(at, 1);
  }
  return [...deck, ...first.reverse()];
}
