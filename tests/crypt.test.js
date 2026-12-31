/* Miejsce, o którym w sali się nie mówi. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gameDay } from '../js/game/ledger.js';
import { FEE } from '../js/game/seat.js';
import { TOTAL } from '../js/game/story.js';
import { DEVICES } from './devices.js';
import { Stage, calm } from './stage.js';

async function arrive(save = {}) {
  const stage = new Stage(DEVICES[0], { balance: 5000, ledger: { visit: gameDay() }, ...save });
  stage.start('hall');
  await stage.run(2);
  return stage;
}

/** Gasi wszystkie światła, tak jak gracz: kliknięciem. */
function darken({ scene, ...stage }) {
  const { at } = scene;
  for (const [x, y] of at.torches) scene.tap(x + 5, y);
  scene.tap(at.ring[0] + 37, at.ring[1] + 16);
  scene.stoke();
  return stage;
}

test('wpuszcza tylko tego, kogo stać', async () => {
  for (const [balance, name] of [[FEE - 1, 'hall'], [FEE, 'crypt']]) {
    const stage = await arrive({ balance });
    darken(stage);
    assert.ok(stage.scene.dark);
    await stage.run(4, { draw: 12 });
    stage.press('fire');
    await stage.run(5, { draw: 12 });
    assert.equal(stage.name, name, `${balance}`);
  }
});

test('za pierwszym razem coś mignie po drodze w dół, a potem już nie', async () => {
  const stage = await arrive(), falls = [];
  for (let i = 0; i < 2; i++) {
    stage.reload('hall');
    await stage.run(2);
    darken(stage);
    await stage.run(4, { draw: 12 });
    stage.press('fire');
    let seen = 0;
    await stage.until(() => { seen += Number(stage.scene.flash || 0); return stage.name === 'crypt'; }, 8);
    falls.push(seen > 0);
  }
  assert.deepEqual(falls, [true, false]);
});

test('każdy stół gra, wygrana i przegrana idą do tego samego portfela, a wyjście prowadzi z powrotem', async () => {
  const stage = await arrive({ balance: 50000 }), { guest } = stage.game;
  stage.game.go('crypt');
  await stage.run(3, { draw: 12 });
  for (const [game, deck, spot, move] of [['blackjack', '10♠ 9♥ 10♦ 8♦', null, 'stand'], ['roulette', 2, 'red'], ['baccarat', '9♠ 7♥ K♦ K♣', 'player'], ['holdem', 'A♠ A♥ K♦ K♣ 2♠ 7♥ 9♦ J♣ 4♠', null, 'call'], ['bandit', 'goblet'], ['fortune', 'vault', 'vault', 'chest-1'], ['craps', '6-5', 'pass']]) {
    stage.press(`deep-${game}`);
    await stage.run(2.5, { draw: 12 });
    assert.ok(!stage.can('hints'), 'tu nikt nie podpowiada');
    const before = guest.balance;
    stage.decks.push(deck);
    if (spot) stage.press(spot);
    await stage.run(0.6);
    stage.press('deal');
    await stage.until(({ phase }) => phase !== 'busy', 40);
    if (move) stage.press(move);
    await stage.until(({ phase }) => phase === 'bet', 40);
    await stage.until(calm);
    assert.notEqual(guest.balance, before, game);
    assert.equal(stage.scene.shown, guest.balance, game);
    stage.press('exit');
    assert.equal(stage.name, 'crypt');
    await stage.run(3, { draw: 12 });
  }
  stage.press('exit');
  assert.equal(stage.name, 'hall');
  assert.equal(guest.played, 0, 'nic z tego nie liczy się do zdrapek');
});

