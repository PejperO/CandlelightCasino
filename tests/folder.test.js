/* Teczka: odznaki, bilans, pola do poćwiczenia i kasowanie zapisu. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { small7 } from '../js/art/font.js';
import { rowName } from '../js/art/sheet.js';
import { Store, memory } from '../js/core/store.js';
import { stackedDeck } from '../js/game/deck.js';
import { ALL, BADGES, EXTRA, GOALS, Ledger, today } from '../js/game/ledger.js';
import { PRIZES, Seat } from '../js/game/seat.js';
import { DEALER, SHEET } from '../js/game/strategy.js';
import { SHELVES } from '../js/game/wardrobe.js';
import { BOOKS, find } from '../js/i18n/index.js';
import { Folder } from '../js/scenes/folder.js';
import { Hello } from '../js/scenes/hello.js';
import { Menu } from '../js/scenes/menu.js';
import { DEVICES, WIDE } from './devices.js';
import { Stage, play, sit } from './stage.js';

const seat = (save = {}) => { const store = new Store(memory()); store.set({ balance: 1000, bet: 50, ...save }); return new Seat(store); };
/** Rozdanie z ułożonej talii: ubezpieczenie odrzucone, potem podane ruchy. */
const hand = (at, deck, ...moves) => { at.deal(stackedDeck(deck)); if (at.round.phase === 'insurance') at.insure(false); for (const move of moves) at.act(move); };
const has = (at, ...ids) => assert.deepEqual(Object.keys(at.ledger.badges).sort(), ids.sort());

test('odznaki za to, co wydarzyło się przy stole', () => {
  let at = seat();
  hand(at, 'A♠ 6♥ K♦ 10♦');
  has(at, 'natural');
  assert.equal(at.ledger.badges.natural, today());

  at = seat();
  hand(at, '8♠ 6♥ 8♦ 10♦ 10♣ 9♣ 10♥', 'split', 'stand', 'stand');
  has(at, 'pair');

  at = seat();
  hand(at, '10♠ 6♥ 10♥ 10♦ 5♣ 9♣', 'hit'); // dobieranie do 20
  has(at, 'finger');

  at = seat();
  hand(at, '10♠ 10♥ 2♦ 6♦ K♣', 'stand'); // 12 przeciw 10, a krupier ma za dużo
  assert.equal(at.ledger.right, 0);
  assert.ok(at.notes[0].win > GOALS.miracle, 'takie coś jeszcze nie jest cudem');
  has(at);

  at = seat({ balance: GOALS.rich });
  for (let i = 0; i < GOALS.streak; i++) hand(at, '10♠ 7♥ 10♥ 10♦', 'stand');
  has(at, 'streak', 'rich');
});

test('odznaki za wytrwałość: tuż przed progiem jeszcze ich nie ma, a na progu są', () => {
  const win = ['10♠ 7♥ 10♥ 10♦', 'stand'];
  for (const [id, times, ...play] of [
    ['jack', 1, 'A♠ 6♥ J♣ 10♦'],
    ['five', 1, '2♠ 7♥ 3♥ 10♦ 2♦ 4♣ 9♣', 'hit', 'hit', 'hit', 'stand'],
    ['quad', 1, '8♠ 6♥ 8♦ 10♦ 8♣ 8♥ 10♣ 10♥ 9♣ 9♥ 10♠', 'split', 'split', 'split', 'stand', 'stand', 'stand', 'stand'],
    ['double', GOALS.double, '6♠ 6♥ 5♦ 10♦ 10♣ 10♥', 'double'],
    ['bare', GOALS.bare, '10♠ A♥ 9♦ 7♣', 'stand'],
    ['top', GOALS.top, ...win],
    ['flawless', GOALS.flawless, ...win],
  ]) {
    const at = seat({ balance: 5000 });
    for (let i = 1; i < times; i++) hand(at, ...play);
    assert.ok(!at.ledger.badges[id], `${id}: za wcześnie`);
    hand(at, ...play);
    assert.ok(at.ledger.badges[id], id);
  }
  const at = seat({ ledger: { hands: GOALS.thousand - 1, scratched: GOALS.scratch - 1 } });
  hand(at, ...win);
  at.claim('bonus', 10);
  assert.ok(at.ledger.badges.thousand && at.ledger.badges.scratch);
});

test('odznaki za sklepik należą się też za dawne zakupy', () => {
  const at = seat({ balance: 5000 });
  assert.ok(at.buy('cloth', 'burgundy'));
  has(at, 'buyer');
  const owned = Object.entries(SHELVES).flatMap(([shelf, things]) => Object.keys(things).map((thing) => `${shelf}.${thing}`));
  has(seat({ wardrobe: { owned } }), 'buyer', 'collector');
});

