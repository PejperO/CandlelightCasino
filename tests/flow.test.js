/* Cała gra od kurtyny do podsumowania: przejścia między scenami, samouczek, język i przegląd rąk. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { small7 } from '../js/art/font.js';
import { STEPS } from '../js/core/trail.js';
import { cards, stackedDeck, total } from '../js/game/deck.js';
import { today } from '../js/game/ledger.js';
import { BOOKS, find, language, t } from '../js/i18n/index.js';
import { Cellar } from '../js/scenes/cellar.js';
import { Folder } from '../js/scenes/folder.js';
import { Hello } from '../js/scenes/hello.js';
import { Lesson } from '../js/scenes/lesson.js';
import { Menu } from '../js/scenes/menu.js';
import { Shop } from '../js/scenes/shop.js';
import { Splash } from '../js/scenes/splash.js';
import { Summary } from '../js/scenes/summary.js';
import { Table } from '../js/scenes/table.js';
import { DEVICES, WIDE } from './devices.js';
import { Stage, calm, play } from './stage.js';

const SCENES = { splash: Splash, hello: Hello, menu: Menu, table: Table, lesson: Lesson, summary: Summary, folder: Folder, shop: Shop, cellar: Cellar };

/** Przechodzi samouczek: DALEJ, karty z wystawy i ruch pod koroną, co akurat jest. */
async function study(stage) {
  const pressed = [];
  for (let i = 0; !stage.scene.ending; i++) {
    assert.ok(i < 400, `samouczek utknął w scenie ${stage.scene.step}`);
    await stage.run(0.4);
    const ids = ['card-0', 'card-1', 'card-2', 'hit', 'stand', 'double', 'split', 'next'].filter((id) => stage.can(id));
    const id = ids.find((name) => !pressed.includes(name) || !name.startsWith('card'));
    if (!id) continue;
    stage.press(id);
    pressed.push(id);
  }
  return pressed;
}

test('droga przez całą grę: kurtyna, imię, menu, samouczek, Szkółka, podsumowanie, menu', async () => {
  const stage = new Stage(DEVICES[3]), { seat } = stage.game;
  stage.start(SCENES, 'splash');
  await stage.run(1.5, { draw: 6 });
  stage.press('enter');
  assert.equal(stage.name, 'hello');
  await stage.run(1.5, { draw: 6 });
  assert.ok(stage.says('hello.ask'), 'Bolec pyta o imię');
  for (const letter of ['o', 'l', 'z', 'erase', 'a']) stage.press(`key-${letter}`);
  stage.press('done');
  await stage.until(() => stage.name === 'menu');
  assert.equal(seat.ledger.name, 'Ola');
  await stage.run(2, { draw: 6 });
  assert.ok(stage.says('menu.first'), 'pierwsze powitanie');
  stage.press('tile-lesson');
  assert.equal(stage.name, 'lesson');
  await study(stage);
  assert.equal(seat.balance, 1000, 'nauka nic nie kosztuje');
  assert.equal(seat.session.count, 0);
  stage.press('school');
  assert.equal(stage.name, 'table');
  await stage.run(1.5);
  assert.ok(stage.scene.school && stage.says('welcome.graduate'), 'Bolec wita absolwenta');
  stage.decks.push('10♠ 6♥ 7♦ 10♦ K♣', '10♠ 9♥ 10♦ 8♦');
  await play(stage, 'deal', 'hit');
  await play(stage, 'deal', 'stand');
  stage.press('sum');
  assert.equal(stage.name, 'summary');
  await stage.run(4, { draw: 6 });
  assert.equal(stage.scene.session.count, 2);
  assert.equal(stage.scene.session.mistakes.length, 1);
  stage.press('more');
  assert.equal(stage.name, 'table');
  assert.ok(stage.scene.school, 'wraca do tego samego trybu');
  await stage.run(1);
  stage.press('visit'); // przy drugim siadaniu gracz poznaje kartę stałego gościa
  await stage.until((scene) => !scene.paper && calm(scene));
  assert.equal(seat.ledger.visits, 1);
  stage.press('exit');
  assert.equal(stage.name, 'summary', 'wyjście po zagranych rękach prowadzi przez podsumowanie');
  await stage.run(1);
  stage.press('quit');
  assert.equal(stage.name, 'menu');
  assert.equal(seat.session.count, 0, 'nowa sesja');
  stage.press('tile-wild');
  await stage.run(1);
  assert.ok(!stage.scene.school);
  stage.press('exit');
  assert.equal(stage.name, 'menu', 'bez zagranej ręki nie ma czego podsumowywać');
});

