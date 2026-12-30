import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Store, memory } from '../js/core/store.js';
import { stackedDeck } from '../js/game/deck.js';
import { RULES } from '../js/game/round.js';
import { Seat, TICKET_EVERY } from '../js/game/seat.js';
import { Session } from '../js/game/session.js';
import { BOOST, HELP, ticket } from '../js/game/ticket.js';

const sit = (data = {}) => { const store = new Store(memory()); store.set(data); return new Seat(store); };
const deal = (seat, text) => seat.deal(stackedDeck(text));

test('portfel: stawka, wygrana, przegrana i remis', () => {
  const seat = sit({ balance: 1000, bet: 100 });
  deal(seat, '10♠ 9♥ 10♦ 8♦');
  assert.equal(seat.balance, 900);
  seat.act('stand');
  assert.equal(seat.balance, 1100);
  deal(seat, '10♠ 9♥ 6♦ 8♦');
  seat.act('stand');
  assert.equal(seat.balance, 1000);
  deal(seat, '10♠ 9♥ 7♦ 8♦');
  seat.act('stand');
  assert.equal(seat.balance, 1000);
  assert.deepEqual([seat.session.wins, seat.session.losses, seat.session.pushes, seat.session.net], [1, 1, 1, 0]);
});

test('double i split pobierają drugą stawkę', () => {
  const seat = sit({ balance: 300, bet: 100 });
  deal(seat, '6♠ 9♥ 5♦ 8♦ K♣');
  seat.act('double');
  assert.equal(seat.balance, 500);
  deal(seat, '8♠ 6♥ 8♦ 10♦ 10♥ 10♠ K♣');
  seat.act('split');
  assert.equal(seat.balance, 300);
  seat.act('stand');
  seat.act('stand');
  assert.equal(seat.balance, 700);
});

test('bez monet na drugą stawkę nie ma double, split ani ubezpieczenia', () => {
  const seat = sit({ balance: 100, bet: 100 });
  deal(seat, '8♠ 6♥ 8♦ 10♦');
  assert.deepEqual(seat.options(), { hit: true, stand: true, double: false, split: false });
  assert.ok(!('split' in seat.advice.moves) && !('double' in seat.advice.moves), 'rada też ich nie proponuje');
  const poor = sit({ balance: 100, bet: 100 });
  deal(poor, '8♠ A♥ 8♦ 10♦');
  assert.equal(poor.round.phase, 'done', 'kasyno nie pyta, gdy nie ma za co');
  const able = sit({ balance: 150, bet: 100 });
  deal(able, '8♠ A♥ 8♦ 10♦');
  assert.equal(able.round.phase, 'insurance');
  able.insure(true);
  assert.equal(able.balance, 150);
});

test('ubezpieczenie: koszt, wypłata i ocena', () => {
  const seat = sit({ balance: 1000, bet: 50 });
  deal(seat, '10♠ A♥ 9♦ 7♦');
  seat.insure(true);
  assert.equal(seat.balance, 925);
  seat.act('stand');
  assert.equal(seat.balance, 1025);
  assert.equal(seat.notes[0].grade, 'slip', 'ubezpieczenie to drobny błąd');
  assert.ok(seat.session.cost > 0);
});

test('stawka trzyma się limitów stołu i portfela', () => {
  const seat = sit({ balance: 1000, bet: 10 });
  assert.ok(seat.raise(500));
  assert.equal(seat.bet, RULES.max);
  assert.ok(!seat.raise(10));
  seat.clearBet();
  assert.equal(seat.bet, RULES.min);
  const poor = sit({ balance: 75, bet: 50 });
  poor.raise(100);
  assert.equal(poor.bet, 70);
});

test('po przegranej stawka spada do tego, na co stać, a bankrut nie rozda', () => {
  const seat = sit({ balance: 130, bet: 100 });
  deal(seat, '10♠ 9♥ 6♦ 8♦');
  seat.act('stand');
  assert.equal(seat.balance, 30);
  assert.equal(seat.bet, 30);
  deal(seat, '10♠ 9♥ 6♦ 8♦');
  seat.act('stand');
  assert.ok(seat.broke);
  assert.throws(() => seat.deal());
  seat.gift(1000);
  assert.ok(!seat.broke);
  assert.equal(seat.session.net, -130, 'prezent nie poprawia wyniku sesji');
});

test('przerwana ręka wraca z zapisu razem z oceną ruchów', () => {
  const store = new Store(memory()), seat = new Seat(store);
  deal(seat, '2♠ 9♥ 3♦ 8♦ 5♣ K♣');
  seat.act('hit');
  const again = new Seat(new Store(store.storage));
  assert.ok(again.playing);
  assert.equal(again.balance, seat.balance);
  assert.equal(again.notes.length, 1);
  assert.equal(again.advice.best, seat.advice.best);
  again.act('hit');
  assert.equal(again.round.hands[0].cards.length, 4);
  while (again.playing) again.act('stand');
  const later = new Seat(new Store(store.storage));
  assert.ok(!later.playing);
  assert.equal(later.session.count, 1);
  assert.equal(later.balance, again.balance);
});

