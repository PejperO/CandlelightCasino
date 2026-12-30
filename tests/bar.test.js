/* Bar: napoje działają tylko tyle, ile obiecuje karta, zlecenia się liczą i płacą, a barman mówi. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PATRONS } from '../js/art/patrons.js';
import { BLIND, DRINKS, HONEY } from '../js/game/bar/drinks.js';
import { GALAS, GALA_PRIZE, THEMES, themeOf, weekOf } from '../js/game/bar/galas.js';
import { LIST, daily } from '../js/game/bar/quests.js';
import { capacity, crowd } from '../js/game/crowd.js';
import { gameDay } from '../js/game/ledger.js';
import { small7 } from '../js/art/font.js';
import { BOOKS } from '../js/i18n/index.js';
import { barLayout } from '../js/scenes/bar.js';
import { hallLayout } from '../js/scenes/hall.js';
import { DEVICES, screenOf } from './devices.js';
import { Stage, sit } from './stage.js';

const HD = ['pełne HD', 1920, 1080, 1];
const bar = (more) => ({ day: gameDay(), quests: [{ id: 'wins' }, { id: 'red' }, { id: 'beat' }], ...more });
const spin = async (stage, ...spots) => { for (const spot of spots) stage.press(spot); await stage.run(0.4); stage.press('deal'); await stage.until(({ phase }) => phase === 'bet', 30); await stage.run(7); };

test('goście: ci sami przez kilkanaście minut, wieczorem więcej, nikogo nie zasłaniają, chodzą i cieszą się z dużej wygranej', async () => {
  const at = Date.UTC(2026, 10, 18, 20), who = (now) => crowd(PATRONS, 3, { now }).map(({ kind }) => kind).join();
  assert.equal(who(at), who(at + 20e3));
  assert.ok(new Set(Array.from({ length: 24 }, (_, i) => who(at + i * 600e3))).size > 8, 'towarzystwo się zmienia');
  assert.ok(capacity(21) > capacity(8));
  for (const device of DEVICES) {
    const { seats, tables, cat, stands: { fortune } } = hallLayout(screenOf(device)), hits = (x, foot, [bx, by, bw, bh]) => x + 12 > bx && x - 12 < bx + bw && foot > by && foot - 60 < by + bh;
    for (const [i, { table, x, foot }] of seats.entries()) {
      assert.ok(!hits(x, foot, [cat[0], cat[1], 30, 14]) && (foot < fortune.y || x + 12 < fortune.x), `${device[0]}: gość ${i} zasłania kotkę albo koło`);
      for (const { hall } of tables[table] ? Object.values(BOOKS) : []) assert.ok(Math.abs(x - tables[table].cx) > small7.measure(hall[table][0]) / 2 + 18, `${device[0]}: gość ${i} zasłania nazwę stołu`);
      for (const other of seats.slice(i + 1)) assert.ok(Math.abs(other.x - x) > 22 || Math.abs(other.foot - foot) > 24, `${device[0]}: goście na sobie`);
    }
  }
  for (const treated of [false, true]) {
    const stage = new Stage(HD, { bar: bar(treated ? { cheers: gameDay() } : {}), ledger: { visit: gameDay() } }), { house } = stage.game;
    house.recent = { game: 'roulette', count: 9, net: 900 };
    stage.open('hall');
    const { company } = stage.scene, list = [...company.here.values()];
    company.stroll = 99;
    await stage.run(1.7, { draw: 2 });
    assert.ok(list.some(({ cheering, mood }) => cheering > 0 && mood === 'happy'), 'ręce w górę');
    assert.equal(list.some(({ sip }) => sip > 0), treated, 'kufle dopiero po kolejce dla sali');
    await stage.until(() => company.wander(), 30);
    const walker = list.find(({ walking }) => walking), { goal } = walker;
    await stage.until(() => !walker.walking, 40, { draw: 6 });
    assert.deepEqual([walker.x, walker.foot], [goal.x, goal.foot], 'doszedł do innego stołu');
    assert.equal(new Set([...company.here.values()].map(({ x, foot }) => `${x},${foot}`)).size, company.here.size, 'każdy ma swoje miejsce');
    await stage.run(30, { draw: 12 }); // a potem żyją swoim życiem
  }
});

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

test('miód dorzuca do wygranej, echo ją powtarza, a księżycówka działa jak któryś z napojów', async () => {
  const play = async (drink, numbers) => { const stage = await sit('roulette', numbers, { bar: bar({ drink }) }), start = stage.game.guest.balance, sums = []; for (const _ of numbers) { await spin(stage, 'red'); sums.push(stage.game.guest.balance - start); assert.equal(stage.scene.shown, stage.game.guest.balance); } return [sums, stage.game.guest.bar.drink]; };
  const [[plain]] = await play(null, [1]);
  assert.deepEqual(await play({ id: 'mead', left: 8 }, [1, 2]), [[plain + HONEY, HONEY], { id: 'mead', left: 6 }]);
  assert.deepEqual(await play({ id: 'echo', left: 1 }, [2, 1, 1]), [[-plain, plain, plain * 2], null], 'echo czeka na wygraną i działa raz');
  const { guest } = new Stage(HD, { balance: 1000, bar: bar() }).game, real = guest.order('moon');
  assert.ok(BLIND.includes(real) && guest.bar.drink.id === real && guest.bar.gone('moon') && !guest.bar.gone(real));
});

test('po sowiej nalewce widać zakrytą kartę, a rada i ocena ruchu ją znają', async () => {
  const stage = await sit('blackjack', ['10♠ 10♥ 6♦ 10♣ 2♠'], { bar: bar({ drink: { id: 'owl', left: 5 } }) }), { ledger } = stage.game.guest;
  stage.press('deal');
  await stage.until(({ phase }) => phase === 'play');
  assert.deepEqual([stage.scene.dealer.cards[1].peep, stage.seat.hole.rank, stage.seat.advice.dealerBust], [true, '10', 0]);
  assert.equal(stage.seat.advice.best, 'hit', 'krupier ma 20, więc stanie to pewna przegrana');
  stage.press('hit');
  assert.deepEqual([stage.seat.notes[0].grade, Object.keys(ledger.owed).length], ['good', 0]);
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

test('wydarzenie: rusza po wejściu do sali, liczy się przy swoim stole i daje proporzec', async () => {
  for (const { gala: { list } } of Object.values(BOOKS)) assert.deepEqual(Object.keys(list).sort(), [...THEMES].sort());
  assert.equal(new Set(Array.from({ length: 7 }, (_, i) => themeOf(weekOf(gameDay()) + i))).size, 7, 'siedem tygodni, siedem stołów');
  const fresh = new Stage(HD, { played: 50, bar: bar() }), { guest: { bar: tab } } = fresh.game;
  fresh.open('hall');
  assert.ok(tab.event.left === 3 && !tab.herald(), 'jedno na tydzień');
  tab.gala.from = '2020-01-01';
  assert.ok(!tab.event && !tab.herald(), 'po trzech dniach koniec, a następne dopiero za tydzień');

  const week = weekOf(gameDay()) + THEMES.length - (weekOf(gameDay()) % THEMES.length) - THEMES.length; // tydzień ruletki
  const stage = await sit('roulette', [1], { bar: bar({ gala: { week, from: gameDay(), have: GALAS.roulette.goal - 1 } }) }), { guest } = stage.game;
  await spin(stage, 'red');
  assert.ok(guest.bar.event.ready);
  const { balance } = guest;
  stage.open('bar');
  await stage.run(2, { draw: 6 });
  stage.press('crown');
  await stage.run(2, { draw: 6 });
  assert.deepEqual([guest.balance - balance, guest.bar.flags, guest.bar.event], [GALA_PRIZE, ['roulette'], null]);
  assert.ok(stage.scene.gala, 'proporzec widać od razu');
  stage.press('turn');
  assert.ok(!stage.scene.gala, 'a zlecenia są zaraz obok');
});

test('zagadnięty gość odwraca się i mówi swoje, a w podziemiach szepcze', async () => {
  for (const [place, balance] of [['hall', 1000], ['crypt', 5000]]) {
    const stage = new Stage(HD, { balance, played: 50, bar: bar() });
    stage.open(place);
    await stage.run(4, { draw: 6 });
    const { company } = stage.scene, [patron] = company.here.values();
    stage.press(`patron-${patron.kind}`);
    await stage.run(0.5, { draw: 6 });
    const pool = Object.values(BOOKS.pl.say.guest[place]).flat();
    assert.ok(company.murmur.speech && pool.includes(company.murmur.text) && patron.turned > 0, `${place}: ${company.murmur.text}`);
    await stage.run(9, { draw: 30 });
    assert.ok(!company.murmur.speech, 'dymek sam znika');
  }
});
