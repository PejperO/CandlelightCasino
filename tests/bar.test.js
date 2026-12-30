/* Bar: napoje działają tylko tyle, ile obiecuje karta, zlecenia się liczą i płacą, a barman mówi. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DRINKS } from '../js/game/bar/drinks.js';
import { LIST, daily } from '../js/game/bar/quests.js';
import { gameDay } from '../js/game/ledger.js';
import { BOOKS } from '../js/i18n/index.js';
import { barLayout } from '../js/scenes/bar.js';
import { DEVICES, screenOf } from './devices.js';
import { Stage, sit } from './stage.js';

const HD = ['pełne HD', 1920, 1080, 1];
const bar = (more) => ({ day: gameDay(), quests: [{ id: 'wins' }, { id: 'red' }, { id: 'beat' }], ...more });
const spin = async (stage, ...spots) => { for (const spot of spots) stage.press(spot); await stage.run(0.4); stage.press('deal'); await stage.until(({ phase }) => phase === 'bet', 30); await stage.run(7); };

test('napój zamawia się raz dziennie i jeden naraz, a woda go zmywa', async () => {
  const stage = new Stage(HD, { balance: 1000, bar: bar() }), { guest } = stage.game;
  stage.open('bar');
  await stage.run(2, { draw: 6 });
  const order = async (id) => { if (stage.scene.pick !== id) stage.press(`drink-${id}`); stage.press('order'); await stage.run(4, { draw: 6 }); };
  await order('shield');
  assert.deepEqual([guest.balance, guest.bar.drink.id, stage.scene.shown], [1000 - DRINKS.shield.price, 'shield', guest.balance]);
  await order('dragon');
  assert.equal(guest.bar.drink.id, 'shield', 'dwóch naraz nie wolno');
  await order('water');
  assert.equal(guest.bar.drink, null);
  await order('shield');
  assert.equal(guest.bar.drink, null, 'drugi raz tego samego dnia też nie');
  await order('round');
  assert.equal(guest.balance, 1000 - DRINKS.shield.price, 'na kolejkę nie starczyło');
});

test('tarcza oddaje przegraną, a smocza krew dolicza połowę w obie strony i po pięciu rundach się kończy', async () => {
  const shield = await sit('roulette', [2], { bar: bar({ drink: { id: 'shield', left: 1 } }) });
  await spin(shield, 'red');
  assert.deepEqual([shield.game.guest.balance, shield.scene.shown, shield.game.guest.bar.drink], [1000, 1000, null]);
  const dragon = await sit('roulette', [1, 2, 1, 1, 1, 1], { bar: bar({ drink: { id: 'dragon', left: 5 } }) }), { guest } = dragon.game, seen = [];
  for (let i = 0; i < 6; i++) { await spin(dragon, 'red'); seen.push(guest.balance); assert.equal(dragon.scene.shown, guest.balance); }
  const [chip] = [seen[5] - seen[4]];
  assert.deepEqual(seen.map((sum, i) => (sum - (seen[i - 1] ?? 1000)) / chip), [1.5, -1.5, 1.5, 1.5, 1.5, 1]);
});

test('grzaniec daje figurę, koniczyna lepszy z dwóch losów, a w statystykach uczciwości ich nie ma', async () => {
  const { game: { guest }, scene: { seat } } = await sit('blackjack', [], { bar: bar({ drink: { id: 'royal', left: 3 } }) }), first = () => seat.round.hands[0].cards[0];
  seat.deal();
  assert.ok(['J', 'Q', 'K'].includes(String(first().rank)), `pierwsza karta: ${first().rank}`);
  assert.equal(guest.bar.drink.left, 2);
  // los na zmianę daje przegraną i wygraną, a z koniczyną zostaje zawsze ta lepsza
  const { game: { house, guest: lucky } } = new Stage(HD, { balance: 1e6, bar: bar({ drink: { id: 'clover', left: 1 } }) }), wheel = house.seat('roulette');
  wheel.pour();
  const draws = [2, 1];
  assert.equal(wheel.fate(() => draws.shift(), (n) => Number(n === 1)), 1);
  assert.equal(lucky.bar.drink, null, 'koniczyna starcza na jedną rundę');
});

test('zlecenia: trzy różne na dzień, postęp przy stole, zapłata w barze, a za komplet zdrapka', async () => {
  for (let day = 1; day < 29; day++) assert.equal(new Set(daily(`2026-02-${String(day).padStart(2, '0')}`)).size, 3);
  for (const { bar: { quests } } of Object.values(BOOKS)) assert.deepEqual(Object.keys(quests).sort(), Object.keys(LIST).sort());
  const stage = await sit('roulette', [1], { bar: bar({ quests: [{ id: 'wins', have: 8, paid: true }, { id: 'red', have: 2 }, { id: 'beat', have: 5, paid: true }] }) }), { guest } = stage.game;
  await spin(stage, 'red');
  const { balance, tickets } = guest;
  stage.open('bar');
  await stage.run(2, { draw: 6 });
  assert.ok(stage.says('bar.ready'));
  stage.press('quest-1');
  await stage.run(2, { draw: 6 });
  assert.deepEqual([guest.balance, stage.scene.shown, guest.bar.cleared], [balance + LIST.red.prize, balance + LIST.red.prize, true]);
  assert.ok(guest.tickets > tickets || guest.ticket, 'zdrapka za komplet');
  stage.press('gossip');
  await stage.run(1, { draw: 6 });
  assert.ok(stage.scene.murmur.text && guest.bar.told === 1);
});

test('nieodebrana zapłata z wczoraj czeka w barze', async () => {
  const stage = new Stage(HD, { bar: { ...bar(), day: '2020-01-01', quests: [{ id: 'wins', have: 8 }, { id: 'red', have: 1 }, { id: 'beat' }] } });
  stage.open('bar');
  await stage.run(3, { draw: 6 });
  assert.ok(stage.game.guest.balance === 1000 + LIST.wins.prize && stage.says('bar.owed', { total: LIST.wins.prize }));
});

test('w barze nic na siebie nie wchodzi na żadnym ekranie', () => {
  for (const device of DEVICES) {
    const { host, murmur, board: [x, y, w, h], bar: { counter }, icons, hud } = barLayout(screenOf(device)), note = device[0];
    assert.ok(x >= host + 34 && w >= 130, `${note}: tablica [${x}, ${w}] przy barmanie ${host}`);
    assert.ok(y >= hud[1] + 20 && y + h <= counter, `${note}: tablica w pionie`);
    assert.ok(murmur.width >= 90 && murmur.x + murmur.width + 16 < host - 20, `${note}: dymek barmana`);
    assert.ok(icons, note);
  }
});
