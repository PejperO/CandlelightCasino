import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECKS, cards, freshDeck, secure, spell, stackedDeck, total } from '../js/game/deck.js';

/** Ile razy występuje każda karta. */
const census = (deck) => { const seen = new Map(); for (const { rank, suit } of deck) seen.set(rank + suit, (seen.get(rank + suit) || 0) + 1); return seen; };

test('w szuflerze jest sześć pełnych talii', () => {
  const seen = census(freshDeck());
  assert.equal(DECKS, 6);
  assert.equal(seen.size, 52);
  assert.ok([...seen.values()].every((n) => n === DECKS));
});

test('tasowanie nie faworyzuje żadnej karty ani miejsca', () => {
  const runs = 26000, seen = new Map();
  for (let i = 0; i < runs; i++) {
    const deck = freshDeck();
    for (const at of [311, 150, 0]) {
      const key = at + deck[at].rank + deck[at].suit;
      seen.set(key, (seen.get(key) || 0) + 1);
    }
  }
  // chi-kwadrat dla 52 kart: 51 stopni swobody, 110 przekracza się raz na kilkaset tysięcy prób
  for (const at of [311, 150, 0]) {
    let chi = 0;
    for (const [key, n] of seen) if (key.startsWith(String(at))) chi += (n - runs / 52) ** 2 / (runs / 52);
    assert.ok(chi < 110, `miejsce ${at}: chi2 = ${chi.toFixed(1)}`);
  }
});

test('liczby losowe mieszczą się w zakresie', () => {
  for (let i = 0; i < 5000; i++) { const v = secure(7); assert.ok(Number.isInteger(v) && v >= 0 && v < 7); }
});

test('sumy rąk', () => {
  const check = (text, sum, soft = false) => assert.deepEqual(total(cards(text)), { sum, soft }, text);
  check('10♠ 6♥', 16);
  check('A♠ K♥', 21, true);
  check('A♠ A♥', 12, true);
  check('A♠ A♥ 9♦', 21, true);
  check('A♠ A♥ 10♦', 12);
  check('A♠ 6♥ 10♦', 17);
  check('A♠ 5♥ 5♦', 21, true);
  check('A♠ A♥ A♦ A♣ 7♠', 21, true);
  check('K♠ Q♥ J♦', 30);
  check('5♠', 5);
});

test('zapis kart i ustawiona talia', () => {
  const text = 'A♠ 10♥ K♦ 2♣';
  assert.equal(spell(cards(text)), text);
  const deck = stackedDeck(text);
  assert.ok([...census(deck).values()].every((n) => n === DECKS));
  assert.equal(spell([deck.pop(), deck.pop(), deck.pop(), deck.pop()]), text);
  assert.equal(census(stackedDeck('A♠ A♠')).get('Aspade'), DECKS, 'dwie takie same karty mogą leżeć obok siebie');
  assert.throws(() => stackedDeck('A♠ '.repeat(DECKS + 1)));
});
