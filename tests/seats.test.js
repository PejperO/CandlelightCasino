/* Miejsca przy stołach i wspólny portfel: stawki, wypłaty, zapis i to, co z niego wraca. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Store, memory } from '../js/core/store.js';
import { stacked as shoe } from '../js/game/baccarat/round.js';
import { staged as reels } from '../js/game/bandit/reels.js';
import { RULES } from '../js/game/blackjack/round.js';
import { stackedDeck } from '../js/game/deck.js';
import { START, TICKET_EVERY } from '../js/game/guest.js';
import { staged as spin } from '../js/game/fortune/wheel.js';
import { stacked as pack } from '../js/game/holdem/round.js';
import { House } from '../js/game/house.js';
import { GAMES } from '../js/game/ledger.js';
import { BREAK, FEE } from '../js/game/seat.js';
import { Session } from '../js/game/session.js';
import { BOOST, HELP, ticket } from '../js/game/ticket.js';

const open = (data = {}) => { const store = new Store(memory()); store.set(data); return new House(store); };
/** Strona wczytana od nowa. */
const again = ({ guest: { store } }) => new House(new Store(store.storage));
const table = (game, state) => ({ tables: { [game]: state } });

test('wszystkie gry wydają te same monety', () => {
  const house = open(), { guest } = house;
  const bj = house.seat('blackjack');
  bj.deal(stackedDeck('10♠ 9♥ 10♦ 8♦'));
  bj.act('stand');
  assert.equal(guest.balance, 1050);
  const wheel = house.seat('roulette');
  wheel.place('n17', 10);
  wheel.play(17);
  assert.equal(guest.balance, 1400);
  const bank = house.seat('baccarat');
  bank.place('player', 100);
  bank.play(shoe('9♠ 7♥ K♦ K♣'));
  assert.equal(guest.balance, 1500);
  const poker = house.seat('holdem');
  poker.deal(pack('A♠ A♥ K♦ K♣ 2♠ 7♥ 9♦ J♣ 4♠'));
  assert.equal(guest.balance, 1450);
  poker.act('call');
  assert.equal(guest.balance, 1650);
  const thief = house.seat('bandit');
  thief.play(reels('goblet'));
  assert.equal(thief.last.pay, thief.last.times * 50);
  const luck = house.seat('fortune');
  luck.place('n5', 10);
  luck.play(spin('n5'));
  const shooter = house.seat('craps');
  shooter.place('pass', 10);
  shooter.play([6, 5]);
  assert.deepEqual([guest.played, guest.ledger.hands, guest.ledger.net], [7, 7, 650 + thief.last.net + 60]);
  assert.deepEqual(GAMES.map((game) => guest.ledger.games[game].net), [50, 350, 100, 150, thief.last.net, 50, 10]);
  assert.ok(guest.ledger.badges.tour, 'odznaka za wszystkie gry');
  assert.equal(again(house).guest.balance, guest.balance);
});

test('blackjack: double, split i ubezpieczenie tylko wtedy, gdy na nie stać', () => {
  const sit = (balance, text) => { const seat = open({ balance, ...table('blackjack', { bet: 100 }) }).seat('blackjack'); seat.deal(stackedDeck(text)); return seat; };
  const rich = sit(300, '8♠ 6♥ 8♦ 10♦ 10♥ 10♠ K♣');
  rich.act('split');
  assert.equal(rich.balance, 100);
  rich.act('stand');
  rich.act('stand');
  assert.equal(rich.balance, 500);
  const poor = sit(100, '8♠ 6♥ 8♦ 10♦');
  assert.deepEqual(poor.options(), { hit: true, stand: true, double: false, split: false });
  assert.ok(!('split' in poor.advice.moves), 'rada też tego nie proponuje');
  assert.equal(sit(100, '8♠ A♥ 8♦ 10♦').round.phase, 'done', 'kasyno nie pyta o ubezpieczenie, gdy nie ma za co');
  const able = sit(150, '8♠ A♥ 8♦ 10♦');
  able.insure(true);
  assert.equal(able.balance, 150);
});

test("stawka trzyma się limitów stołu i portfela, a w hold'emie zostaje na CALL", () => {
  const seat = open({ balance: 1000 }).seat('blackjack');
  seat.raise(5000);
  assert.equal(seat.bet, 500);
  assert.ok(!seat.raise(10));
  seat.clearBet();
  assert.equal(seat.bet, 10);
  const poker = open({ balance: 100 }).seat('holdem');
  poker.raise(500);
  assert.equal(poker.bet, 30, 'ante i dwa razy tyle na CALL');
  assert.ok(open({ balance: 20 }).seat('holdem').broke, 'na jedno ante i CALL już nie starcza');
});

