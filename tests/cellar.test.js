/* Drugi stół: wspólny portfel i teczka, ale własne stawki, własna przerwana ręka i własny koniec. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { royal10 } from '../js/art/font.js';
import { Store, memory } from '../js/core/store.js';
import { CellarSeat, admits } from '../js/game/cellar.js';
import { brief, money } from '../js/game/coach.js';
import { stackedDeck } from '../js/game/deck.js';
import { EXTRA, today } from '../js/game/ledger.js';
import { Seat, TICKET_EVERY } from '../js/game/seat.js';
import { find, setLanguage } from '../js/i18n/index.js';
import { Cellar } from '../js/scenes/cellar.js';
import { Folder } from '../js/scenes/folder.js';
import { Menu } from '../js/scenes/menu.js';
import { Summary } from '../js/scenes/summary.js';
import { Table } from '../js/scenes/table.js';
import { DEVICES, WIDE } from './devices.js';
import { Stage, calm, play } from './stage.js';

const SCENES = { menu: Menu, table: Table, cellar: Cellar, summary: Summary, folder: Folder };
const WIN = '10♠ 7♥ 10♥ 10♦', LOSE = '10♠ 10♥ 8♦ 10♦';
/** Oba miejsca, z jednym zapisem. */
const seats = (save = {}) => {
  const store = new Store(memory());
  store.set({ balance: 5000, bet: 70, ...save });
  const up = new Seat(store);
  return { store, up, own: new CellarSeat(store, { ledger: up.ledger }) };
};
/** Gra od menu. */
const start = (device, save = {}) => {
  const stage = new Stage(device, { met: true, seen: true, asked: true, played: 5, ledger: { visit: today() }, ...save });
  stage.start(SCENES, 'menu');
  return stage;
};
const tapCandle = ({ scene }, i) => { const [x, y] = scene.at.candles[i]; scene.tap(x + 5, y - 2); };
const tapEyes = ({ scene }) => { const [x, y] = scene.at.eyes[scene.side]; scene.tap(x + 9, y + 2); };

test('stawka od 1000 bez górnej granicy, a przerwana ręka czeka tylko przy swoim stole', () => {
  const { store, up, own } = seats({ played: TICKET_EVERY - 1 });
  assert.deepEqual([own.bet, own.limit, own.broke], [1000, 5000, false]);
  own.raise(Infinity);
  own.deal(stackedDeck('10♠ 6♥ 9♦ 10♦ K♣'));
  assert.equal(store.get('balance'), 0);
  assert.equal(new Seat(store).playing, false);
  const back = new CellarSeat(store, { ledger: up.ledger });
  assert.deepEqual([back.playing, back.round.bet, admits(up)], [true, 5000, true]);
  back.act('stand');
  assert.deepEqual([store.get('balance'), store.get('bet')], [10000, 70]);
  assert.deepEqual([store.get('played'), store.get('tickets') || 0, back.due], [TICKET_EVERY - 1, 0, false], 'licznik zdrapek stoi');
  assert.deepEqual([up.ledger.hands, up.ledger.net, up.session.count], [1, 5000, 0], 'do teczki tak, do podsumowania nie');
});

test('bez świadka nie ma odznaki za wstyd', () => {
  const { up, own } = seats();
  own.deal(stackedDeck('10♠ 6♥ 10♥ 10♦ 5♣ 9♣'));
  own.act('hit');
  assert.deepEqual(up.ledger.badges, {});
});

test('po ciemku w menu: Bolec wychodzi, a potem albo wpuszczą, albo nie', async () => {
  for (const device of [DEVICES[0], DEVICES[3], DEVICES[6], DEVICES[13], ...WIDE]) for (const [balance, name] of [[1000, 'cellar'], [990, 'menu']]) {
    const stage = start(device, { balance }), note = `${device[0]}, ${balance}`;
    await stage.run(1.5);
    for (const i of [0, 1]) { tapCandle(stage, i); await stage.run(0.1, { draw: 3 }); }
    assert.ok(find('say.menu.dark').includes(stage.scene.joker.text), `${note}: ${stage.scene.joker.text}`);
    tapEyes(stage);
    assert.equal(stage.name, 'menu', `${note}: za wcześnie`);
    await stage.run(4, { draw: 12 });
    assert.equal(stage.scene.joker.here, false, note);
    tapEyes(stage);
    assert.equal(stage.name, name, note);
    if (name === 'cellar') continue;
    await stage.run(0.2);
    assert.ok(stage.scene.refused > 0, note);
    stage.draw();
    tapCandle(stage, 1);
    await stage.run(0.2);
    assert.ok(stage.scene.joker.here && find('say.menu.light').includes(stage.scene.joker.text), `${note}: światło wraca`);
  }
});