test('strona zamknięta w połowie ręki nie obniża stawki na następną', () => {
  const store = new Store(memory());
  store.set({ balance: 600, bet: 500 });
  deal(new Seat(store), '10♠ 7♥ 10♥ 10♦');
  const back = new Seat(new Store(store.storage));
  assert.deepEqual([back.balance, back.bet], [100, 500]);
  back.act('stand');
  assert.deepEqual([back.balance, back.bet], [1100, 500]);
});

test('niekompletny zapis nie blokuje stołu', () => {
  const store = new Store(memory()), seat = new Seat(store);
  seat.deal(stackedDeck('10♠ 9♥ 7♦ 10♦ 2♣'));
  const { round } = seat.round ? store.data : {};
  assert.ok(new Seat(new Store(store.storage)).playing, 'cała ręka wraca');
  for (const broken of [{ phase: 'play' }, { ...round, phase: 'taniec' }, { ...round, hands: [] }, { ...round, active: 3 }, { ...round, dealer: [] }, { ...round, deck: undefined }, 7, 'x', []]) {
    const again = sit({ balance: 400, round: broken });
    assert.equal(again.playing, false, JSON.stringify(broken).slice(0, 60));
    again.deal();
  }
  const odd = sit({ balance: 'dużo', bet: -5, played: null, tickets: {} });
  assert.deepEqual([odd.balance, odd.bet, odd.played, odd.tickets], [RULES.start, 50, 0, 0]);
});

test('uszkodzony zapis nie wywraca gry', () => {
  const storage = memory();
  storage.setItem('blackjack-save', '{oj');
  assert.equal(new Seat(new Store(storage)).balance, RULES.start);
  const blocked = new Store({ getItem() { throw new Error('nie wolno'); }, setItem() { throw new Error('nie wolno'); } });
  const seat = new Seat(blocked);
  seat.raise(10);
  assert.equal(seat.bet, 60);
});

test('zdrapka co 21 rozdań', () => {
  const seat = sit({ balance: 100000, bet: 10 });
  while (seat.played < TICKET_EVERY * 2) { seat.deal(); if (seat.round.phase === 'insurance') seat.insure(false); while (seat.playing) seat.act('stand'); }
  assert.equal(seat.tickets, 2);
  assert.equal(seat.session.count, 42);
});

test('zdrapki: ratunkowa jest tego samego dnia coraz mniejsza, a zwykła zawsze coś daje', () => {
  for (let i = 0; i < 500; i++) {
    assert.deepEqual([0, 1, 2, 3, 9].map((fallen) => ticket('rescue', { fallen, badges: 24 }).total), [...HELP, HELP[2], HELP[2]]);
    for (const badges of [0, 1, 9, 24]) {
      const { fields: [a, b, times], total } = ticket('bonus', { badges }), more = 1 + badges * BOOST;
      assert.equal(total, (a + b) * times);
      assert.ok(total >= 240 * more - 40 && total <= 6000 * more + 100 && total % 10 === 0, `${badges}: ${total}`);
    }
  }
});

test('zwykła zdrapka oddaje średnio więcej, niż przez 21 rozdań za maksa traci ktoś, kto gra na czuja', () => {
  // każda waga raz, więc to dokładna średnia, a nie losowanie; pola są od siebie niezależne
  const average = (badges) => {
    const all = Array.from({ length: 100 }, (_, i) => ticket('bonus', { badges, random: () => i }).fields), mean = (n) => all.reduce((sum, fields) => sum + fields[n], 0) / 100;
    return (mean(0) + mean(1)) * mean(2);
  };
  const cost = TICKET_EVERY * RULES.max * 0.052;
  assert.ok(average(0) > cost * 1.1 && average(0) < cost * 1.2, `${average(0)} wobec ${cost}`);
  assert.ok(Math.abs(average(24) / average(0) - (1 + 24 * BOOST)) < 0.02, 'odznaki ją powiększają');
});

test('ocena sesji: umiejętność oddzielona od szczęścia', () => {
  const note = (grade, loss = 0) => ({ grade, loss });
  const good = new Session();
  for (let i = 0; i < 10; i++) good.add({ bet: 100, net: -100, hands: [{ result: 'lose' }], dealer: '', notes: [note('good')] });
  assert.equal(good.grade, 'S', 'pech nie psuje oceny');
  assert.equal(good.streak, -10);
  assert.ok(good.luck < -990);
  const lucky = new Session();
  for (let i = 0; i < 10; i++) lucky.add({ bet: 100, net: 100, hands: [{ result: 'win' }], dealer: '', notes: [note('blunder', 0.3)] });
  assert.equal(lucky.grade, 'E', 'fart jej nie poprawia');
  assert.equal(Math.round(lucky.cost), 300);
  assert.ok(lucky.luck > 1250);
  assert.equal(lucky.mistakes.length, 10);
  assert.equal(new Session().grade, null);
  const copy = new Session(JSON.parse(JSON.stringify(lucky)));
  assert.equal(copy.grade, 'E');
});

test('długa sesja nie puchnie w zapisie', () => {
  const session = new Session();
  for (let i = 0; i < 3000; i++) session.add({ bet: 10, net: 10, hands: [{ result: 'win' }], dealer: '', notes: [] });
  assert.equal(session.count, 3000);
  assert.ok(session.hands.length <= 120 && session.curve.length <= 401);
  assert.equal(session.curve.at(-1), 30000);
});