test('ruletka: żetony na polach, limity, cofanie, podwajanie i powtórka', () => {
  const seat = open({ balance: 600 }).seat('roulette');
  assert.equal(seat.place('n17', 500), 100, 'na jednym numerze najwyżej 100');
  assert.equal(seat.place('red', 500), 500);
  assert.equal(seat.place('black', 10), 0, 'więcej nie ma w portfelu');
  assert.deepEqual(seat.undo(), [['red', 500]]);
  seat.place('red', 50);
  assert.equal(seat.doubles, false, 'podwoić się nie da, bo numer ma już najwyższą stawkę');
  seat.play(0);
  assert.deepEqual([seat.balance, seat.total, seat.board], [450, 0, [0]]);
  seat.repeat();
  assert.deepEqual(seat.bets, { n17: 100, red: 50 });
  seat.play(17);
  assert.equal(seat.balance, 450 - 150 + 3600);
});

test('bakarat: remis oddaje zakłady, a prowizja banku nie gubi połówek', () => {
  const seat = open({ balance: 1000 }).seat('baccarat'), bank = 'K♠ 9♥ K♦ K♣', tie = '9♠ 9♥ K♦ K♣';
  seat.place('banker', 10);
  seat.play(shoe(bank));
  assert.equal(seat.balance, 1010, 'z dziesiątki prowizja to pół monety');
  seat.repeat();
  seat.play(shoe(bank));
  assert.equal(seat.balance, 1019, 'druga połówka schodzi przy następnej wygranej');
  seat.place('player', 50);
  seat.place('tie', 10);
  seat.play(shoe(tie));
  assert.equal(seat.balance, 1099);
});

test('przerwane rozdanie wraca z zapisu, a drugi stół może wtedy grać dalej', () => {
  const house = open();
  house.seat('blackjack').deal(stackedDeck('2♠ 9♥ 3♦ 8♦ 5♣ K♣'));
  house.seat('blackjack').act('hit');
  house.seat('holdem').deal(pack('A♠ A♥ K♦ K♣ 2♠ 7♥ 9♦ J♣ 4♠'));
  const back = again(house), bj = back.seat('blackjack'), poker = back.seat('holdem');
  assert.equal(back.held(), 'blackjack');
  assert.ok(bj.playing && poker.playing);
  assert.equal(bj.notes.length, 1);
  assert.equal(poker.advice.best, 'call');
  poker.act('call');
  bj.act('stand');
  assert.equal(back.held(), null);
  assert.equal(again(back).guest.balance, back.guest.balance);
});

test('żetony położone na suknie czekają po odświeżeniu, a monety schodzą dopiero z rzutem', () => {
  const house = open(), seat = house.seat('roulette');
  seat.place('red', 50);
  const back = again(house).seat('roulette');
  assert.deepEqual([back.bets, back.balance], [{ red: 50 }, 1000]);
  const poorer = again(house);
  poorer.guest.balance = 20;
  poorer.seat('roulette').fit();
  assert.deepEqual(poorer.seat('roulette').bets, {}, 'na co nie stać, to schodzi ze stołu');
});

test('po długiej przerwie zaczyna się nowe posiedzenie, ale przerwane rozdanie czeka', () => {
  const house = open(), seat = house.seat('blackjack');
  seat.deal(stackedDeck('10♠ 9♥ 10♦ 8♦'));
  seat.act('stand');
  assert.equal(again(house).seat('blackjack').session.count, 1);
  house.guest.store.data.tables.blackjack.last -= BREAK + 1000;
  house.guest.store.set({});
  assert.ok(seat.rested);
  assert.equal(again(house).seat('blackjack').session.count, 0);
  assert.equal(again(house).guest.balance, 1050, 'monety zostają');
});

test('druga karta z grą: widać, że zapis jest świeższy', () => {
  const first = open(), second = again(first);
  second.seat('roulette').place('red', 10);
  second.seat('roulette').play(1);
  assert.ok(first.guest.store.stale && !second.guest.store.stale);
  assert.equal(again(first).guest.balance, 1010);
  const blocked = new Store({ getItem() { throw new Error('nie wolno'); }, setItem() { throw new Error('nie wolno'); } });
  blocked.set({ a: 1 });
  assert.ok(!blocked.stale && blocked.get('a') === 1, 'bez pamięci gra działa, tylko nic nie pamięta');
});

const CARD = { rank: '10', suit: 'spade' }, BJ = { phase: 'play', bet: 50, dealer: [CARD, CARD], deck: [CARD], hands: [{ cards: [CARD, CARD], bet: 50 }], active: 0 };
const POKER = { phase: 'play', ante: 50, mine: [CARD, CARD], house: [CARD, CARD], board: [CARD, CARD, CARD], deck: [CARD, CARD] };

