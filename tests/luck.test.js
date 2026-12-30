/* Bandyta i koło fortuny: czy oddają tyle, ile mówi ściąga, czy przygody są uczciwe i czy przerwaną da się dokończyć. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Store, memory } from '../js/core/store.js';
import { verdict as say } from '../js/game/bandit/coach.js';
import { POOLS, Pool, SHARE } from '../js/game/bandit/pool.js';
import { LINES, PAIR, PAYS, SIZE, STRIPS, at, judge, odds, settle, staged as reels } from '../js/game/bandit/reels.js';
import { tip, verdict, whisper } from '../js/game/fortune/coach.js';
import { BOOSTS, FIELDS, HOARD, JOUST, LIFT, PAYS as FACE, SPILL, VAULT, WHEEL, back, begin, calm, chance, count, decide, staged as spin } from '../js/game/fortune/wheel.js';
import { House } from '../js/game/house.js';

const open = (data = {}) => { const store = new Store(memory()); store.set({ balance: 5000, ...data }); return new House(store); };
const again = ({ guest: { store } }) => new House(new Store(store.storage));
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

test('bandyta: linie, Bolec zamiast każdego znaku i pajęczyna, która nie płaci', () => {
  assert.equal(judge(['bell', 'bell', 'bell']).times, PAYS.bell);
  assert.equal(judge(['bell', 'bolec', 'bell']).times, PAYS.bell);
  assert.equal(judge(['bolec', 'bolec', 'bolec']).times, PAYS.bolec);
  assert.equal(judge(['shoe', 'shoe', 'crown']).times, PAIR);
  assert.equal(judge(['crown', 'crown', 'web']), null);
  const { wins, times } = settle(reels('crown'));
  assert.ok(wins.some(({ symbol, line }) => symbol === 'crown' && line === 0));
  assert.equal(times, wins.reduce((sum, win) => sum + win.times, 0));
});

test('bandyta: ściąga mówi prawdę, bo liczby wychodzą z przejścia wszystkich ustawień bębnów', () => {
  let paid = 0, hits = 0;
  for (let a = 0; a < SIZE; a++) for (let b = 0; b < SIZE; b++) for (let c = 0; c < SIZE; c++) { const { times } = settle([a, b, c]); paid += times; hits += times > 0; }
  const { rtp, hit } = odds(), all = SIZE ** 3;
  assert.ok(Math.abs(rtp - paid / all) < 1e-9 && Math.abs(hit - hits / all) < 1e-9);
  assert.ok(rtp > 0.94 && rtp < 0.97, `bandyta oddaje ${rtp}`);
  for (const strip of STRIPS) assert.equal(strip.length, SIZE);
  assert.equal(LINES.length, 5);
  assert.equal(at([SIZE - 1, 0, 0], 0, 1), STRIPS[0][0], 'taśma jest zapętlona');
});

test('koło: 54 pola, a każde oddaje tyle, ile mówi ściąga', () => {
  assert.equal(WHEEL.length, 54);
  assert.deepEqual(FIELDS.map(count), [20, 13, 6, 4, 3, 3, 3, 2]);
  assert.equal(BOOSTS.reduce((sum, [, share]) => sum + share, 0), 100);
  // sąsiednie pola nigdy nie są takie same, więc koło wygląda na wymieszane
  WHEEL.forEach((field, i) => assert.notEqual(field, WHEEL[(i + 1) % WHEEL.length], `pole ${i}`));
  for (const field of FIELDS) {
    const lift = mean(FIELDS.map((called) => (called === field ? BOOSTS.reduce((sum, [times, share]) => sum + (times * share) / 100, 0) : 1)));
    assert.ok(Math.abs(lift - LIFT) < 1e-9);
    assert.ok(Math.abs(back(field) - chance(field) * (1 + FACE[field] * lift)) < 1e-9);
    assert.ok(back(field) > 0.89 && back(field) < 0.985, `${field} oddaje ${back(field)}`);
  }
});

test('przygody: żaden wybór nie jest lepszy od drugiego', () => {
  assert.equal(FACE.vault, mean(VAULT));
  assert.equal(FACE.joust, (JOUST[0] + 3 * JOUST[1] + 3 * JOUST[2] + JOUST[3]) / 8);
  // smok: na każdym schodku ucieczka jest warta tyle samo, co następne sięgnięcie
  for (let step = 0; step < HOARD.length - 1; step++) assert.ok(Math.abs(calm(step) * HOARD[step + 1] + (1 - calm(step)) * SPILL - HOARD[step]) < 1e-9);
  // i losowanie naprawdę trzyma się tej szansy: przechodzimy wszystkie wyniki
  const all = HOARD[1] - SPILL;
  let slept = 0;
  for (let n = 0; n < all; n++) { const trial = begin('dragon'); if (decide(trial, 'more', (limit) => { assert.equal(limit, all); return n; }) === null) slept++; }
  assert.ok(Math.abs(slept / all - calm(0)) < 1e-9);
});

test('koło: herold mnoży wygraną, a przygoda czeka na wybór', () => {
  const house = open(), seat = house.seat('fortune');
  seat.place('n5', 10);
  seat.place('dragon', 10);
  assert.equal(seat.play(spin('n5 x10')).pay, 10 + 10 * 5 * 10);
  assert.equal(seat.balance, 5000 - 20 + 510);
  seat.place('dragon', 10);
  assert.ok(seat.play(spin('dragon')).trial);
  assert.ok(seat.playing);
  assert.equal(seat.choose('more', () => 0), null);
  // strona wczytana od nowa: smok śpi dalej i pamięta, ile jest w worku
  const back = again(house).seat('fortune');
  assert.ok(back.playing);
  assert.equal(back.trial.step, 1);
  assert.equal(back.choose('leave').pay, 10 + 10 * HOARD[1]);
  assert.ok(!back.playing);
  assert.equal(back.balance, 5000 - 20 + 510 - 10 + 10 + 10 * HOARD[1]);
});

test('zepsuty zapis przygody nie wysadza stołu', () => {
  for (const round of [{ stop: 999 }, { stop: WHEEL.indexOf('vault'), call: { field: 'n1', times: 2 }, bets: { vault: 10 }, total: 10, trial: { kind: 'vault', chests: [250, 250, 250, 250, 250] } }, 7]) {
    const seat = open({ tables: { fortune: { round } } }).seat('fortune');
    assert.ok(!seat.playing);
  }
});

test('Bolec ma co powiedzieć o każdym wyniku', () => {
  const house = open(), thief = house.seat('bandit');
  for (const name of [...Object.keys(PAYS), '0 0 0', '6 8 16']) { thief.play(reels(name)); const line = say(thief); assert.ok(line === null || line.topic); }
  const seat = house.seat('fortune');
  for (const bets of [{ n10: 10 }, { n8: 10 }, { n1: 10, n2: 10 }, { dragon: 10 }, { n1: 10, dragon: 10 }, Object.fromEntries(FIELDS.map((id) => [id, 10]))]) assert.ok(tip(bets).topic);
  for (const [kind, choice] of [['joust', 0], ['vault', 2], ['dragon', 'leave']]) {
    seat.place(kind, 10);
    seat.play(spin(kind));
    assert.ok(whisper(seat.trial).topic);
    seat.choose(choice);
    assert.ok(verdict(seat).topic);
  }
});

test('wspólna pula rośnie sama, nie cofa się z zegarem, a trafiona w całości trafia do portfela', () => {
  const store = new Store(memory()), now = Date.UTC(2026, 5, 1, 12), pool = new Pool(store, 'bandit');
  Object.assign(pool, { sum: 2000, at: Math.floor(now / 8000) });
  const hour = pool.grow(now + 3600e3), day = pool.grow(now + 25 * 3600e3);
  assert.ok(hour > 40 && hour < 260 && day > 1800 && day < 3200, `w godzinę ${hour}, w dobę ${day}`);
  assert.equal(pool.grow(now), 0, 'cofnięty zegar');
  pool.grow(now + 400 * 864e5);
  assert.ok(pool.sum <= POOLS.bandit.full + 2, 'goście nie dorzucają bez końca');
  store.set({ balance: 1000 });
  const seat = new House(store).seat('bandit'), had = Math.floor(seat.pool.sum + 50 * SHARE), last = seat.play(reels('6 8 16*'));
  assert.deepEqual([last.prize, seat.pool.sum], [had, POOLS.bandit.seed]);
  assert.equal(seat.balance, 1000 - 50 + last.pay + had);
});
