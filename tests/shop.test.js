/* Sklepik Bolca: zakupy, przymierzanie i to, że ozdoby zmieniają tylko wygląd. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_H } from '../js/art/cards.js';
import { look } from '../js/art/look.js';
import { BACKS, CLOTHS, COATS, SUITS } from '../js/art/styles.js';
import { layoutSpeech } from '../js/art/ui.js';
import { Store, memory } from '../js/core/store.js';
import { stackedDeck } from '../js/game/deck.js';
import { today } from '../js/game/ledger.js';
import { Seat } from '../js/game/seat.js';
import { PLAIN, RESERVE, SHELVES } from '../js/game/wardrobe.js';
import { C, RAMPS } from '../js/gfx/palette.js';
import { BOOKS, fill } from '../js/i18n/index.js';
import { Folder } from '../js/scenes/folder.js';
import { Menu } from '../js/scenes/menu.js';
import { Shop } from '../js/scenes/shop.js';
import { Table } from '../js/scenes/table.js';
import { DEVICES, WIDE } from './devices.js';
import { Stage } from './stage.js';

const seat = (save = {}) => { const store = new Store(memory()); store.set({ balance: 1000, bet: 50, ...save }); return new Seat(store); };
const all = Object.entries(SHELVES).flatMap(([slot, shelf]) => Object.entries(shelf).map(([id, price]) => ({ slot, id, price })));

test('każda rzecz ma wzór, cenę, nazwę i kwestię Bolca', () => {
  for (const [slot, styles] of Object.entries({ cloth: CLOTHS, back: BACKS, coat: COATS, suit: SUITS })) {
    const ids = Object.keys(SHELVES[slot]);
    assert.deepEqual(Object.keys(styles), ids, slot);
    for (const book of Object.values(BOOKS)) { assert.deepEqual(Object.keys(book.shop.items[slot]), ids); assert.deepEqual(Object.keys(book.say.shop[slot]), ids); }
    assert.equal(SHELVES[slot][PLAIN[slot]], 0, `${slot}: pierwsza rzecz jest za darmo`);
    const prices = Object.values(SHELVES[slot]);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b), `${slot}: od najtańszej`);
  }
});

test('zakup: monety schodzą, rzecz od razu jest w użyciu i zostaje po ponownym otwarciu', () => {
  const at = seat({ balance: 1500, bet: 500 });
  assert.ok(at.buy('cloth', 'burgundy'));
  assert.deepEqual([at.balance, at.wardrobe.worn.cloth, at.session.net, at.ledger.net], [1000, 'burgundy', 0, 0], 'zakup to nie przegrana');
  assert.ok(!at.buy('cloth', 'burgundy'), 'drugi raz się nie da');
  assert.ok(!at.buy('cloth', 'emerald'), 'darmowych też nie');
  assert.ok(!at.buy('cloth', 'plum'), 'za drogie');
  assert.ok(at.buy('coat', 'black'));
  assert.deepEqual([at.balance, at.bet], [400, 400], 'stawka nie jest większa niż portfel');
  at.wardrobe.wear('cloth', 'emerald');
  at.wardrobe.wear('suit', 'domino');
  const again = new Seat(new Store(at.store.storage));
  assert.deepEqual(again.wardrobe.worn, { ...PLAIN, coat: 'black' }, 'niekupionego nie da się założyć');
  assert.ok(again.wardrobe.has('cloth', 'burgundy'));
  again.forget();
  assert.deepEqual([again.wardrobe.worn, again.wardrobe.owned.size], [PLAIN, 0], 'nowy początek zabiera też ozdoby');
});

test('Bolec nie bierze ostatnich monet, więc po zakupach zawsze da się grać', () => {
  const poor = seat({ balance: SHELVES.back.navy + RESERVE - 1 });
  assert.ok(!poor.buy('back', 'navy'));
  assert.ok(seat({ balance: SHELVES.back.navy + RESERVE }).buy('back', 'navy'));
  const rich = seat({ balance: 1e6 });
  for (const { slot, id, price } of all) assert.equal(rich.buy(slot, id), price > 0, id);
  assert.equal(rich.balance, 1e6 - all.reduce((sum, { price }) => sum + price, 0));
  assert.deepEqual(rich.wardrobe.wanted, []);
});

test('z uszkodzonego zapisu zostaje to, co ma sens', () => {
  for (const wardrobe of [5, 'x', [], { owned: 5, worn: 7 }, { owned: [null, 7, 'cloth', 'cloth.xx', 'constructor.name'], worn: { cloth: 'plum', coat: 'toString', suit: null } }]) {
    const at = seat({ wardrobe });
    assert.deepEqual([at.wardrobe.worn, at.wardrobe.owned.size], [PLAIN, 0], JSON.stringify(wardrobe));
  }
  assert.equal(seat({ wardrobe: { owned: ['cloth.plum'], worn: { cloth: 'plum' } } }).wardrobe.worn.cloth, 'plum');
});

/** Gra z menu, sklepikiem i stołem. */
async function visit(save = {}, device = DEVICES[3]) {
  const stage = new Stage(device, { balance: 1500, played: 30, met: true, asked: true, ledger: { visit: today() }, ...save });
  stage.start({ menu: Menu, shop: Shop, table: Table, folder: Folder }, 'menu');
  await stage.run(0.4);
  stage.press('shop');
  await stage.run(1);
  return stage;
}

