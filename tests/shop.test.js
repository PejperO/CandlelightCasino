/* Sklepik Bolca: zakupy, przymierzanie i to, że ozdoby zmieniają tylko wygląd. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARD_H } from '../js/art/cards.js';
import { royal10 } from '../js/art/font.js';
import { look } from '../js/art/look.js';
import { BACKS, CLOTHS, COATS, DYES, INKS, LOFTS, SUITS, VAULTS } from '../js/art/styles.js';
import { layoutSpeech } from '../js/art/ui.js';
import { Store, memory } from '../js/core/store.js';
import { stackedDeck } from '../js/game/deck.js';
import { EXTRA, gameDay } from '../js/game/ledger.js';
import { House } from '../js/game/house.js';
import { ANNEX, FINE, PLAIN, RESERVE, SHELVES } from '../js/game/wardrobe.js';
import { C, RAMPS } from '../js/gfx/palette.js';
import { BOOKS, fill } from '../js/i18n/index.js';
import { DEVICES } from './devices.js';
import { Stage } from './stage.js';

const guest = (save = {}) => { const store = new Store(memory()); store.set({ balance: 1000, ...save }); return new House(store).guest; };
const all = Object.entries(SHELVES).flatMap(([slot, shelf]) => Object.entries(shelf).map(([id, price]) => ({ slot, id, price })));

test('każda rzecz ma wzór, cenę, nazwę i kwestię Bolca', () => {
  for (const [slot, styles] of Object.entries({ cloth: CLOTHS, loft: LOFTS, vault: VAULTS, back: BACKS, coat: COATS, suit: SUITS })) {
    const ids = Object.keys(SHELVES[slot]);
    assert.deepEqual(Object.keys(styles), ids, slot);
    for (const book of Object.values(BOOKS)) { assert.deepEqual(Object.keys(book.shop.items[slot]), ids); assert.deepEqual(Object.keys(book.say.shop[slot]), ids); }
    assert.equal(SHELVES[slot][PLAIN[slot]], 0, `${slot}: pierwsza rzecz jest za darmo`);
    const prices = Object.values(SHELVES[slot]);
    if (ANNEX.includes(slot)) assert.ok(ids.every((id) => INKS[id]) && prices.slice(1).every((price) => price >= FINE), `${slot}: każde sukno ma nadruk, a odznaka za zwykłą półkę się nie cofa`);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b), `${slot}: od najtańszej`);
  }
});

test('zakup: monety schodzą, rzecz od razu jest w użyciu i zostaje po ponownym otwarciu', () => {
  const at = guest({ balance: 1500 });
  assert.ok(at.buy('cloth', 'burgundy'));
  assert.deepEqual([at.balance, at.wardrobe.worn.cloth, at.ledger.net], [1000, 'burgundy', 0], 'zakup to nie przegrana');
  assert.ok(!at.buy('cloth', 'burgundy'), 'drugi raz się nie da');
  assert.ok(!at.buy('cloth', 'emerald'), 'darmowych też nie');
  assert.ok(!at.buy('cloth', 'plum'), 'za drogie');
  assert.ok(at.buy('coat', 'black'));
  assert.equal(at.balance, 400);
  at.wardrobe.wear('cloth', 'emerald');
  at.wardrobe.wear('suit', 'domino');
  const again = new House(new Store(at.store.storage)).guest;
  assert.deepEqual(again.wardrobe.worn, { ...PLAIN, coat: 'black' }, 'niekupionego nie da się założyć');
  assert.ok(again.wardrobe.has('cloth', 'burgundy'));
  again.forget();
  assert.deepEqual([again.wardrobe.worn, again.wardrobe.owned.size], [PLAIN, 0], 'nowy początek zabiera też ozdoby');
});

test('Bolec nie bierze ostatnich monet, więc po zakupach zawsze da się grać', () => {
  const poor = guest({ balance: SHELVES.back.navy + RESERVE - 1 });
  assert.ok(!poor.buy('back', 'navy'));
  assert.ok(guest({ balance: SHELVES.back.navy + RESERVE }).buy('back', 'navy'));
  const rich = guest({ balance: 1e6 });
  for (const { slot, id, price } of all) assert.equal(rich.buy(slot, id), price > 0, id);
  assert.equal(rich.balance, 1e6 - all.reduce((sum, { price }) => sum + price, 0));
  assert.deepEqual(rich.wardrobe.wanted(), []);
  assert.equal(Object.keys(DYES).length, [CLOTHS, LOFTS, VAULTS].flatMap(Object.keys).length, 'każde sukno ma własną nazwę');
});

test('z uszkodzonego zapisu zostaje to, co ma sens', () => {
  for (const wardrobe of [5, 'x', [], { owned: 5, worn: 7 }, { owned: [null, 7, 'cloth', 'cloth.xx', 'constructor.name'], worn: { cloth: 'plum', coat: 'toString', suit: null } }]) {
    const at = guest({ wardrobe });
    assert.deepEqual([at.wardrobe.worn, at.wardrobe.owned.size], [PLAIN, 0], JSON.stringify(wardrobe));
  }
  assert.equal(guest({ wardrobe: { owned: ['cloth.plum'], worn: { cloth: 'plum' } } }).wardrobe.worn.cloth, 'plum');
});

/** Cała gra, a gracz wchodzi z sali do sklepiku. */
async function visit(save = {}, device = DEVICES[0]) {
  const stage = new Stage(device, { balance: 1500, played: 30, key: true, ledger: { visit: gameDay(), badges: { [EXTRA]: gameDay() } }, ...save });
  stage.start('hall');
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
    if (stage.can('veil') && stage.scene.fine !== price >= FINE) stage.press('veil');
    stage.press(`item-${id}`);
    await stage.run(0.5, { draw: 5 });
    assert.equal(look[slot], id);
    assert.ok(BOOKS.pl.say.shop[slot][id].includes(stage.scene.joker.text), `${slot}.${id}: Bolec mówi o tej rzeczy`);
    assert.equal(stage.can('buy'), price + RESERVE <= 1500, `${id} za ${price}`);
    for (const other of Object.keys(PLAIN)) if (other !== slot) assert.equal(look[other], PLAIN[other], `${id}: reszta zostaje, jaka była`);
  }
  stage.press('exit');
  assert.equal(stage.name, 'hall');
  assert.deepEqual([{ ...look }, stage.game.guest.balance], [PLAIN, 1500]);
});