test('imię: można go nie podać, dopisać w teczce i się rozmyślić', async () => {
  for (const device of [DEVICES[0], DEVICES[6], WIDE[0]]) {
    const stage = new Stage(device), { ledger } = stage.game.seat;
    stage.start(SCENES, 'splash');
    stage.press('enter');
    await stage.run(1.5, { draw: 6 });
    assert.ok(!stage.can('done'), 'puste imię to jeszcze nie imię');
    stage.press('skip');
    await stage.until(() => stage.name === 'menu');
    assert.equal(ledger.name, '');
    stage.game.go('splash');
    stage.press('enter');
    assert.equal(stage.name, 'menu', 'drugi raz nikt nie pyta');

    const open = async () => { stage.game.go('folder'); await stage.run(1); stage.press('name'); assert.equal(stage.name, 'hello'); await stage.run(1.5, { draw: 6 }); };
    await open();
    assert.ok(stage.says('hello.change'));
    for (const letter of 'żmmmmmmmmmmmmmm') stage.press(`key-${letter}`);
    assert.ok(stage.scene.name.length < 12 && small7.measure(stage.scene.name) <= 54, 'szersze imię nie weszłoby do dymka');
    stage.press('exit');
    assert.deepEqual([stage.name, ledger.name], ['folder', ''], 'wyjście niczego nie zmienia');
    await open();
    for (const letter of 'żaneta') stage.press(`key-${letter}`);
    stage.press('done');
    stage.scene.exit(); // Wstecz zaraz po pieczątce
    assert.deepEqual([stage.name, ledger.name], ['folder', 'Żaneta']);
  }
});

test('Wstecz: w historii leży tyle wpisów, ile kroków naprawdę dzieli scenę od menu', async () => {
  const stage = new Stage(undefined, { ledger: { visit: today() } });
  stage.start(SCENES, 'menu');
  for (const [name, Scene] of Object.entries(SCENES)) {
    assert.equal(name in STEPS, 'exit' in Scene.prototype, `${name}: każda scena z wyjściem musi być w STEPS`);
    if (!(name in STEPS)) continue;
    stage.game.go('table');
    stage.decks.push('10♠ 6♥ 9♦ 10♦ K♣');
    await stage.run(0.6);
    await play(stage, 'deal', 'stand'); // po zagranej ręce droga jest najdłuższa, przez podsumowanie
    if (name !== 'table') stage.game.go(name);
    let steps = 0;
    while (stage.name !== 'menu') { stage.scene.exit(); steps++; }
    assert.equal(steps, STEPS[name], name);
  }
});

test('samouczek: każda scena, w obu językach, na telefonie i laptopie', async () => {
  await Promise.all([[DEVICES[0], 'pl'], [DEVICES[6], 'en'], [WIDE[0], 'en'], [WIDE[5], 'pl']].map(async ([device, lang]) => {
    const stage = new Stage(device, { lang });
    stage.start(SCENES, 'lesson');
    const pressed = await study(stage);
    assert.deepEqual(pressed.filter((id) => !id.startsWith('card') && id !== 'next'), ['hit', 'stand', 'hit', 'double', 'split'], `${device[0]} ${lang}`);
    assert.equal(stage.scene.step, 7);
    await stage.run(1);
    stage.press('wild');
    assert.equal(stage.name, 'table');
  }));
});

test('samouczek: karty w talii pasują do tego, co mówi Bolec', async () => {
  const stage = new Stage(DEVICES[3]), results = [];
  stage.start(SCENES, 'lesson');
  const { add } = stage.scene.sandbox.session.constructor.prototype;
  stage.scene.sandbox.session.add = function (record) { results.push([record.net, record.hands.map((hand) => total(cards(hand.cards)).sum), total(cards(record.dealer)).sum]); add.call(this, record); };
  await study(stage);
  assert.deepEqual(results, [[50, [19], 26], [-50, [26], 17], [75, [21], 15], [100, [21], 19], [100, [20, 19], 23]]);
});