test('przymierzanie: od razu na stole, a bez zakupu wszystko wraca na miejsce', async () => {
  const stage = await visit();
  assert.ok(BOOKS.pl.say.shop.first.includes(stage.scene.joker.text), 'za pierwszym razem Bolec tłumaczy, co to za miejsce');
  for (const { slot, id, price } of all) {
    if (!price) continue;
    if (stage.scene.slot !== slot) stage.press(`tab-${slot}`);
    stage.press(`item-${id}`);
    await stage.run(0.5, { draw: 5 });
    assert.equal(look[slot], id);
    assert.ok(BOOKS.pl.say.shop[slot][id].includes(stage.scene.joker.text), `${slot}.${id}: Bolec mówi o tej rzeczy`);
    assert.equal(stage.can('buy'), price + RESERVE <= 1500, `${id} za ${price}`);
    for (const other of Object.keys(PLAIN)) if (other !== slot) assert.equal(look[other], PLAIN[other], `${id}: reszta zostaje, jaka była`);
  }
  stage.press('exit');
  assert.equal(stage.name, 'menu');
  assert.deepEqual([{ ...look }, stage.game.seat.balance], [PLAIN, 1500]);
});

test('zakup przy ladzie: licznik schodzi do portfela, a sukno leży potem na stole', async () => {
  const stage = await visit(), { seat: at } = stage.game, colors = (ramp) => RAMPS[ramp].map((_, i) => C[ramp + i]);
  stage.press('item-burgundy');
  await stage.run(0.7);
  stage.press('buy');
  stage.press('buy'); // zaraz po zakupie to już przycisk wyjścia, więc drugie stuknięcie niczego nie robi
  assert.equal(stage.name, 'shop');
  await stage.run(2.5, { draw: 6 });
  assert.deepEqual([at.balance, stage.scene.shown, stage.scene.chips.size], [1000, 1000, 0]);
  assert.ok(stage.shows('1 000') || stage.shows('1 000'), 'licznik');
  stage.press('buy');
  assert.equal(stage.name, 'menu');
  for (const [cloth, ramp] of [['burgundy', 'r'], ['emerald', 'e']]) {
    at.wardrobe.wear('cloth', cloth);
    stage.game.go('table', {});
    await stage.run(0.5);
    const { at: { cx, panelY } } = stage.scene, pixel = stage.draw().get(cx, panelY - 24);
    assert.ok(colors(ramp).includes(pixel), `${cloth}: kolor ${pixel}`);
    stage.game.go('menu');
  }
});

test('szybkie palce: zakup w pół obrotu karty i skakanie po rewersach', async () => {
  const stage = await visit(), { seat: at } = stage.game;
  stage.press('tab-back');
  stage.press('item-stars');
  stage.press('item-paws');
  await stage.run(0.05);
  stage.press('buy');
  assert.deepEqual([stage.name, at.balance, at.wardrobe.worn.back], ['shop', 700, 'paws'], 'kupione to, co wybrane, choć karta jeszcze się obraca');
  await stage.run(2, { draw: 6 });
  assert.deepEqual([look.back, stage.scene.dealer.cards[1].turn, stage.scene.shown], ['paws', 0, 700]);
  stage.press('item-navy');
  stage.press('exit'); // wyjście w pół obrotu
  await stage.run(0.5);
  assert.equal(look.back, 'paws');
});

test('ozdoby nie zmieniają kart ani wyniku', () => {
  const results = [{}, { owned: all.map(({ slot, id }) => `${slot}.${id}`), worn: { cloth: 'plum', back: 'stars', coat: 'queen', suit: 'domino' } }].map((wardrobe) => {
    const at = seat({ wardrobe });
    for (const deck of ['10♠ 6♥ 9♦ 10♦ K♣', 'A♠ 6♥ K♦ 10♦', '10♠ 9♥ 10♦ 8♦']) { at.deal(stackedDeck(deck)); if (at.playing) at.act('stand'); }
    return [at.balance, at.session.net, at.session.count];
  });
  assert.deepEqual(results[0], results[1]);
});

test('stuknięta kotka, karta, Bolec i sukno otwierają swoje półki', async () => {
  for (const device of [DEVICES[0], DEVICES[6], WIDE[1], WIDE[5]]) {
    const stage = await visit({}, device), { scene } = stage, { at } = scene;
    await stage.run(1.5);
    const spots = { coat: [at.shuffler[0] + 14, at.shuffler[1] - 6], back: [scene.dealer.x + 60, scene.dealer.y + 30], suit: [scene.face[0], scene.face[1] - 6], cloth: [at.cx, at.dealerY + CARD_H + 34] };
    for (const [slot, point] of Object.entries(spots)) {
      scene.tap(...point);
      assert.equal(scene.slot, slot, `${device[0]}: ${slot}`);
      await stage.run(0.4);
    }
  }
});

test('dymek nie zasłania nazwy rzeczy na żadnym telefonie', async () => {
  for (const device of DEVICES) {
    const stage = await visit({}, device), { at } = stage.scene, sign = at.dealerY + CARD_H + 9 + 21;
    for (const [lang, { say }] of Object.entries(BOOKS)) {
      for (const text of JSON.stringify(say.shop).match(/"[^"]*"(?=[,\]])/g)) {
        const top = at.bubble.bottom - layoutSpeech(fill(JSON.parse(text), { name: 'Przemysława' }), at.bubble.width).height - 14;
        assert.ok(top > sign, `${device[0]}, ${lang}: dymek od ${top}, nazwa do ${sign}: ${text}`);
      }
    }
  }
});

test('czerwona kropka przy sklepiku: dopiero po pierwszych rękach, gdy jest za co kupić, i tylko do pierwszej wizyty', () => {
  assert.ok(!seat().tempted, 'nowy gracz najpierw gra');
  assert.ok(seat({ played: 5 }).tempted);
  assert.ok(!seat({ played: 5, balance: 200 }).tempted, 'nie ma za co');
  assert.ok(!seat({ played: 5, balance: 1e6, wardrobe: { owned: all.map(({ slot, id }) => `${slot}.${id}`) } }).tempted, 'nie ma czego');
});