test('zakup przy ladzie: licznik schodzi do portfela, a sukno leży potem na stole', async () => {
  const stage = await visit(), { guest: at } = stage.game, colors = (ramp) => RAMPS[ramp].map((_, i) => C[ramp + i]);
  stage.press('item-burgundy');
  await stage.run(0.7);
  stage.press('buy');
  stage.press('buy'); // zaraz po zakupie to już przycisk wyjścia, więc drugie stuknięcie niczego nie robi
  assert.equal(stage.name, 'shop');
  await stage.run(2.5, { draw: 6 });
  assert.deepEqual([at.balance, stage.scene.shown, stage.scene.chips.size], [1000, 1000, 0]);
  assert.ok(stage.shows('1 000') || stage.shows('1 000'), 'licznik');
  stage.press('buy');
  assert.equal(stage.name, 'hall');
  for (const [cloth, ramp] of [['burgundy', 'r'], ['emerald', 'e']]) {
    at.wardrobe.wear('cloth', cloth);
    stage.game.go('blackjack');
    await stage.run(0.5);
    const { at: { cx, panelY } } = stage.scene, pixel = stage.draw().get(cx, panelY - 24);
    assert.ok(colors(ramp).includes(pixel), `${cloth}: kolor ${pixel}`);
    stage.game.go('hall');
  }
});

test('sukno na inne piętro: półka czeka na klucz, a kupione leży tylko tam', async () => {
  const shut = await visit({ key: false, ledger: { visit: gameDay() } });
  assert.ok(!shut.can('tab-loft') && !shut.can('tab-vault'));
  const stage = await visit({ balance: 50000 }), { guest: at } = stage.game;
  stage.press('tab-loft');
  stage.press('item-lilies');
  await stage.run(0.7, { draw: 6 });
  stage.press('buy');
  await stage.run(2.5);
  assert.deepEqual([at.balance, at.wardrobe.worn.loft, at.wardrobe.worn.cloth], [35000, 'lilies', 'emerald']);
  const colors = async (scene) => { stage.open(scene); await stage.run(0.5); const s = stage.draw(), { at: { arcY, panelY } } = stage.scene; return [...s.px.subarray((arcY + 24) * s.w, (panelY - 4) * s.w)]; };
  const count = (px, ramp) => px.filter((c) => c >= C[`${ramp}0`] && c <= C[`${ramp}5`]).length / px.length;
  assert.ok(count(await colors('tower-roulette'), 'n') > count(await colors('roulette'), 'n') + 0.3, 'na wieży fiolet, w sali dalej szmaragd');
});

test('szybkie palce: zakup w pół obrotu karty i skakanie po rewersach', async () => {
  const stage = await visit(), { guest: at } = stage.game;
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
    const at = guest({ wardrobe }), seat = new House(at.store).seat('blackjack');
    for (const deck of ['10♠ 6♥ 9♦ 10♦ K♣', 'A♠ 6♥ K♦ 10♦', '10♠ 9♥ 10♦ 8♦']) { seat.deal(stackedDeck(deck)); if (seat.playing) seat.act('stand'); }
    return [seat.balance, seat.session.net, seat.session.count];
  });
  assert.deepEqual(results[0], results[1]);
});

test('stuknięta kotka, karta, Bolec i sukno otwierają swoje półki', async () => {
  for (const device of [DEVICES[0], DEVICES[7], DEVICES[13]]) {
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

test('dymek nie zasłania nazwy rzeczy na żadnym ekranie', async () => {
  for (const device of DEVICES) {
    const stage = await visit({}, device), { at } = stage.scene, names = Object.values(BOOKS).flatMap(({ shop }) => Object.values(shop.items).flatMap((shelf) => Object.values(shelf).flat()));
    const left = at.cx - Math.max(...names.map((name) => royal10.measure(name))) / 2, sign = at.dealerY + CARD_H + 9 + 21;
    if (at.bubble.x + at.bubble.width < left) continue; // nazwa leży wtedy obok dymka
    for (const [lang, { say }] of Object.entries(BOOKS)) {
      for (const text of JSON.stringify(say.shop).match(/"[^"]*"(?=[,\]])/g)) {
        const top = at.bubble.bottom - layoutSpeech(fill(JSON.parse(text), { name: 'Przemysława' }), at.bubble.width).height - 14;
        assert.ok(top > sign, `${device[0]}, ${lang}: dymek od ${top}, nazwa do ${sign}: ${text}`);
      }
    }
  }
});

test('czerwona kropka przy sklepiku: dopiero po pierwszych rękach, gdy jest za co kupić, i tylko do pierwszej wizyty', () => {
  assert.ok(!guest().tempted, 'nowy gracz najpierw gra');
  assert.ok(guest({ played: 5 }).tempted);
  assert.ok(!guest({ played: 5, balance: 200 }).tempted, 'nie ma za co');
  assert.ok(!guest({ played: 5, balance: 1e6, wardrobe: { owned: all.map(({ slot, id }) => `${slot}.${id}`) } }).tempted, 'nie ma czego');
});