test('samouczka można przerwać w dowolnej chwili i zacząć od nowa', async () => {
  const stage = new Stage(DEVICES[0]);
  stage.start(SCENES, 'menu');
  for (const seconds of [0.1, 0.7, 2, 4.5, 8]) {
    stage.press('tile-lesson');
    for (let at = 0; at < seconds; at += 0.5) {
      await stage.run(0.5);
      for (const id of ['next', 'card-0', 'card-1', 'card-2', 'hit']) if (stage.can(id)) { stage.press(id); break; }
    }
    stage.press('exit');
    assert.equal(stage.name, 'menu');
    await stage.run(0.6);
  }
  stage.press('tile-lesson');
  await study(stage);
});

test('język: przełącznik w menu działa od razu i zostaje na następny raz', async () => {
  const stage = new Stage(DEVICES[3], { lang: 'pl' });
  stage.start(SCENES, 'menu');
  await stage.run(1);
  stage.press('language');
  assert.equal(language(), 'en');
  stage.draw();
  assert.ok(stage.spots.get('tile-wild').label.startsWith(BOOKS.en.menu.wild[0][0]));
  await stage.run(0.3);
  assert.ok(BOOKS.en.say.menu.english.includes(stage.scene.joker.text), 'Bolec przechodzi na angielski');
  stage.press('language');
  assert.equal(language(), 'pl');
});

test('w menu Bolec nie zasłania logo na żadnym telefonie', async () => {
  for (const device of DEVICES) {
    const stage = new Stage(device);
    stage.start(SCENES, 'menu');
    await stage.run(1.5);
    const { at: { logo: [x, y], title, joker: [jx, jy] }, joker: { frame } } = stage.scene;
    let ink = 0, hidden = 0;
    // ostatnia litera słowa JACK, czyli prawy dolny róg logo
    for (let j = Math.round(title.h * 0.55); j < title.h; j++) {
      for (let i = Math.round(title.w * 0.66); i < title.w; i++) {
        if (!title.get(i, j)) continue;
        const fx = x + i - (jx - 52), fy = y + j - (jy - 62);
        ink++;
        if (fx >= 0 && fy >= 0 && fx < frame.w && fy < frame.h && frame.get(fx, fy)) hidden++;
      }
    }
    assert.ok(hidden / ink < 0.2, `${device[0]}: zasłonięte ${Math.round((hidden / ink) * 100)}% litery K`);
  }
});

test('nie widać, gdzie kończy się rysunek Bolca, a w poziomie cały mieści się na ekranie', async () => {
  for (const [device, name] of [[DEVICES[0], 'menu'], [DEVICES[3], 'menu'], [DEVICES[19], 'menu'], [WIDE[0], 'menu'], [WIDE[5], 'menu'], [WIDE[0], 'folder'], [WIDE[5], 'folder']]) {
    const stage = new Stage(device);
    stage.start(SCENES, name);
    await stage.run(1.6);
    const { scene: { joker, at }, screen: { w, h, portrait } } = stage, [jx, jy] = at.joker, floor = at.floor ?? h;
    for (const mood of ['idle', 'happy', 'shock', 'wink', 'cheeky']) {
      joker.say('Hej.', mood);
      await stage.run(0.8);
      const { frame } = joker, note = `${device[0]}, ${name}, ${mood}`;
      const inked = (y) => Array.from({ length: frame.w }, (_, x) => x).filter((x) => frame.get(x, y - jy + 62)).map((x) => x + jx - 52);
      const last = inked(floor - 1), deeper = inked(floor + 6); // podskakuje o parę pikseli, więc musi go starczyć głębiej niż do krawędzi
      assert.ok(last.length > 40 && deeper.length > last.length * 0.85, `${note}: widać dolny brzeg`);
      if (portrait) assert.ok(last.at(-1) < at.tiles[0][0] + at.tiles[0][2], `${note}: rękaw wystaje obok kafelka`);
      for (let y = jy - 62; y < floor; y++) for (const x of inked(y)) assert.ok(x >= 0 && x < w, `${note}: poza ekranem`);
    }
  }
});

