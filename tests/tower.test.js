/* Wieża: klucz, stawki na górze i droga tam i z powrotem. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stackedDeck } from '../js/game/deck.js';
import { KEY } from '../js/game/guest.js';
import { gameDay } from '../js/game/ledger.js';
import { LOFTY } from '../js/game/house.js';
import { hallLayout } from '../js/scenes/hall.js';
import { towerLayout } from '../js/scenes/tower.js';
import { DEVICES, screenOf } from './devices.js';
import { Stage } from './stage.js';

const visit = (more = {}) => ({ lang: 'pl', played: 40, seen: true, ledger: { visit: gameDay(), visits: 1, name: 'Ola' }, ...more });

test('klucz kupuje się raz, a na dole zostaje na grę', async () => {
  const poor = new Stage(DEVICES[0], visit({ balance: KEY.price + KEY.reserve - 10 })), rich = new Stage(DEVICES[0], visit({ balance: 42000 }));
  poor.start('hall');
  await poor.run(1);
  poor.press('tower');
  poor.draw();
  assert.ok(!poor.game.guest.unlock() && !poor.game.guest.key, 'bez zapasu na stawki drzwi zostają zamknięte');
  poor.press('offer-later');
  assert.ok(!poor.scene.covered && poor.scene.joker.text);
  rich.start('hall');
  await rich.run(1);
  rich.press('tower');
  rich.press('offer-buy');
  assert.deepEqual([rich.game.guest.balance, rich.game.guest.key, rich.game.guest.unlock()], [12000, true, false]);
  await rich.until(() => rich.name === 'glimpse', 6);
  await rich.until(() => rich.name === 'tower', 40);
  rich.press('exit');
  await rich.run(1);
  rich.press('tower');
  assert.equal(rich.name, 'tower', 'po schodach idzie się raz');
});

test('na wieży stawki zaczynają się tam, gdzie kończą się w sali, a zapis jest osobny', () => {
  const stage = new Stage(DEVICES[0], visit({ balance: 20000, key: true })), { house, guest } = stage.game;
  for (const name of LOFTY) {
    const [up, down] = [house.seat(name, 'tower'), house.seat(name)];
    assert.deepEqual([up.min, up.max, down.max], [500, 5000, 500], name);
  }
  const wheel = house.seat('roulette', 'tower');
  assert.deepEqual([wheel.cap('n7'), wheel.cap('red'), house.seat('roulette').cap('red')], [1000, 5000, 500]);
  const seat = house.seat('blackjack', 'tower');
  seat.deal(stackedDeck('10♠ 9♥ 6♦ 8♦'));
  assert.ok(guest.balance === 19500 && !house.seat('blackjack').playing);
  assert.equal(house.held(), null);
});

test('na wieży gra się jak w sali, a z pustą sakiewką Bolec odprowadza na dół', async () => {
  const stage = new Stage(DEVICES[0], visit({ balance: 1400, key: true, tables: { 'tower-blackjack': { bet: 1000, hints: true } } }));
  stage.start('tower-blackjack');
  await stage.run(1);
  assert.equal(stage.seat.bet, 1000);
  stage.decks.push('10♠ 9♥ 6♦ 8♦ K♣');
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'play');
  stage.press('hit');
  await stage.until(({ leaving }) => leaving, 12);
  assert.equal(stage.game.guest.balance, 400);
  assert.ok(stage.says('tower.broke'));
});

test('hold\'em na wieży chce trzech stawek, a komu ich brakuje, ten zostaje przy stołach obok', async () => {
  const stage = new Stage(DEVICES[0], visit({ balance: 1900, key: true }));
  stage.start('tower-holdem');
  await stage.run(1);
  assert.equal(stage.seat.bet, 500);
  stage.decks.push('7♠ 2♥ K♦ K♣ 3♠ 8♥ 9♦ J♣ 4♠');
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'play');
  stage.press('fold');
  await stage.until(({ leaving }) => leaving, 12);
  assert.ok(stage.game.guest.balance === 1400 && stage.says('tower.thin'));
  await stage.until(() => stage.name === 'tower', 6);
  stage.press('tower-holdem');
  assert.ok(stage.name === 'tower' && /1\D?500/.test(stage.scene.whisper), stage.scene.whisper);
});

test('na wieży wszystko mieści się na ekranie, a na schody łatwo trafić', () => {
  for (const device of DEVICES) {
    const { tower: stairs, torches: [torch], tables: { baccarat }, stands: { bandit } } = hallLayout(screenOf(device));
    assert.ok(stairs.w >= 32 && baccarat.y >= 70 && stairs.x > bandit.x + 26 && stairs.x + stairs.w < baccarat.cx - 14, `${device[0]}: schody`);
    assert.ok(torch[0] + 11 < stairs.x, `${device[0]}: pochodnia nie wisi na schodach`);
    const { w, h, tables, seats, leave } = towerLayout(screenOf(device));
    for (const [name, box] of Object.entries(tables)) assert.ok(box.x >= 0 && box.x + box.w <= w && box.y + 40 <= h, `${device[0]}: ${name}`);
    for (const { x, table } of seats) assert.ok(x > 4 && x < w - 4 && tables[table], `${device[0]}: gość przy ${table}`);
    assert.ok(leave[1] + leave[3] <= h, device[0]);
  }
});
