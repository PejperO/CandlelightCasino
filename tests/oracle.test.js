/* Wyrocznia: wypłaty, prawdziwość rady i to, co zapisuje się po wymianie. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cards, spell } from '../js/game/deck.js';
import { PAYS, read5, staged, weigh, wisest } from '../js/game/oracle/draw.js';
import { play, sit } from './stage.js';

const best = (text) => { const five = cards(text), list = weigh(five), mask = wisest(list); return [spell(five.filter((_, i) => mask >> i & 1)), list[mask].ev]; };

test('układy płacą od pary waletów w górę', () => {
  for (const [text, pay] of [
    ['10♠ 10♥ 4♦ 7♣ 9♠', 0], ['J♠ J♥ 4♦ 7♣ 9♠', 1], ['2♠ 2♥ 9♦ 9♣ K♠', 2], ['7♠ 7♥ 7♦ 2♣ K♠', 3], ['A♠ 2♥ 3♦ 4♣ 5♠', 4],
    ['2♦ 6♦ 9♦ J♦ K♦', 6], ['K♠ K♦ K♣ 4♥ 4♠', 9], ['9♠ 9♥ 9♦ 9♣ 2♠', 25], ['5♥ 6♥ 7♥ 8♥ 9♥', 50], ['10♠ J♠ Q♠ K♠ A♠', 800],
  ]) assert.equal(PAYS[read5(cards(text)).kind], pay, text);
});

test('rada zgadza się ze znaną strategią dla tej tabeli wypłat', () => {
  for (const [hand, keep, ev] of [
    ['K♠ 7♦ K♥ 3♣ 9♠', 'K♠ K♥', 1.5365], ['10♠ J♠ Q♠ K♠ 9♠', '10♠ J♠ Q♠ K♠ 9♠', 50], ['10♠ J♠ Q♠ K♠ 2♠', '10♠ J♠ Q♠ K♠', 19.6], ['2♠ 5♥ 7♦ 8♣ 10♠', '', 0.36], ['4♠ 4♥ 9♦ Q♣ K♠', '4♠ 4♥', 0.8237],
  ]) { const [cardsKept, value] = best(hand); assert.equal(cardsKept, keep, hand); assert.ok(Math.abs(value - ev) < 0.06 * Math.max(1, ev), `${hand}: ${value}`); }
});

test('u wyroczni zostają wybrane karty, a wypłata i ocena trafiają do zapisu', async () => {
  const stage = await sit('tower-oracle', 'K♠ 7♦ K♥ 3♣ 9♠ K♦ 2♥ 2♣', { hints: true, balance: 20000, key: true });
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'choose');
  stage.press('card-1');
  assert.equal(stage.seat.round.kept, 2);
  stage.press('follow');
  assert.equal(stage.seat.round.kept, 5, 'jak Bolec: oba króle');
  await play(stage, 'draw');
  const { guest } = stage.game, [record] = stage.seat.session.hands;
  assert.deepEqual([guest.balance, record.kind, record.notes[0].grade, guest.ledger.games.oracle.net], [20000 + 500 * (PAYS[6] - 1), 6, 'good', 4000]);
  assert.equal(staged('K♠ 7♦').length, 52);
});
