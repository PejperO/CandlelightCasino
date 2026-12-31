/* Księga gości: odznaki, bilans i pola do poćwiczenia. */
import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { test } from 'node:test';
import { medal } from '../js/art/badges.js';
import { small7 } from '../js/art/font.js';
import { hmac, seal, sha256, unseal } from '../js/core/vault.js';
import { Store, memory } from '../js/core/store.js';
import { stacked as shoe } from '../js/game/baccarat/round.js';
import { stackedDeck } from '../js/game/deck.js';
import { PRIZES } from '../js/game/guest.js';
import { stacked as pack } from '../js/game/holdem/round.js';
import { House } from '../js/game/house.js';
import { ALL, BADGES, EXTRA, GOALS, Ledger } from '../js/game/ledger.js';
import { SHELVES } from '../js/game/wardrobe.js';
import { lasted } from '../js/game/talk.js';
import { BOOKS, find } from '../js/i18n/index.js';
import { DEVICES } from './devices.js';
import { Stage } from './stage.js';

const open = (save = {}) => { const store = new Store(memory()); store.set({ balance: 5000, ...save }); return new House(store); };
const bj = (house, deck, ...moves) => { const seat = house.seat('blackjack'); seat.deal(stackedDeck(deck)); if (seat.round.phase === 'insurance') seat.insure(false); for (const move of moves) seat.act(move); };
const wheel = (house, number, ...spots) => { const seat = house.seat('roulette'); for (const spot of spots) seat.place(spot, 10); seat.play(number); };
const bank = (house, deck, side) => { const seat = house.seat('baccarat'); seat.place(side, 10); seat.play(shoe(deck)); };
const poker = (house, deck, move = 'call') => { const seat = house.seat('holdem'); seat.deal(pack(deck)); seat.act(move); };
const has = ({ guest: { ledger } }, ...ids) => assert.deepEqual(Object.keys(ledger.badges).sort(), ids.sort());

test('odznaki: tuż przed progiem jeszcze ich nie ma, a na progu są', () => {
  const win = '10♠ 7♥ 10♥ 10♦';
  for (const [id, times, act] of [
    ['natural', 1, (house) => bj(house, 'A♠ 6♥ K♦ 10♦')],
    ['jack', 1, (house) => bj(house, 'A♠ 6♥ J♣ 10♦')],
    ['pair', 1, (house) => bj(house, '8♠ 6♥ 8♦ 10♦ 10♣ 9♣ 10♥', 'split', 'stand', 'stand')],
    ['five', 1, (house) => bj(house, '2♠ 7♥ 3♥ 10♦ 2♦ 4♣ 9♣', 'hit', 'hit', 'hit', 'stand')],
    ['finger', 1, (house) => bj(house, '10♠ 6♥ 10♥ 10♦ 5♣ 9♣', 'hit')],
    ['double', GOALS.double, (house) => bj(house, '6♠ 6♥ 5♦ 10♦ 10♣ 10♥', 'double')],
    ['bare', GOALS.bare, (house) => bj(house, '10♠ A♥ 9♦ 7♣', 'stand')],
    ['streak', GOALS.streak, (house) => bj(house, win, 'stand')],
    ['top', GOALS.top, (house) => bj(house, win, 'stand')],
    ['number', 1, (house) => wheel(house, 17, 'n17')],
    ['zero', 1, (house) => wheel(house, 0, 'n0')],
    ['color', GOALS.color, (house) => wheel(house, 2, 'black')],
    ['spread', 1, (house) => wheel(house, 36, ...Array.from({ length: GOALS.spread }, (_, i) => `n${i}`))],
    ['again', 2, (house) => wheel(house, 17, 'n17')],
    ['near', GOALS.near, (house) => wheel(house, 15, 'n32')],
    ['nine', 1, (house) => bank(house, '9♠ 7♥ K♦ K♣', 'player')],
    ['tie', 1, (house) => bank(house, '9♠ 9♥ K♦ K♣', 'tie')],
    ['banco', GOALS.banco, (house) => bank(house, 'K♠ 9♥ K♦ K♣', 'banker')],
    ['flush', 1, (house) => poker(house, 'A♠ 3♠ K♦ K♣ 2♠ 7♠ 9♠ J♣ 5♥')],
    ['full', 1, (house) => poker(house, 'A♠ A♥ K♦ K♣ A♦ 7♥ 7♦ J♣ 4♠')],
    ['monster', 1, (house) => poker(house, 'A♠ A♥ K♦ K♣ A♦ A♣ 7♦ J♣ 4♠')],
    ['cat', GOALS.cat, ({ guest }) => guest.ledger.pet()],
    ['bar', GOALS.bar, ({ guest }) => guest.ledger.knock()],
    ['scratch', GOALS.scratch, ({ guest }) => guest.claim('bonus', 10)],
    ['guest', GOALS.guest, ({ guest }) => guest.sign()],
  ]) {
    const house = open(), { ledger } = house.guest;
    for (let i = 1; i < times; i++) act(house);
    assert.ok(!ledger.badges[id], `${id}: za wcześnie`);
    act(house);
    assert.ok(ledger.badges[id], id);
  }
  assert.equal(PRIZES.length, GOALS.guest, 'karta stałego gościa ma tyle pól, ile nagród');
});

