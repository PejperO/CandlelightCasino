import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECKS, stackedDeck, total } from '../js/game/deck.js';
import { RULES, Round } from '../js/game/blackjack/round.js';

/** Kolejność kart: gracz, krupier, gracz, krupier (zakryta), potem dobierane. */
const start = (text, bet = 100) => { const round = new Round({ bet, deck: stackedDeck(text) }); round.events = round.start(); return round; };
const play = (text, moves, bet) => { const round = start(text, bet); for (const move of moves) round.act(move); return round; };
const results = (round) => round.hands.map((hand) => hand.result);

test('blackjack płaci 3 do 2 i kończy rękę od razu', () => {
  const round = start('A♠ 9♥ K♠ 7♦');
  assert.equal(round.phase, 'done');
  assert.deepEqual(results(round), ['blackjack']);
  assert.equal(round.net, 150);
  assert.equal(round.dealer.length, 2, 'krupier nie dobiera do blackjacka');
});

test('najniższa stawka z blackjackiem daje pełne monety', () => assert.equal(start('A♠ 9♥ K♠ 7♦', 10).net, 15));

test('blackjack krupiera zabiera stawkę, zanim ktokolwiek zagra', () => {
  const round = start('10♠ K♥ 9♠ A♦');
  assert.equal(round.phase, 'done');
  assert.deepEqual(results(round), ['lose']);
  assert.equal(round.net, -100);
  assert.deepEqual(round.events.map((e) => e.type), ['card', 'card', 'card', 'card', 'peek', 'reveal', 'settle']);
});

test('dwa blackjacki to remis', () => {
  const round = start('A♠ K♥ K♠ A♦');
  assert.deepEqual(results(round), ['push']);
  assert.equal(round.net, 0);
});

test('z asem krupiera kasyno pyta o ubezpieczenie', () => {
  const won = start('10♠ A♥ 9♠ K♦');
  assert.equal(won.phase, 'insurance');
  assert.ok(!won.options().hit, 'przed odpowiedzią nie ma ruchów');
  won.insure(true);
  assert.equal(won.net, 0, 'ubezpieczenie wyrównuje przegraną stawkę');
  const lost = start('10♠ A♥ 9♠ 7♦');
  lost.insure(true);
  assert.equal(lost.phase, 'play');
  lost.act('stand');
  assert.equal(lost.net, 100 - 50, '19 bije 18, ale ubezpieczenie przepada');
  const none = start('10♠ A♥ 9♠ K♦');
  none.insure(false);
  assert.equal(none.net, -100);
});

test('blackjack gracza na asa krupiera', () => {
  const even = start('A♠ A♥ K♠ Q♦');
  even.insure(true);
  assert.equal(even.net, 100, 'remis i wygrane ubezpieczenie');
  const paid = start('A♠ A♥ K♠ 9♦');
  paid.insure(false);
  assert.equal(paid.net, 150);
});

test('hit, stand i bust', () => {
  assert.deepEqual(results(play('10♠ 9♥ 6♠ 8♦ K♣', ['hit'])), ['bust']);
  assert.equal(play('10♠ 9♥ 6♠ 8♦ K♣', ['hit']).net, -100);
  assert.equal(play('10♠ 9♥ 6♠ 8♦ 4♣', ['hit', 'stand']).net, 100);
  assert.equal(play('10♠ 9♥ 8♠ 8♦', ['stand']).net, 100);
  assert.equal(play('10♠ 9♥ 7♠ 8♦', ['stand']).net, 0);
  assert.equal(play('10♠ 9♥ 6♠ 8♦', ['stand']).net, -100);
});

test('po bust krupier nie dobiera', () => {
  const round = play('10♠ 6♥ 6♠ 5♦ K♣', ['hit']);
  assert.equal(round.dealer.length, 2);
});

test('21 zatrzymuje rękę samo', () => {
  const round = play('10♠ 9♥ 6♠ 8♦ 5♣', ['hit']);
  assert.equal(round.phase, 'done');
  assert.equal(round.net, 100, 'zwykłe 21 płaci 1 do 1');
});

test('krupier dobiera do 16 i stoi na każdym 17, także miękkim', () => {
  const soft = play('10♠ 6♥ 8♠ A♦', ['stand']);
  assert.equal(soft.dealer.length, 2, 'miękkie 17 zostaje');
  assert.equal(soft.net, 100);
  const hard = play('10♠ 6♥ 8♠ 10♦ K♣', ['stand']);
  assert.equal(total(hard.dealer).sum, 26);
  assert.equal(hard.net, 100);
  const long = play('10♠ 2♥ 8♠ 2♦ 3♣ 4♣ 5♣ 5♦', ['stand']);
  assert.equal(total(long.dealer).sum, 21);
  assert.equal(long.net, -100);
});

test('double podwaja stawkę i daje dokładnie jedną kartę', () => {
  const won = play('6♠ 9♥ 5♠ 8♦ K♣', ['double']);
  assert.equal(won.phase, 'done');
  assert.equal(won.stake, 200);
  assert.equal(won.net, 200);
  assert.equal(play('6♠ 9♥ 5♠ 8♦ 2♣', ['double']).net, -200);
  assert.equal(play('6♠ 9♥ 5♠ 8♦ 6♣', ['double']).net, 0);
  assert.equal(play('10♠ 9♥ 6♠ 8♦ K♣', ['double']).net, -200, 'bust po double');
  const late = play('2♠ 9♥ 3♠ 8♦ 4♣', ['hit']);
  assert.ok(!late.options().double, 'z trzema kartami już nie wolno');
});

