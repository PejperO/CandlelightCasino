/* Scenki: wstęp, który da się przejść i pominąć, i to, że każda kwestia mieści się w dymku. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { royal10, small7 } from '../js/art/font.js';
import { chamber } from '../js/art/story/chamber.js';
import { drawReel, reelOf } from '../js/art/story/credits.js';
import { layoutSpeech } from '../js/art/ui.js';
import { Store, memory } from '../js/core/store.js';
import { START } from '../js/game/guest.js';
import { BILL, COATS, Story, TOTAL } from '../js/game/story.js';
import { Surface } from '../js/gfx/surface.js';
import { BOOKS } from '../js/i18n/index.js';
import { DEVICES } from './devices.js';
import { Stage } from './stage.js';

const HD = DEVICES[0], PHONE = DEVICES[13];
const walk = (node, path = '') => (typeof node === 'string' ? [[path, node]] : Object.entries(node).flatMap(([key, next]) => walk(next, `${path}.${key}`)));

test('wstęp: można go pominąć, a worek i tak czeka; z księgi ogląda się go jeszcze raz bez worka i można zmienić imię', async () => {
  for (const device of [HD, PHONE]) {
    const stage = new Stage(device, { met: [] }), { guest } = stage.game;
    stage.start('gate');
    await stage.run(1);
    stage.press('enter');
    await stage.until(() => stage.name === 'prologue');
    stage.press('skip');
    assert.equal(stage.name, 'hello', 'o imię Bolec pyta zawsze');
    stage.press('skip');
    await stage.until(() => stage.name === 'hall');
    assert.ok(stage.shows('0') && guest.balance === 1000, 'w zapisie monety są od razu');
    await stage.run(6);
    assert.ok(stage.shows('1 000'));
    stage.start('folder');
    stage.game.go('prologue', { replay: true });
    await stage.until(() => stage.can('choice-where'), 40);
    stage.press('options');
    const { time } = stage.scene;
    await stage.run(1);
    assert.equal(stage.scene.time, time, 'pod ustawieniami film stoi');
    stage.press('option-done');
    stage.press('choice-where');
    await stage.until(() => stage.name === 'hello', 60);
    for (const letter of 'ola') stage.press(`key-${letter}`);
    stage.press('done');
    await stage.until(() => stage.name === 'hall', 60);
    assert.equal(guest.ledger.name, 'Ola');
    assert.ok(stage.shows('1 000'), 'drugiego worka nie ma');
  }
});

test('kwestie ze scenek mieszczą się w trzech wierszach i domykają gwiazdki', () => {
  for (const [lang, { story }] of Object.entries(BOOKS)) {
    for (const [path, text] of walk(story)) {
      assert.equal((text.match(/\*/g) || []).length % 2, 0, `${lang}${path}: ${text}`);
      assert.ok(layoutSpeech(text.replaceAll('{name}', 'Maksymilian').replace('{left}', '9 999'), 130).lines.length <= 3, `${lang}${path}: ${text}`);
    }
  }
});

test('rachunek: pozycje dają dziesięć tysięcy, a płaszczy nie przybywa bez końca', () => {
  assert.deepEqual([TOTAL, BILL[0][1]], [10000, START]);
  const store = new Store(memory()), story = new Story(store);
  assert.deepEqual([story.free, story.coats, story.recall()], [false, COATS.first, false]);
  for (let i = 0; i < 1000; i++) story.end();
  const again = new Story(store);
  assert.deepEqual([again.free, again.coats, again.recall(), again.recall()], [true, COATS.most, true, false], 'Bolec mówi o tym raz');
});

test('to, co zdarza się raz, zostaje w zapisie: kwestie Bolca i echa zza drzwi', async () => {
  const stage = new Stage(HD, { seen: true, balance: 12000, played: 100, ledger: { name: 'Ola' } }), heard = [], { once, echo } = BOOKS.pl.story;
  for (let i = 0; i < 3; i++) { stage.reload('hall'); await stage.run(1.5); heard.push(stage.scene.joker.text); }
  assert.deepEqual(heard.slice(0, 2), [once.rich, once.hundred]);
  assert.ok(!Object.values(once).includes(heard[2]), 'potem zwykłe powitania');
  stage.game.guest.story.end();
  const said = async () => { stage.reload('bar'); await stage.run(1); stage.press('gossip'); await stage.run(0.2); return stage.scene.murmur.text; };
  assert.equal(await said(), echo.barman);
  assert.notEqual(await said(), echo.barman);
});

