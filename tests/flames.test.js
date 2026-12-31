/* Gra, której nie ma w sali: mnożniki, nagroda i to, co zostaje po przerwaniu. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cards } from '../js/game/deck.js';
import { EDGE, Round, chances, staged } from '../js/game/flames/flames.js';
import { calm, play, sit } from './stage.js';

test('każda odpowiedź oddaje średnio 99%, a równa karta przegrywa', () => {
  for (const text of ['A♠', '2♥', '8♦', '8♦ K♣', 'K♠ 3♥ 10♦ 9♦ Q♣']) {
    const { up, down } = chances(cards(text));
    for (const { chance, times } of [up, down]) if (times) assert.ok(Math.abs(chance * times - (1 - EDGE)) < 1e-9 && times > 1, text);
  }
  assert.deepEqual([chances(cards('A♠')).up.times, chances(cards('8♠')).up.chance], [0, 24 / 51]);
  for (const [deck, way, hit] of [['8♠ 9♠', 'up', true], ['8♠ 9♠', 'down', false], ['8♠ 8♥', 'up', false], ['8♠ 8♥', 'down', false]]) {
    const round = new Round({ bet: 1000, deck: staged(deck) });
    round.start();
    assert.equal(round.guess(way)[0].hit, hit, `${deck} ${way}`);
  }
});

test('pięć trafień: nagroda rośnie, przerwane rozdanie wraca, a w teczce zostaje wynik', async () => {
  const stage = await sit('deep-flames', '5♠ 9♥ 3♦ J♣ 4♠ K♦', { balance: 20000, table: { bet: 2000 } }), { guest } = stage.game;
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'choose');
  assert.ok(!stage.can('take'), 'nie ma jeszcze czego zabrać');
  await play(stage, 'up', 'down');
  const { pot } = stage.seat.round;
  assert.equal(pot, Math.floor(Math.floor(2000 * 0.99 * 51 / 36) * 0.99 * 50 / 27));
  stage.reload('deep-flames');
  await stage.until(({ phase }) => phase === 'choose');
  assert.deepEqual([stage.seat.round.pot, stage.scene.sigil.flames, stage.scene.counted], [pot, 2, pot]);
  await play(stage, 'up', 'down', 'up');
  await stage.until(calm);
  const { balance, ledger } = stage.game.guest;
  assert.ok(balance > 20000 + pot);
  assert.deepEqual([stage.scene.shown, ledger.games.flames.hands, ledger.games.flames.net], [balance, 1, balance - 20000]);
  assert.equal(guest.played, 0, 'nie liczy się do zdrapek');
});

test('gra się na posadzce, a nie przy stole, więc sukno ze sklepiku niczego tu nie zmienia', async () => {
  // po kolei, bo wystrój jest jeden na całą grę
  const room = async (game, vault) => (await sit(game, [], { balance: 200000, wardrobe: { owned: ['vault.runes'], worn: { vault } } })).scene.rooms.glow[1].px;
  for (const [game, same] of [['deep-flames', true], ['deep-bandit', true], ['deep-blackjack', false]]) assert.equal(Buffer.compare(await room(game, 'gloom'), await room(game, 'runes')) === 0, same, game);
});

test('zabrana nagroda jest nagrodą, a pudło zabiera wszystko', async () => {
  const stage = await sit('deep-flames', ['5♠ 9♥', '5♠ 9♥ 2♦'], { balance: 20000 }), { guest } = stage.game;
  await play(stage, 'deal', 'up', 'take');
  const won = guest.balance;
  assert.equal(won, 20000 - 1000 + Math.floor(1000 * 0.99 * 51 / 36));
  await play(stage, 'deal', 'up', 'up');
  assert.equal(guest.balance, won - 1000);
  assert.equal(stage.scene.sigil.flames, 0);
});