test('podsumowanie: przewijanie, same błędy, powrót i brak wyjścia poza paragon', async () => {
  for (const device of [DEVICES[0], DEVICES[6], WIDE[0], WIDE[5]]) {
    const stage = new Stage(device, { balance: 5000 }), { seat } = stage.game;
    for (let i = 0; i < 25; i++) {
      seat.deal();
      if (seat.round.phase === 'insurance') seat.insure(false);
      while (seat.playing) seat.act(i % 5 ? seat.advice.best : 'hit');
    }
    seat.deal(stackedDeck('10♠ 6♥ 9♦ 10♦ 5♣'));
    seat.act('hit'); // przynajmniej jeden błąd jest zawsze
    stage.start(SCENES, 'summary', {});
    await stage.run(4, { draw: 10 });
    const { scene } = stage;
    assert.ok(scene.stamped, 'pieczątka spadła');
    assert.ok(scene.joker.text, 'Bolec podsumował');
    assert.ok(scene.limit > 100, 'jest co przewijać');
    scene.wheel(500);
    assert.ok(scene.scroll > 100);
    await stage.run(1.5, { draw: 10 });
    assert.ok(!scene.joker.here, 'Bolec schodzi z drogi');
    for (const by of [1e5, -1e5]) scene.wheel(by);
    assert.equal(scene.scroll, 0);
    scene.tap(60, 120);
    for (let y = 120; y > 40; y -= 8) scene.drag(60, y);
    scene.drop();
    assert.ok(scene.scroll >= 72, 'lista idzie za palcem');
    await stage.run(2);
    scene.wheel(-1e5);
    const { limit } = scene;
    for (let i = 0; !stage.can('only'); i++) { assert.ok(i < 99, `${device[0]}: nie widać przycisku z samymi błędami, przewinięte ${scene.scroll} z ${scene.limit}`); scene.wheel(40); }
    stage.press('only');
    assert.ok(scene.only && scene.limit <= limit);
    stage.press('only');
    assert.equal(scene.limit, limit);
  }
});

test('Bolec w podsumowaniu schodzi z listy, a stuknięta liczba przywołuje go z wyjaśnieniem', async () => {
  for (const device of [...DEVICES, WIDE[0], WIDE[5]]) for (const hands of [1, 3]) {
    const stage = new Stage(device), { seat } = stage.game, note = `${device[0]}, rąk: ${hands}`;
    for (let i = 0; i < hands; i++) { stage.decks.push('10♠ 9♥ 9♦ 8♦'); seat.deal(stage.game.rig()); seat.act('stand'); }
    stage.start(SCENES, 'summary', {});
    const { scene } = stage, { joker, sheet } = scene, poke = (row) => { scene.tap(sheet.x + 40, sheet.y + row - (scene.list ? 0 : scene.scroll)); scene.drop(); };
    await stage.run(2.8);
    assert.ok(joker.here && joker.text, `${note}: najpierw ocena`);
    await stage.run(12);
    assert.ok(!joker.speech, `${note}: przeczytany dymek znika`);
    assert.ok(!(joker.here && scene.covers), `${note}: Bolec siedzi na liście`);
    for (const [row, topic] of [[62, 'cost'], [75, 'luck'], [28, 'rest'], [120, 'rest']]) {
      poke(row);
      assert.ok(joker.here && find(`say.summary.explain.${topic}`).includes(joker.text), `${note}: ${topic}`);
    }
    scene.wheel(500);
    assert.ok(!joker.here, `${note}: kto przewija, ten chce czytać`);
    scene.tap(sheet.x + 40, sheet.y + 30);
    scene.drag(sheet.x + 40, sheet.y + 10);
    scene.drop();
    assert.ok(!joker.here, `${note}: przesunięcie to nie stuknięcie`);
  }
});

test('podsumowanie po jednej ręce i bez żadnych ruchów też działa', async () => {
  const stage = new Stage(DEVICES[0]);
  stage.decks.push('A♠ 9♥ K♦ 7♣');
  stage.start(SCENES, 'table', {});
  await stage.run(0.6);
  await play(stage, 'deal');
  stage.press('sum');
  await stage.run(4, { draw: 6 });
  assert.equal(stage.scene.session.grade, null);
  assert.ok(find('say.summary.short').includes(stage.scene.joker.text));
  assert.ok(stage.voice.includes(t('summary.title')));
});
