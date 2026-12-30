/* Zasady ruletki, bakarata i hold'emu: wypłaty, dobieranie, układy i to, że szanse liczone w grze są prawdziwe. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { random } from '../js/art/room.js';
import { chances, deck as shoe, draws, play, SPOTS as SIDES, stacked } from '../js/game/baccarat/round.js';
import { cards, spell } from '../js/game/deck.js';
import { QUALIFY, hand } from '../js/game/holdem/hands.js';
import { EDGE, outlook } from '../js/game/holdem/odds.js';
import { Round, deck, stacked as pack } from '../js/game/holdem/round.js';
import { SPOTS, WHEEL, colorOf, outlook as cover, settle } from '../js/game/roulette/wheel.js';

const near = (a, b, eps, note) => assert.ok(Math.abs(a - b) < eps, `${note}: ${a} zamiast ${b}`);

test('ruletka: każde pole oddaje średnio 36 z 37 monet', () => {
  assert.deepEqual([...WHEEL].sort((a, b) => a - b), Array.from({ length: 37 }, (_, i) => i));
  assert.equal(Object.keys(SPOTS).length, 157);
  for (const spot of Object.keys(SPOTS)) {
    const back = WHEEL.reduce((sum, number) => sum + settle({ [spot]: 10 }, number).pay, 0);
    assert.equal(back, 360, spot);
  }
  assert.equal(WHEEL.filter((n) => colorOf(n) === 'red').length, 18);
});

test('ruletka: kilka zakładów naraz', () => {
  const bets = { n17: 10, red: 50, 'dozen-2': 20, 'corner-16-17-19-20': 10 };
  assert.deepEqual(settle(bets, 17), { won: ['n17', 'dozen-2', 'corner-16-17-19-20'], pay: 360 + 60 + 90 });
  assert.deepEqual(settle(bets, 0), { won: [], pay: 0 });
  assert.deepEqual(settle(bets, 32), { won: ['red'], pay: 100 });
  const { total, covered, winning } = cover({ red: 50, black: 50 });
  assert.deepEqual([total, covered, winning], [100, 36, 0], 'czerwone i czarne naraz niczego nie dają');
});

test('bakarat: kiedy dobiera bank', () => {
  const table = { 0: '0123456789', 1: '0123456789', 2: '0123456789', 3: '012345679', 4: '234567', 5: '4567', 6: '67', 7: '' };
  for (const [bank, list] of Object.entries(table)) for (let third = 0; third < 10; third++) assert.equal(draws(Number(bank), third), list.includes(String(third)), `bank ${bank}, trzecia gracza ${third}`);
  for (let bank = 0; bank < 8; bank++) assert.equal(draws(bank, null), bank <= 5);
});

test('bakarat: całe rozdania', () => {
  const show = (text) => { const { player, banker, winner, natural } = play(stacked(text)); return [player.length, banker.length, winner, natural]; };
  assert.deepEqual(show('9♠ 7♥ K♦ K♣'), [2, 2, 'player', true]);
  assert.deepEqual(show('2♠ 7♥ 3♦ K♣ 4♥'), [3, 2, 'player', false]);
  assert.deepEqual(show('2♠ 3♥ K♦ K♣ 8♥'), [3, 2, 'banker', false], 'bank z trójką nie dobiera tylko do ósemki');
  assert.deepEqual(show('6♠ 5♥ K♦ K♣ A♥'), [2, 3, 'tie', false]);
});

test('bakarat: szanse podpowiedzi zgadzają się z losowaniem', () => {
  const start = chances({ player: [], banker: [] });
  for (const side of ['player', 'banker', 'tie']) near(start[side], SIDES[side].chance, 1e-5, side);
  const luck = random(5), seen = { player: 0, banker: 0, tie: 0 }, runs = 20000;
  for (let i = 0; i < runs; i++) seen[play(shoe((n) => Math.floor(luck() * n))).winner]++;
  for (const side of ['player', 'banker', 'tie']) near(seen[side] / runs, SIDES[side].chance, 0.012, side);
});

test("hold'em: układy i ich kolejność", () => {
  const list = [
    ['high', 'A♠ J♥ 9♦ 7♣ 5♠ 3♥ 2♦'], ['pair', '4♠ 4♥ 9♦ 7♣ 5♠ K♥ 2♦'], ['twoPair', 'A♠ A♥ 9♦ 9♣ 5♠ 5♥ 2♦'], ['trips', '8♠ 8♥ 8♦ 7♣ 5♠ K♥ 2♦'],
    ['straight', 'A♠ 2♥ 3♦ 4♣ 5♠ K♥ K♦'], ['flush', 'A♠ J♠ 9♠ 7♠ 5♠ 3♥ 2♦'], ['full', '8♠ 8♥ 8♦ 7♣ 7♠ 7♥ 2♦'], ['quads', '8♠ 8♥ 8♦ 8♣ 7♠ 7♥ 7♦'],
    ['straightFlush', 'A♠ 2♠ 3♠ 4♠ 5♠ K♥ K♦'], ['royal', 'A♠ K♠ Q♠ J♠ 10♠ 9♠ 8♠'],
  ].map(([name, text]) => [name, hand(cards(text))]);
  for (const [name, { name: found }] of list) assert.equal(found, name);
  for (let i = 1; i < list.length; i++) assert.ok(list[i][1].value > list[i - 1][1].value, list[i][0]);
  assert.equal(spell(hand(cards('A♠ A♥ 9♦ 9♣ 5♠ 5♥ 2♦')).cards), 'A♠ A♥ 9♦ 9♣');
  assert.ok(hand(cards('4♠ 4♥ 9♦ 7♣ 5♠')).value >= QUALIFY && hand(cards('3♠ 3♥ A♦ K♣ 5♠')).value < QUALIFY, 'krupier gra od pary czwórek');
});

test("hold'em: wypłaty, a krupier bez pary czwórek oddaje CALL", () => {
  // kolejność: dwie gracza, dwie krupiera, pięć wspólnych
  const net = (text, move = 'go') => { const round = new Round({ ante: 100, deck: pack(text) }); round.start(); round[move](); return [round.result, round.net]; };
  assert.deepEqual(net('A♠ A♥ K♦ K♣ 2♠ 7♥ 9♦ J♣ 4♠'), ['win', 300]);
  assert.deepEqual(net('K♦ K♣ A♠ A♥ 2♠ 7♥ 9♦ J♣ 4♠'), ['lose', -300]);
  assert.deepEqual(net('A♠ 3♥ K♦ Q♣ 2♠ 7♥ 9♦ J♣ 5♠'), ['idle', 100]);
  assert.deepEqual(net('A♠ 3♠ K♦ K♣ 2♠ 7♠ 9♠ J♣ 5♥'), ['win', 400], 'kolor płaci 2 do 1');
  assert.deepEqual(net('2♥ 3♣ 4♦ 5♣ A♠ A♥ K♦ K♠ Q♣'), ['push', 0]);
  assert.deepEqual(net('2♥ 3♣ 4♦ 5♣ A♠ A♥ K♦ K♠ Q♣', 'fold'), ['fold', -100]);
});

test("hold'em: gra według podpowiedzi kosztuje tyle, ile mówi ściąga", () => {
  const luck = random(11), runs = 120;
  let sum = 0;
  for (let i = 0; i < runs; i++) {
    const round = new Round({ ante: 1, deck: deck((n) => Math.floor(luck() * n)) });
    round.start();
    const { ev, win, tie, lose } = outlook(round.mine, round.board);
    near(win + tie + lose, 1, 1e-9, 'szanse sumują się do jednego');
    sum += Math.max(ev, -1);
  }
  near(sum / runs, -EDGE, 0.35, 'średni wynik na ante');
});