test('uszkodzony zapis nigdy nie blokuje stołu', () => {
  const junk = [
    { balance: 'dużo' }, { balance: -5 }, { balance: 100.5 }, { balance: null }, { played: 'x', tickets: {} }, { tables: 5 }, { ledger: 7 }, { ledger: { badges: 5, curve: ['x'], games: 3, checks: { zero: 'x' } } }, { wardrobe: 5 }, { scratch: 5 },
    table('blackjack', 7), table('blackjack', { bet: 'x', notes: 5, session: [1], round: { ...BJ, phase: 'taniec' } }), table('blackjack', { round: { ...BJ, hands: [] } }), table('blackjack', { round: { ...BJ, dealer: [1, 2] } }), table('blackjack', { round: { ...BJ, active: 3 } }),
    table('blackjack', { session: { count: 2, hands: [{}], curve: null } }), table('roulette', { bets: { n99: 10, red: -5, n17: 'x', black: 1e9 }, before: 3, board: [99, 'x', 5], chip: -1 }),
    table('baccarat', { bets: 'x', board: ['bank', 'tie'], owed: 7 }), table('holdem', { round: { ...POKER, board: [CARD] } }), table('holdem', { round: { ...POKER, deck: [] } }), table('holdem', { round: { ...POKER, ante: 'x' } }),
  ];
  for (const data of junk) {
    const house = open(data), note = JSON.stringify(data).slice(0, 90), { guest } = house;
    assert.ok(Number.isInteger(guest.balance) && guest.balance >= 0, note);
    guest.balance = 1000;
    const bj = house.seat('blackjack'), wheel = house.seat('roulette'), bank = house.seat('baccarat'), poker = house.seat('holdem');
    if (!bj.playing) bj.deal(stackedDeck('10♠ 9♥ 10♦ 8♦'));
    bj.act('stand');
    wheel.place('red', 10);
    wheel.play();
    bank.place('player', 10);
    bank.play();
    if (!poker.playing) poker.deal();
    poker.act('call');
    for (const seat of [bj, wheel, bank, poker]) assert.ok(Number.isInteger(seat.session.count) && Number.isInteger(seat.session.net) && seat.session.count > 0, note);
    assert.ok(Number.isInteger(guest.balance), note);
  }
  const storage = memory();
  storage.setItem('casino-save', '{oj');
  assert.equal(new House(new Store(storage)).guest.balance, START);
  assert.equal(RULES.hands, 4);
});

test('zdrapka co 21 rozdań, wszystko jedno przy którym stole', () => {
  const { guest, ...house } = open({ balance: 100000 }), wheel = new House(guest.store).seat('roulette');
  for (let i = 0; i < TICKET_EVERY * 2; i++) { wheel.place('red', 10); wheel.play(i % 37); }
  assert.equal(wheel.guest.tickets, 2);
  assert.ok(house);
});

test('zdrapki: ratunkowa jest tego samego dnia coraz mniejsza, a zwykła zawsze coś daje', () => {
  for (let i = 0; i < 300; i++) {
    assert.deepEqual([0, 1, 2, 3, 9].map((fallen) => ticket('rescue', { fallen }).total), [...HELP, HELP[2], HELP[2]]);
    for (const badges of [0, 9, 36]) {
      const { fields: [a, b, times], total } = ticket('bonus', { badges }), more = 1 + badges * BOOST;
      assert.equal(total, (a + b) * times);
      assert.ok(total >= 240 * more - 40 && total <= 6000 * more + 100 && total % 10 === 0, `${badges}: ${total}`);
    }
  }
});

test('ocena posiedzenia: umiejętność oddzielona od szczęścia', () => {
  const play = (net, note) => { const session = new Session(); for (let i = 0; i < 10; i++) session.add({ bet: 100, net, due: -0.4, notes: note ? [note] : [] }); return session; };
  const unlucky = play(-100, { grade: 'good', loss: 0 }), lucky = play(100, { grade: 'blunder', loss: 0.3 }), chance = play(100);
  assert.deepEqual([unlucky.grade, lucky.grade, chance.grade], ['S', 'E', null], 'pech nie psuje oceny, a fart jej nie poprawia');
  assert.ok(unlucky.luck < -990 && lucky.luck > 1250);
  assert.deepEqual([unlucky.fortune, chance.fortune, play(0).fortune], ['unlucky', 'lucky', 'even']);
  assert.equal(new Session(JSON.parse(JSON.stringify(lucky))).grade, 'E');
  const long = new Session();
  for (let i = 0; i < 3000; i++) long.add({ bet: 10, net: 10, due: 0, notes: [] });
  assert.ok(long.count === 3000 && long.hands.length <= 120 && long.curve.length <= 401, 'długie posiedzenie nie puchnie w zapisie');
});

test('drugi komplet stołów: tylko wyższa stawka, ten sam portfel i te same zasady', () => {
  const house = open({ balance: 5000 }), deep = house.seat('blackjack', 'deep'), usual = house.seat('blackjack');
  assert.deepEqual([deep.min, deep.max, deep.bet], [FEE, Infinity, FEE]);
  deep.raise(Infinity);
  assert.equal(deep.bet, 5000);
  deep.deal(stackedDeck('10♠ 9♥ 10♦ 8♦'));
  assert.ok(!usual.playing && house.held() === null && house.held('deep') === 'blackjack');
  deep.act('stand');
  assert.deepEqual([house.guest.balance, usual.balance, usual.session.count, house.guest.played], [10000, 10000, 0, 0]);
  const wheel = house.seat('roulette', 'deep');
  assert.equal(wheel.place('n17', 3000), 3000, 'na numerze też bez górnej granicy');
  assert.ok(open({ balance: 999 }).seat('baccarat', 'deep').broke);
});