test('przegrana z dobrym układem i spasowanie nie dają odznak', () => {
  const house = open();
  poker(house, 'A♠ 3♠ 8♦ 8♣ 2♠ 7♠ 9♠ 8♥ 7♥'); // kolor, a krupier ma fula
  poker(house, 'A♠ 3♠ K♦ K♣ 2♠ 7♠ 9♠ J♣ 5♥', 'fold');
  bank(house, '9♠ 9♥ K♦ K♣', 'player'); // dziewiątka, ale remis
  has(house, 'finger'); // za wyrzucenie gotowego koloru
});

test('odznaki za portfel, wytrwałość, sklepik i powrót z dna', () => {
  const rich = open({ balance: GOALS.rich });
  wheel(rich, 1, 'red');
  has(rich, 'rich');
  const old = open({ ledger: { hands: GOALS.thousand - 1 } });
  wheel(old, 1, 'red');
  assert.ok(old.guest.ledger.badges.thousand && old.guest.ledger.badges.regular);
  const buyer = open();
  assert.ok(buyer.guest.buy('cloth', 'burgundy'));
  has(buyer, 'buyer');
  const owned = Object.entries(SHELVES).flatMap(([shelf, things]) => Object.keys(things).map((thing) => `${shelf}.${thing}`));
  has(open({ wardrobe: { owned } }), 'buyer', 'collector', 'fine');
  const broke = open({ balance: 0 });
  broke.guest.claim('rescue', 500);
  broke.guest.balance = GOALS.comeback;
  wheel(broke, 1, 'red');
  has(broke, 'comeback');
});

test('bilans liczy tylko grę, bez prezentów, a wykres nie rośnie w nieskończoność', () => {
  const house = open(), { guest } = house;
  wheel(house, 1, 'red');
  guest.gift(1000);
  wheel(house, 2, 'red');
  wheel(house, 2, 'red');
  assert.deepEqual([guest.ledger.net, guest.ledger.curve], [-10, [0, 10, 0, -10]]);
  for (let i = 0; i < 3000; i++) wheel(house, i % 37, 'red');
  assert.ok(guest.ledger.curve.length > 50 && guest.ledger.curve.length <= 121);
  assert.ok(JSON.stringify(guest.ledger).length < 5000, 'zapis zostaje mały');
  assert.deepEqual(JSON.parse(JSON.stringify(new Ledger(guest.store))), JSON.parse(JSON.stringify(guest.ledger)), 'i wraca taki sam');
});

test('błąd w blackjacku trafia na listę do poćwiczenia, a dwa dobre ruchy go skreślają', () => {
  const house = open(), { ledger } = house.guest, hard14 = '10♠ 10♥ 4♦ 7♦ 5♣ 9♣';
  bj(house, hard14, 'stand');
  assert.equal(ledger.weak.length, 1);
  bj(house, hard14, 'hit', 'stand');
  assert.equal(ledger.weak.length, 1);
  bj(house, hard14, 'hit', 'stand');
  assert.deepEqual(ledger.weak, []);
});

test('dziesięć pełnych rzędów odznak, każda z obrazkiem i opisem w obu językach, a ostatnia jest zakryta', () => {
  assert.deepEqual([ALL.length, new Set(ALL).size, ALL.at(-1), BADGES.includes(EXTRA)], [60, 60, EXTRA, false]);
  for (const id of ALL) { assert.equal(medal(id).w, 25, id); assert.equal(medal(id, false).w, 25, id); }
  for (const lang of Object.keys(BOOKS)) {
    for (const device of DEVICES) {
      const stage = new Stage(device, { lang }), folder = stage.open('folder'), { w } = folder.list || folder.sheet, { ledger } = stage.game.guest;
      assert.deepEqual(folder.badge(EXTRA), find('folder.secret'));
      ledger.earn(EXTRA);
      for (const id of ALL) {
        const [name, how] = folder.badge(id), lines = small7.wrap(how, w - 18);
        assert.ok(lines.length <= 2, `${device[0]} ${lang} ${id}: ${lines.join(' / ')}`);
        assert.ok(small7.measure(name) + small7.measure('29 maj 2026') < w - 22, `${device[0]} ${lang}: ${name}`);
      }
    }
  }
});