test('passa: remis jej nie przerywa, a przegrana tak', () => {
  const at = seat(), win = '10♠ 7♥ 10♥ 10♦', push = '10♠ 10♥ K♦ 10♦', lose = '10♠ 10♥ 8♦ 10♦';
  for (const deck of [win, win, push, win, lose, win]) hand(at, deck, 'stand');
  assert.deepEqual([at.ledger.run, at.ledger.streak], [1, 3]);
  assert.deepEqual([at.ledger.hands, at.ledger.wins, at.ledger.pushes, at.ledger.losses], [6, 4, 1, 1]);
});

test('karta stałego gościa ma tyle pól, ile nagród', () => assert.equal(PRIZES.length, GOALS.guest));

test('bilans liczy tylko grę, bez prezentów, a wykres nie rośnie w nieskończoność', () => {
  const at = seat();
  hand(at, '10♠ 7♥ 10♥ 10♦', 'stand');
  at.gift(1000);
  hand(at, '10♠ 10♥ 8♦ 10♦', 'stand');
  hand(at, '10♠ 10♥ 8♦ 10♦', 'stand');
  assert.equal(at.ledger.net, -50);
  assert.deepEqual(at.ledger.curve, [0, 50, 0, -50]);
  const record = at.session.hands.at(-1);
  for (let i = 0; i < 5000; i++) at.ledger.add(record);
  assert.ok(at.ledger.curve.length > 50 && at.ledger.curve.length <= 121, `${at.ledger.curve.length} punktów`);
  assert.equal(at.ledger.net, -50 * 5001);
  assert.ok(JSON.stringify(at.ledger).length < 4000, 'zapis zostaje mały');
});

test('odbicie od dna: najpierw zdrapka ratunkowa, potem 2000 monet', () => {
  const at = seat({ balance: 0 });
  at.claim('rescue', 1000);
  has(at);
  at.balance = GOALS.comeback;
  hand(at, '10♠ 7♥ 10♥ 10♦', 'stand');
  has(at, 'comeback');
});

test('błąd trafia na listę do poćwiczenia, a dwa dobre ruchy go skreślają', () => {
  const at = seat(), hard14 = '10♠ 10♥ 4♦ 7♦ 5♣ 9♣';
  hand(at, hard14, 'stand');
  assert.equal(at.ledger.weak.length, 1);
  hand(at, hard14, 'hit', 'stand');
  assert.equal(at.ledger.weak.length, 1);
  hand(at, hard14, 'hit', 'stand');
  assert.deepEqual(at.ledger.weak, []);
});

test('zaległości z czasów jednej talii trafiają na te same pola dzisiejszej ściągi', () => {
  const spots = ({ ledger }) => ledger.weak.map((field) => `${rowName(SHEET[Math.floor(field / 10)])}/${DEALER[field % 10]}`).sort();
  const at = seat({ ledger: { hands: 9, debts: { 18: 2, 107: 2, 168: 1, 229: 3 } } }), same = ['13-16/10', '2+2/A', '8+8/10', 'A+7/9'];
  assert.deepEqual(spots(at), same);
  at.ledger.save();
  assert.deepEqual(spots(new Seat(at.store)), same, 'po zapisaniu numery są już nowe i nic ich drugi raz nie przesuwa');
});

test('kto grał, zanim pojawiła się teczka, nie zaczyna od pustej', () => {
  const at = seat();
  hand(at, '10♠ 7♥ 10♥ 10♦', 'stand');
  hand(at, 'A♠ 6♥ K♦ 10♦');
  at.store.set({ ledger: undefined });
  const back = new Seat(at.store);
  assert.deepEqual([back.ledger.hands, back.ledger.naturals, back.ledger.net], [2, 1, 125]);
});

test('uszkodzona teczka nie psuje gry', () => {
  for (const junk of [7, 'x', [], { hands: 'a', badges: 5, debts: null, curve: ['x'], every: 0, net: 'NaN', unseen: 3 }, { badges: { natural: 'wczoraj', cat: '2026-01-02', nic: '2026-01-02' }, debts: { a: 1, 12: 99, 13: 2 } }]) {
    const at = seat({ ledger: junk });
    hand(at, '10♠ 7♥ 10♥ 10♦', 'stand');
    assert.equal(at.ledger.hands, 1);
    assert.deepEqual(at.ledger.curve, [0, 50]);
    assert.ok(Object.keys(at.ledger.badges).every((id) => BADGES.includes(id)));
    const stage = new Stage(undefined, { ledger: junk });
    stage.open(Folder);
    stage.draw();
  }
});