test('oczy dotknięte przy świecach gaszą je po kolei', async () => {
  const stage = start(DEVICES[3]);
  await stage.run(1);
  for (const left of [1, 0]) {
    stage.scene.watch = -0.5;
    tapEyes(stage);
    assert.equal(stage.scene.candles.lit.filter(Boolean).length, left);
    assert.ok(stage.scene.watch > 0, 'uciekły');
    await stage.run(0.1);
  }
  assert.ok(stage.scene.dark);
});

test('wszystko na stół i za drzwi: bez Bolca, bez zdrapki, bez podsumowania', async () => {
  const stage = start(DEVICES[3], { balance: 1230, played: TICKET_EVERY - 1 }), { seat } = stage.game;
  stage.game.go('cellar');
  assert.deepEqual(seat.ledger.unseen, [EXTRA]);
  await stage.run(6, { draw: 10 });
  stage.press('all');
  assert.equal(stage.scene.seat.bet, 1230);
  stage.decks.push(LOSE);
  await stage.run(0.5);
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'play');
  stage.press('stand');
  await stage.until(({ phase }) => phase === 'bet');
  assert.ok(!stage.scene.joker.here && !stage.scene.paper);
  stage.press('deal'); // niecierpliwy palec niczego nie zmienia
  await stage.until(() => stage.name === 'menu');
  assert.deepEqual(stage.visited.map(([name]) => name), ['menu', 'cellar', 'menu']);
  assert.deepEqual([seat.balance, seat.ledger.hands, seat.session.count, seat.tickets, seat.played], [0, 1, 0, 0, TICKET_EVERY - 1]);
  await stage.run(1);
  assert.ok(!find('say.menu.badge').includes(stage.scene.joker.text), 'Bolec o niczym nie wie');
  stage.press('tile-wild');
  await stage.run(1);
  assert.equal(stage.scene.paper?.ticket.kind, 'rescue', 'na górze wszystko po staremu');
});

test('kto odejdzie z wygraną, ma ją też na górze, a zapis z drugiej karty jest ważniejszy', async () => {
  const stage = start(WIDE[0], { balance: 4000, bet: 500 });
  stage.game.go('cellar');
  await stage.run(3);
  stage.decks.push(WIN);
  await play(stage, 'deal', 'stand');
  stage.press('exit');
  assert.deepEqual([stage.name, stage.game.seat.balance, stage.game.seat.bet], ['menu', 5000, 500]);
  stage.game.go('cellar');
  stage.game.seat.store.set({ balance: 300 });
  stage.game.go('menu');
  assert.deepEqual([stage.game.seat.balance, stage.game.seat.bet], [300, 300]);
  stage.game.go('cellar'); // na przykład strona odświeżona w środku wyrzucania
  await stage.until(() => stage.name === 'menu');
});

test('zawrotne kwoty mieszczą się na ekranie, w obu językach', async () => {
  for (const lang of ['pl', 'en']) for (const device of [DEVICES[0], DEVICES[7], DEVICES[12], WIDE[0], WIDE[1]]) for (const balance of [1000, 999990, 45678900, Number.MAX_SAFE_INTEGER]) {
    const stage = new Stage(device, { lang, balance, ledger: { visit: today(), badges: { [EXTRA]: today() } } }), note = `${device[0]} ${lang} ${balance}`;
    stage.open(Cellar);
    await stage.run(3, { draw: 30 });
    const { shown, at: { portrait, hud: [x], icons: [right] } } = stage.scene, wallet = (shown < (portrait ? 1e6 : 1e9) ? money : brief)(shown);
    assert.ok(stage.shows(wallet), `${note}: ${wallet}`);
    assert.ok(x + royal10.measure(wallet) + 24 < right - 3 * 21, `${note}: portfel wchodzi na ikony`);
    if (balance > 1000) stage.press('all');
    await stage.run(0.6, { draw: 6 });
    assert.ok(stage.scene.heap.length <= 9, `${note}: stosik ma ${stage.scene.heap.length} żetonów`);
    assert.ok(stage.shows(brief(stage.scene.seat.bet)), note);
    stage.decks.push(WIN);
    stage.press('deal');
    await stage.until(({ phase }) => phase === 'play');
    stage.press('stand');
    await stage.until(calm);
    stage.draw();
    assert.ok(stage.game.seat.store.get('balance') <= Number.MAX_SAFE_INTEGER);
    assert.equal(stage.scene.tray.length, 4);
  }
  setLanguage('pl');
});