test('kto przegra za dużo, wylatuje, a przerwane rozdanie czeka mimo pustego portfela', async () => {
  const stage = await arrive({ balance: FEE });
  stage.game.go('deep-blackjack');
  await stage.run(3);
  stage.decks.push('10♠ 9♥ 6♦ 10♦ K♣');
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'play');
  stage.reload('crypt');
  stage.whole = true;
  await stage.run(3);
  assert.equal(stage.name, 'crypt', 'ma tu jeszcze coś do dokończenia');
  stage.press('deep-blackjack');
  await stage.until(({ phase }) => phase === 'play');
  stage.press('hit');
  await stage.until(({ paper }) => paper, 12);
  await stage.run(1);
  stage.press('refuse');
  await stage.until(() => stage.name === 'hall', 30);
  assert.equal(stage.game.guest.balance, 0);
});

test('komu skończą się monety, ten może raz sprzedać duszę za cenę drzwi, a kto odmówi, wylatuje', async () => {
  const lose = async (stage) => { stage.decks.push('10♠ 9♥ 6♦ 10♦ K♣'); if (stage.can('all')) stage.press('all'); stage.press('deal'); await stage.until(({ phase }) => phase === 'play'); stage.press('hit'); };
  const stage = await arrive({ balance: 1234 }), { guest } = stage.game;
  stage.game.go('deep-blackjack');
  await stage.run(3);
  await lose(stage);
  await stage.until(({ paper }) => paper, 12);
  await stage.run(1);
  stage.press('sign');
  assert.deepEqual([guest.balance, guest.sold], [TOTAL, true], 'monety są w portfelu, zanim ktoś zacznie drapać');
  await stage.run(3, { draw: 12 });
  stage.press('auto');
  await stage.until(({ paper }) => paper.complete);
  await stage.run(0.6);
  stage.press('take');
  await stage.until(calm);
  assert.equal(stage.scene.shown, TOTAL);
  await lose(stage);
  await stage.until(() => stage.name === 'hall', 30);
  assert.ok(guest.sold && !guest.balance, 'drugiej duszy nikt nie ma');

  const proud = await arrive({ balance: FEE });
  proud.game.go('deep-blackjack');
  await proud.run(3);
  await lose(proud);
  await proud.until(({ paper }) => paper, 12);
  await proud.run(1);
  proud.press('refuse');
  await proud.until(() => proud.name === 'hall', 12);
  assert.deepEqual([proud.game.guest.balance, proud.game.guest.sold], [0, false]);
});

test('znak na posadzce żyje sam z siebie, patrzy tam gdzie gracz, a piąte dotknięcie budzi ścianę i otwiera grę', async () => {
  const stage = await arrive({ balance: 5000 });
  stage.game.go('crypt');
  await stage.run(4, { draw: 12 });
  const { scene } = stage, { sigil } = scene;
  let swept = 0;
  for (let i = 0; i < 24; i++) { await stage.run(0.5, { draw: 12 }); if (sigil.sweep) swept++; }
  assert.ok(swept > 2);
  stage.hot = 'deep-holdem';
  await stage.run(1, { draw: 4 });
  assert.ok(sigil.pull === 1 && sigil.side < 0 && sigil.side > -Math.PI / 2, 'w prawo i w górę');
  assert.equal(scene.where, 'holdem', 'gospodarz staje za stołem, na który się patrzy');
  stage.hot = 'sigil';
  scene.near = false;
  const cards = () => scene.cards.shown.filter((share) => share > 0.5).length;
  assert.equal(cards(), 1, 'nad uśpionym znakiem wisi jedna karta');
  for (let i = 1; i <= 5; i++) { stage.press('sigil'); assert.equal(sigil.flames, i); }
  assert.ok(scene.glare.all);
  await stage.until(() => stage.name === 'glimpse', 4);
  await stage.until(() => stage.name === 'deep-flames', 40);
  assert.equal(stage.game.guest.ledger.games.flames.hands, 0, 'w teczce pojawi się dopiero po pierwszej grze');
  stage.press('exit');
  await stage.run(3, { draw: 12 });
  assert.equal(stage.scene.cards.shown.filter((share) => share === 1).length, 5, 'a nad obudzonym krąży pięć');
  stage.press('sigil');
  assert.equal(stage.name, 'deep-flames', 'potem wystarczy raz');
});