test('cztery pełne rzędy odznak, a ostatnia jest zakryta, dopóki ktoś jej nie zdobędzie', () => {
  assert.deepEqual([ALL.length, ALL.at(-1), BADGES.includes(EXTRA)], [24, EXTRA, false]);
  const stage = new Stage(), folder = stage.open(Folder), { ledger } = stage.game.seat;
  assert.deepEqual(folder.badge(EXTRA), find('folder.secret'));
  ledger.earn(EXTRA);
  assert.equal(folder.badge(EXTRA)[0], find(`badges.${EXTRA}`)[0]);
});

test('opisy odznak mieszczą się w dwóch wierszach na najwęższym papierze', () => {
  for (const lang of Object.keys(BOOKS)) {
    for (const device of [...DEVICES, ...WIDE]) {
      const stage = new Stage(device, { lang }), folder = stage.open(Folder), { w } = folder.list || folder.sheet;
      stage.game.seat.ledger.earn(EXTRA);
      for (const id of ALL) {
        const [name, how] = folder.badge(id), lines = small7.wrap(how, w - 18);
        assert.ok(lines.length <= 2, `${device[0]} ${lang} ${id}: ${lines.join(' / ')}`);
        assert.ok(small7.measure(name) + small7.measure('29 maj 2026') < w - 22, `${device[0]} ${lang}: ${name}`);
      }
    }
  }
});

test('teczka od pustej do pełnej, w obu językach i w obu układach', async () => {
  for (const device of [DEVICES[0], DEVICES[6], WIDE[0], WIDE.at(-1)]) {
    for (const lang of ['pl', 'en']) {
      const stage = new Stage(device, { lang });
      stage.open(Folder);
      await stage.run(2, { draw: 10 });
      assert.ok(find('say.folder.empty').includes(stage.scene.joker.text), 'pusta teczka');
      const { seat: at } = stage.game;
      for (const id of BADGES) at.ledger.earn(id);
      for (let i = 0; i < 70; i++) { at.balance = 5000; hand(at, i % 3 ? '10♠ 7♥ 10♥ 10♦' : '10♠ 10♥ 6♦ 7♦', 'stand'); }
      stage.open(Folder);
      await stage.run(2, { draw: 10 });
      assert.ok(find('say.folder.fresh').includes(stage.scene.joker.text), 'nowe odznaki');
      assert.deepEqual(at.ledger.unseen, [], 'obejrzane');
      for (let i = 0; i < 15; i++) { stage.scene.wheel(200); stage.draw(); }
      assert.equal(stage.scene.scroll, stage.scene.limit);
    }
  }
});

test('od zera zaczyna dopiero drugie stuknięcie, a język zostaje', async () => {
  const stage = new Stage(DEVICES[3], { lang: 'pl', met: true, played: 9 });
  stage.start({ hello: Hello, menu: Menu, folder: Folder }, 'folder');
  const { seat: at } = stage.game;
  hand(at, '10♠ 7♥ 10♥ 10♦', 'stand');
  await stage.run(2);
  stage.scene.wheel(5000);
  stage.press('reset');
  assert.equal(at.balance, 1050, 'pierwsze tylko pyta');
  stage.press('reset');
  assert.equal(at.balance, 1050, 'podwójne stuknięcie to jeszcze nie decyzja');
  await stage.run(1);
  stage.press('reset');
  assert.deepEqual([at.balance, at.played, at.ledger.hands, stage.name], [1000, 0, 0, 'hello'], 'nowy gość jeszcze raz mówi, jak się nazywa');
  assert.equal(at.store.get('met'), undefined);

  stage.game.go('folder');
  hand(at, '10♠ 7♥ 10♥ 10♦', 'stand');
  await stage.run(2);
  stage.scene.wheel(5000);
  stage.press('reset');
  await stage.run(7);
  stage.press('reset');
  assert.equal(at.balance, 1050, 'po chwili trzeba potwierdzić od nowa');
});

test('nową odznakę ogłasza stół, a w menu świeci kropka', async () => {
  const stage = await sit('A♠ 6♥ K♦ 10♦', { ledger: { visit: today() } });
  await play(stage, 'deal');
  await stage.until(({ game }) => !game.seat.ledger.news.length);
  assert.ok(stage.shows(find('badges.natural')[0]) || stage.scene.prize, 'plakietka nad stołem');
  assert.deepEqual(stage.game.seat.ledger.unseen, ['natural']);
  stage.open(Menu);
  await stage.run(0.5);
  assert.ok(stage.can('folder'));
});

test('zapis teczki wraca taki sam', () => {
  const at = seat();
  for (let i = 0; i < 30; i++) hand(at, i % 2 ? '10♠ 7♥ 10♥ 10♦' : '10♠ 10♥ 8♦ 10♦', 'stand');
  const back = new Ledger(at.store);
  assert.deepEqual(JSON.parse(JSON.stringify(back)), JSON.parse(JSON.stringify(at.ledger)));
});