test('split gra dwie ręce po kolei, a każda dobiera drugą kartę, gdy przyjdzie jej pora', () => {
  const round = start('8♠ 6♥ 8♦ 10♦ 3♣ K♣ 10♠ 9♣ 9♠');
  assert.ok(round.options().split);
  round.act('split');
  assert.deepEqual(round.hands.map((hand) => hand.cards.length), [2, 1]);
  assert.ok(round.options().double, 'po rozdzieleniu wolno podwajać');
  round.act('double'); // 8+3+K = 21
  assert.equal(round.active, 1);
  assert.deepEqual(round.hands.map((hand) => hand.cards.length), [3, 2]); // 8+10 = 18
  round.act('stand'); // krupier 6+10+9 = 25
  assert.deepEqual(results(round), ['win', 'win']);
  assert.equal(round.net, 300);
});

test('split: jedna ręka bust, druga wygrywa', () => {
  const round = play('8♠ 7♥ 8♦ 10♦ 6♣ K♣ 10♠', ['split', 'hit', 'stand']);
  assert.deepEqual(results(round), ['bust', 'win']); // 8+6+K, 8+10 na 17
  assert.equal(round.net, 0);
});

test('dziesiątki różnych figur też można rozdzielić, ale różne wartości nie', () => {
  assert.ok(start('K♠ 6♥ 10♦ 10♠').options().split);
  assert.ok(!start('9♠ 6♥ 10♦ 10♠').options().split);
});

test('rozdzielać można do czterech rąk', () => {
  const round = start('8♠ 6♥ 8♦ 10♦ 8♥ 8♣ 10♠ 10♣ 9♠ 9♣ 5♦');
  round.act('split');
  round.act('split');
  assert.equal(round.hands.length, 3);
  assert.deepEqual(round.hand.cards.map((card) => card.rank), ['8', '8']);
  round.act('split');
  assert.equal(round.hands.length, RULES.hands);
  assert.ok(!round.options().split);
  while (round.phase === 'play') round.act('stand');
  assert.equal(round.hands.length, 4);
  assert.ok(round.hands.every((hand) => hand.result));
});

test('rozdzielone asy dostają po jednej karcie, a 21 to nie blackjack', () => {
  const round = play('A♠ 6♥ A♦ 10♦ K♣ 5♣ 10♠', ['split']);
  assert.equal(round.phase, 'done');
  assert.deepEqual(round.hands.map((hand) => hand.cards.length), [2, 2]);
  assert.deepEqual(results(round), ['win', 'win']);
  assert.equal(round.net, 200, 'as z królem po rozdzieleniu płaci 1 do 1');
});

test('drugi as po rozdzieleniu asów nie daje kolejnego splitu', () => {
  const round = play('A♠ 6♥ A♦ 10♦ A♣ A♥ 10♠', ['split']);
  assert.equal(round.hands.length, 2);
  assert.equal(round.phase, 'done');
});

test('bez monet nie ma double ani split', () => {
  const round = start('8♠ 6♥ 8♦ 10♦');
  assert.deepEqual(round.options(99), { hit: true, stand: true, double: false, split: false });
  assert.deepEqual(round.options(100), { hit: true, stand: true, double: true, split: true });
  assert.throws(() => start('9♠ 6♥ 8♦ 10♦').act('split'));
});

test('runda przerwana w połowie wczytuje się z zapisu i gra dalej tak samo', () => {
  const text = '8♠ 7♥ 8♦ 10♦ 6♣ 2♠ K♣', round = start(text);
  round.act('split');
  const copy = Round.from(JSON.parse(JSON.stringify(round)));
  for (const game of [round, copy]) while (game.phase === 'play') game.act('stand');
  assert.deepEqual(JSON.parse(JSON.stringify(copy)), JSON.parse(JSON.stringify(round)));
});

test('losowe rozdania: żadna karta nie ginie ani się nie mnoży, a rachunek się zgadza', () => {
  for (let i = 0; i < 4000; i++) {
    const round = new Round({ bet: 100, deck: stackedDeck('') });
    round.start();
    if (round.phase === 'insurance') round.insure(i % 2 === 0);
    for (let step = 0; round.phase === 'play'; step++) {
      assert.ok(step < 60, 'ręka się nie kończy');
      const moves = Object.entries(round.options()).filter(([, ok]) => ok).map(([name]) => name);
      round.act(moves[Math.floor(Math.random() * moves.length)]);
    }
    const table = [...round.dealer, ...round.hands.flatMap((hand) => hand.cards)];
    const seen = {};
    for (const { rank, suit } of [...table, ...round.deck]) seen[rank + suit] = (seen[rank + suit] || 0) + 1;
    assert.ok(Object.values(seen).every((n) => n === DECKS) && Object.keys(seen).length === 52);
    assert.ok(round.hands.every((hand) => hand.result && Number.isInteger(hand.pay)));
    assert.equal(round.net, round.pay - round.stake);
    if (round.hands.some((hand) => hand.result !== 'bust') && !round.dealerNatural && round.hands[0].result !== 'blackjack') assert.ok(total(round.dealer).sum >= 17);
  }
});