test('drzwi: rachunek płaci się raz, a po powrocie w portfelu jest tyle, ile było', async () => {
  for (const device of [HD, PHONE]) {
    const stage = new Stage(device, { seen: true, balance: 9000, ledger: { name: 'Ola' } }), { guest } = stage.game;
    const go = async (id) => { await stage.until(() => { stage.scene.nudge?.(); return stage.can(id); }, 60); stage.press(id); };
    stage.start('hall');
    await stage.run(1);
    stage.press('exit');
    stage.press('exit-stay');
    assert.ok(stage.name === 'hall' && stage.can('bar'), 'tabliczkę można odłożyć');
    stage.press('exit');
    stage.press('exit-go');
    await stage.until(() => stage.name === 'porch');
    await go('choice-leave');
    await stage.until(() => stage.scene.next && stage.scene.bills > BILL.length, 40);
    assert.match(stage.scene.joker.text, /Brakuje 1 000/);
    await go('choice-back');
    await stage.until(() => stage.name === 'hall', 20);

    guest.gift(3500);
    stage.press('exit');
    stage.press('exit-go');
    await go('choice-leave');
    await go('choice-pay');
    await stage.until(() => { stage.scene.nudge?.(); return stage.name === 'epilogue'; }, 60);
    assert.equal(guest.balance, 12500, 'w zapisie nic nie ubyło');
    for (let i = 0; i < 6; i++) { assert.equal(stage.scene.part, i); await stage.run(0.3); stage.press('skip'); }
    await stage.until(() => stage.name === 'hall');
    await stage.run(3);
    assert.ok(stage.shows('12 500'));
    assert.match(stage.scene.joker.text, /^Ola\.\.\. Znam to imię/);

    stage.press('exit');
    await go('choice-leave');
    await stage.until(() => { stage.scene.nudge?.(); return stage.name === 'epilogue'; }, 60);
    assert.equal(guest.story.exits, 1, 'drugi raz bez rachunku i bez tabliczki');
  }
});

test('zakończenie: ostrzeżenie zawsze wychodzi żartem, a na koniec zostaje jedna kwestia', async () => {
  const stage = new Stage(HD, { seen: true, ledger: { name: 'Ola' } });
  stage.start('epilogue', { part: 4 });
  for (let i = 0; i < 3; i++) { await stage.until(() => { stage.scene.nudge(); return stage.can('choice-run'); }, 40); stage.press('choice-run'); }
  await stage.until(() => { stage.scene.nudge(); return stage.can('choice-alive'); }, 40);
  assert.equal(stage.can('choice-run'), false);
  stage.press('choice-alive');
  await stage.until(() => { stage.scene.nudge?.(); return stage.name === 'hall'; }, 60);
  assert.equal(stage.game.guest.story.exits, 1);
});

test('w łóżku nic nie wisi: broda jest pod kołdrą, oczy nad nią, a kołdra nie ma dziur. Szafka z obu stron łóżka stoi tam, gdzie powinna', () => {
  for (const [, wide, high, dpr] of DEVICES) {
    const { w, h } = new Stage(['', wide, high, dpr]).screen, { front, chest, at: { head: [cx, y], bowl } } = chamber(w, h, 'floor');
    assert.ok(bowl[0] < cx && chamber(w, h, 'bed').at.bowl[0] > cx, `${w}x${h}, miska po złej stronie`);
    for (const cover of [front, chest]) for (let x = cx - 80; x <= cx + 80; x++) {
      const column = Array.from({ length: h }, (_, i) => cover.get(x, i) > 0), edge = column.indexOf(true);
      assert.ok(column.slice(edge).every(Boolean), `${w}x${h}, dziura w kolumnie ${x - cx}`);
      if (x === cx) assert.ok(edge > y + 8 && edge < y + 17, `${w}x${h}, kołdra ${edge - y} pod środkiem głowy`);
    }
  }
});

test('świece na logo palą się też w napisach', () => {
  const reel = reelOf(BOOKS.pl.credits), [{ art, wicks }] = reel.rows, [dark, lit, later] = [0, 1, 2].map(() => new Surface(384, 216));
  dark.blit(art, 115, 96);
  drawReel(lit, reel, 120, 0);
  drawReel(later, reel, 120, 0.2);
  assert.equal(wicks.length, 2);
  for (const [x, y] of wicks) assert.ok(lit.get(115 + x, 96 + y - 3) !== dark.get(115 + x, 96 + y - 3), 'nad knotem widać płomień');
  assert.notDeepEqual(lit.px, later.px, 'i ten płomień się rusza');
});

test('napisy mieszczą się na najwęższym ekranie i trwają mniej więcej dwie minuty', () => {
  for (const { credits } of Object.values(BOOKS)) {
    const { rows, height } = reelOf(credits);
    assert.ok(rows.every(({ art }) => art.w < 240) && height > 3000 && height < 4200, String(height));
    for (const text of credits.flat()) for (const ch of text) if (ch !== ' ') assert.ok(small7.glyphs.has(ch) && (!/Polecki/.test(text) || royal10.glyphs.has(ch.toUpperCase())), `${ch} w ${text}`);
  }
});