test('czas gry: rośnie, zapisuje się co minutę i na wyjściu, a nie cofa zapisu z drugiej karty', () => {
  const { guest: { store, ledger } } = open(), saved = () => new Ledger(new Store(store.storage)).time;
  for (let i = 0; i < 59; i++) ledger.spend(1);
  assert.equal(saved(), 0);
  ledger.spend(1);
  assert.equal(saved(), 60);
  ledger.spend(25);
  ledger.clockOut();
  assert.equal(saved(), 85);
  const other = new Store(store.storage);
  other.set({ balance: 9999 });
  ledger.spend(70);
  assert.equal(new Store(store.storage).get('balance'), 9999);
  assert.deepEqual([40, 1500, 12000, 36000, 4000000].map(lasted), ['0m', '25m', '3h 20m', '10h', '1 111h']);
});

test('zapis w pliku: wraca cały, ruszony się nie otwiera, a w środku nie widać monet', () => {
  const text = new TextEncoder().encode('Zażółć gęślą jaźń'.repeat(9)), key = text.slice(0, 20);
  for (const size of [0, 55, 56, 64, 200]) assert.equal(Buffer.from(sha256(text.slice(0, size))).toString('hex'), createHash('sha256').update(text.slice(0, size)).digest('hex'));
  assert.equal(Buffer.from(hmac(key, text)).toString('hex'), createHmac('sha256', key).update(text).digest('hex'));
  const data = { balance: 123456, ledger: { name: 'Żaneta' }, mark: 'abc' }, file = seal(data);
  assert.deepEqual(unseal(file), data);
  assert.ok(!/balance|123456|aneta/.test(Buffer.from(file).toString('latin1')));
  for (const at of [0, 25, 60, file.length - 1]) { const bad = file.slice(); bad[at] ^= 1; assert.equal(unseal(bad), null, `bajt ${at}`); }
  for (const junk of [new Uint8Array(), new TextEncoder().encode(JSON.stringify(data)), file.slice(0, -5)]) assert.equal(unseal(junk), null);
});

test('plik przenosi grę do innej przeglądarki, a starszego nie da się wczytać, żeby cofnąć przegraną', async () => {
  const home = new Stage(undefined, { balance: 7000, played: 50, ledger: { name: 'Łucja', hands: 50, time: 7200 }, wardrobe: { owned: ['back:ruby'], worn: {} } });
  home.open('folder');
  await home.run(3, { draw: 6 });
  home.scene.store();
  const [name, bytes] = home.saved, { guest } = home.game;
  assert.match(name, /^candlelight-lucja-\d{4}-\d\d-\d\d\.candle$/);
  const load = async (stage, file = bytes) => { stage.scene.fetch(); stage.asked(file); await stage.run(1, { draw: 6 }); };
  await load(home);
  assert.ok(home.says('folder.same'));
  Object.assign(guest, { played: 51, balance: 6500 });
  guest.save();
  await load(home);
  assert.ok(home.says('folder.older'));
  assert.equal(guest.balance, 6500);
  const away = new Stage(undefined, { balance: 1000 });
  away.open('folder');
  await away.run(3, { draw: 6 });
  await load(away, bytes.slice(1));
  assert.ok(away.says('folder.broken'));
  await load(away);
  assert.ok(away.says('folder.found', { who: 'Łucja', sum: '7 000' }));
  assert.equal(away.game.guest.balance, 1000, 'najpierw pyta');
  away.scene.fetch();
  assert.deepEqual([away.game.guest.balance, away.game.guest.ledger.name, away.game.guest.ledger.time, away.visited.at(-1)[0]], [7000, 'Łucja', 7200, 'hall']);
  assert.equal(new Store(away.store.storage).get('balance'), 7000);
});

test('zapis testera zostaje zapisem testera, choćby zmienić imię i zapisać go od nowa', async () => {
  const stage = new Stage(undefined, { played: 50, ledger: { name: 'Tester', hands: 50 }, mark: 'tester-kasia-abc' }), { guest } = stage.game;
  guest.ledger.rename('Ola');
  stage.open('folder');
  await stage.run(3, { draw: 6 });
  stage.scene.store();
  const [name, bytes] = stage.saved, other = open();
  assert.match(name, /^candlelight-tester-kasia-ola-/);
  assert.equal(other.guest.tester, null, 'zwykła gra nie ma znaku');
  other.guest.unpack(unseal(bytes));
  assert.equal(other.guest.tester, 'kasia');
  other.guest.forget();
  assert.equal(other.guest.tester, null, 'gra od zera to już własna gra');
});
