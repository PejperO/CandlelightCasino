/* Kości: szanse policzone wprost ze wszystkich rzutów, runda na kilka rzutów i to, co wolno w jej trakcie. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Store, memory } from '../js/core/store.js';
import { tip, verdict } from '../js/game/craps/coach.js';
import { EDGE, POINTS, SPOTS, TOP, settle, staged, ways } from '../js/game/craps/dice.js';
import { House } from '../js/game/house.js';
import { GOALS } from '../js/game/ledger.js';
import { find } from '../js/i18n/index.js';
import { Stage, calm, sit } from './stage.js';

const open = (save = {}) => { const store = new Store(memory()); store.set({ balance: 1000, bar: {}, ...save }); return new House(store); };
const SUMS = [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].map((b) => a + b)), BET = 60;
/** Ile wychodzi średnio z jednego zakładu, gdy obejdzie się wszystkie drogi. */
function worth(spot, point = null) {
  const net = ({ gains, lost }) => (gains[spot] || 0) / 6 - (lost.length ? BET : 0), at = (from, sum) => net(settle({ [spot]: BET }, from, sum));
  const duel = (n) => { const win = ways(n) / (ways(n) + 6); return win * at(n, n) + (1 - win) * at(n, 7); };
  if (point) return duel(point) / BET;
  return SUMS.reduce((sum, roll) => sum + (settle({ [spot]: BET }, null, roll).over || spot === 'field' ? at(null, roll) : duel(roll)), 0) / SUMS.length / BET;
}

test('marża każdego zakładu jest taka, jak pisze ściąga', () => {
  const near = (a, b, note) => assert.ok(Math.abs(a - b) < 1e-9, `${note}: ${a} zamiast ${b}`);
  for (const spot of ['pass', 'dont', 'field']) near(-worth(spot), EDGE[spot], spot);
  for (const n of POINTS) { near(-worth(`n${n}`, n), EDGE[`n${n}`], `numer ${n}`); near(worth('odds', n), 0, `dokładka przy ${n}`); }
  assert.deepEqual(Object.keys(EDGE).sort(), [...SPOTS].sort());
  assert.deepEqual([staged('4-2'), staged('7'), staged(2), staged(12)], [[4, 2], [3, 4], [1, 1], [6, 6]]);
});

test('runda: punkt, dokładka, numer płacący po drodze i wygrana', () => {
  const house = open(), { guest } = house, seat = house.seat('craps');
  assert.equal(seat.place('n6', 10), 0, 'numery czekają na punkt');
  assert.equal(seat.place('odds', 10), 0);
  seat.place('field', 10);
  assert.ok(!seat.armed, 'bez linii się nie rzuca');
  seat.clear();
  seat.place('pass', 100);
  seat.play([4, 4]);
  assert.deepEqual([seat.point, guest.balance, guest.played], [8, 900, 0]);
  assert.equal(seat.place('pass', 100), 0, 'linia jest zamknięta');
  assert.equal(seat.place('odds', 500), TOP * 100, 'dokładka to najwyżej trzy linie');
  seat.place('n6', 10);
  const twin = new House(guest.store).seat('craps'); // karta zamknięta w pół rundy
  assert.deepEqual([twin.point, twin.bets, twin.balance], [8, { pass: 100, odds: 300, n6: 10 }, 900]);
  twin.play([5, 1]);
  assert.deepEqual([twin.last.gain, twin.crumbs, twin.balance], [11, 4, 601], '7 za 6 od dziesięciu to 11 i cztery szóste');
  twin.play([6, 2]);
  assert.deepEqual([twin.playing, twin.last.net, twin.balance, twin.guest.played], [false, 100 + 360 + 11, 1471, 1]);
  assert.deepEqual([twin.bets, twin.before], [{}, { pass: 100 }]);
  assert.ok(twin.guest.ledger.badges.point && !twin.guest.ledger.badges.hardway);
});

test('siódemka zmiata wszystko, przeciw niej można też grać, a powtórka pamięta obie fazy', () => {
  const house = open(), seat = house.seat('craps');
  seat.place('pass', 10);
  seat.play([2, 2]);
  seat.place('odds', 30);
  seat.place('n8', 20);
  seat.play([3, 4]);
  assert.deepEqual([seat.balance, seat.last.net, seat.last.lost.length], [940, -60, 3]);
  assert.deepEqual(seat.repeat(), [['pass', 10]]);
  seat.play([3, 3]);
  assert.deepEqual(Object.fromEntries(seat.repeat()), { odds: 30, n8: 20 });
  seat.undo();
  assert.deepEqual(seat.bets, { pass: 10 });
  seat.play([5, 2]);
  seat.place('dont', 50);
  seat.play([6, 6]);
  assert.equal(seat.last.net, 0, 'dwie szóstki oddają zakład przeciw');
  seat.place('dont', 50);
  seat.play([1, 1]);
  assert.equal(seat.last.net, 50);
  assert.ok(house.guest.ledger.badges.snake);
});

test('odznaki za punkty z rzędu i za granie przeciw', () => {
  const house = open({ balance: 90000 }), seat = house.seat('craps'), shoot = (spot, ...rolls) => { seat.place(spot, 10); for (const roll of rolls) seat.play(staged(roll)); };
  for (let i = 0; i < GOALS.hattrick - 1; i++) shoot('pass', 8, 8);
  shoot('pass', 11); // pierwszy rzut nie przerywa passy punktów
  assert.ok(!house.guest.ledger.badges.hattrick);
  shoot('pass', 6, 6);
  assert.ok(house.guest.ledger.badges.hattrick);
  for (let i = 0; i < GOALS.behind; i++) shoot('dont', 5, 7);
  assert.ok(house.guest.ledger.badges.behind);
  shoot('pass', 4, ...Array(GOALS.golden - 2).fill(5), 7);
  assert.ok(house.guest.ledger.badges.golden);
});

test('Bolec zawsze ma co powiedzieć o tym, co leży i co wypadło', () => {
  const house = open({ balance: 90000 }), seat = house.seat('craps'), known = ({ topic }) => assert.ok(Array.isArray(find(`say.${topic}`)), topic);
  for (const line of ['pass', 'dont']) {
    for (const first of [2, 3, 4, 5, 6, 7, 8, 11, 12]) {
      seat.place(line, 10);
      known(tip(seat));
      seat.play(staged(first));
      if (seat.playing) { known(tip(seat)); if (line === 'pass') { seat.place('odds', 30); known(tip(seat)); } seat.place('n4', 10); known(tip(seat)); seat.play(staged(first % 2 ? 7 : first)); }
      for (const luck of [0, 0.99]) known(verdict(seat, () => luck));
    }
  }
});

test('przy stole: rzut, punkt, dokładka i przerwana runda, która czeka', async () => {
  const stage = await sit('craps', ['5-3', '3-3', '6-2'], { hints: true }), { guest } = stage.game;
  stage.press('pass');
  await stage.run(0.6);
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'point');
  assert.deepEqual([stage.scene.point, guest.balance], [8, 990]);
  stage.press('odds');
  stage.press('n6');
  await stage.run(0.6);
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'point');
  assert.deepEqual([stage.scene.shown, guest.balance], [981, 981], 'szóstka zapłaciła w trakcie');
  stage.reload('craps');
  await stage.until(({ phase }) => phase === 'point');
  assert.deepEqual([stage.scene.point, stage.scene.laid], [8, { pass: 10, odds: 10, n6: 10 }]);
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'bet');
  await stage.until(calm);
  assert.equal(stage.scene.shown, stage.game.guest.balance);
  assert.ok(stage.game.guest.balance > 1000);
});
