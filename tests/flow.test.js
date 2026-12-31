/* Cała gra od wrót do podsumowania: przejścia między scenami, imię, samouczek, język i przegląd rozdań. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { small7 } from '../js/art/font.js';
import { STEPS } from '../js/core/trail.js';
import { cards, stackedDeck, total } from '../js/game/deck.js';
import { GAMES, gameDay } from '../js/game/ledger.js';
import { BOOKS, find, language, t } from '../js/i18n/index.js';
import { SCENES } from '../js/scenes/index.js';
import { DEVICES } from './devices.js';
import { Stage, calm, play, sit } from './stage.js';

const HD = DEVICES[0], LAPTOP = DEVICES[4], PHONE = DEVICES[13];

/** Przechodzi samouczek: DALEJ, karty z wystawy i ruch pod koroną, co akurat jest. */
async function study(stage) {
  const pressed = [];
  for (let i = 0; !stage.scene.ending; i++) {
    assert.ok(i < 400, `samouczek utknął w scenie ${stage.scene.step}`);
    await stage.run(0.4);
    const id = ['card-0', 'card-1', 'card-2', 'hit', 'stand', 'double', 'split', 'next'].filter((name) => stage.can(name)).find((name) => !pressed.includes(name) || !name.startsWith('card'));
    if (!id) continue;
    stage.press(id);
    pressed.push(id);
  }
  return pressed;
}

/** Rozdanie przy dowolnym stole, od zakładu po wypłatę. */
async function round(stage, game, deck) {
  stage.decks.push(deck);
  if (game === 'roulette') stage.press('red');
  if (game === 'baccarat') stage.press('player');
  if (game === 'fortune') stage.press('n5');
  if (game === 'craps') stage.press('pass');
  await stage.run(0.6);
  stage.press('deal');
  if (game === 'blackjack' || game === 'holdem' || game === 'oracle') {
    await stage.until(({ phase }) => phase !== 'busy');
    if (game === 'oracle') stage.press('draw');
    if (stage.scene.phase === 'play') stage.press(game === 'holdem' ? 'call' : 'stand');
  }
  await stage.until(({ phase }) => phase === 'bet', 40);
  await stage.until((scene) => calm(scene) && !scene.prize); // monety z premii lecą do licznika, gdy plakietka z odznaką się schowa
}

/** Podbija kartę stałego gościa, jeśli Bolec akurat ją wyciągnął. */
async function signed(stage) {
  for (let i = 0; stage.scene.paper; i++) { assert.ok(i < 20, 'karta nie schodzi ze stołu'); if (stage.can('visit')) stage.press('visit'); await stage.run(1); }
  await stage.until(calm);
}

const DECKS = { oracle: 'K♠ 7♦ K♥ 3♣ 9♠ K♦ 2♥ 2♣', blackjack: '10♠ 9♥ 10♦ 8♦', roulette: 1, baccarat: '9♠ 7♥ K♦ K♣', holdem: 'A♠ A♥ K♦ K♣ 2♠ 7♥ 9♦ J♣ 4♠', bandit: 'goblet', fortune: 'n5', craps: '6-5' };

test('pierwszy wieczór: wrota, imię, sala, wszystkie gry, podsumowania i powrót', async () => {
  const stage = new Stage(HD, { met: [] }), { guest } = stage.game;
  stage.start('gate');
  await stage.run(1.5, { draw: 6 });
  stage.press('enter');
  // wstęp: brama, łóżko i Bolec, który czeka na pytanie
  await stage.until(() => stage.name === 'prologue');
  await stage.until(() => stage.can('choice-who'), 40);
  stage.press('choice-who');
  await stage.until(() => stage.name === 'hello', 40);
  await stage.run(2, { draw: 6 });
  for (const letter of ['o', 'l', 'z', 'erase', 'a']) stage.press(`key-${letter}`);
  stage.press('done');
  await stage.until(() => stage.name === 'prologue');
  assert.equal(guest.ledger.name, 'Ola');
  await stage.until(() => stage.name === 'hall', 40);
  assert.ok(stage.shows('0'), 'portfel czeka na worek');
  await stage.run(6, { draw: 6 });
  assert.ok(stage.shows('1 000'), 'worek wpadł do portfela');
  assert.ok(stage.says('hall.first'), 'pierwsze powitanie');
  let coins = guest.balance;
  for (const game of GAMES) {
    stage.press(game);
    assert.equal(stage.name, game);
    await stage.run(1.5, { draw: 6 });
    await signed(stage);
    coins = guest.balance;
    await round(stage, game, DECKS[game]);
    assert.ok(guest.balance > coins, `${game}: wygrana wchodzi do portfela`);
    assert.equal(stage.scene.shown, guest.balance, game);
    stage.press('exit');
    assert.equal(stage.name, 'summary', 'po zagranym rozdaniu wychodzi się przez podsumowanie');
    await stage.run(3, { draw: 6 });
    assert.ok(stage.scene.joker.text, `${game}: Bolec podsumował`);
    stage.press('more');
    assert.equal(stage.name, game, 'jeszcze gramy');
    await stage.run(1);
    await signed(stage);
    stage.press('exit');
    await stage.run(1);
    stage.press('quit');
    assert.equal(stage.name, 'hall');
    assert.equal(stage.game.seat(game).session.count, 0, 'następnym razem nowe posiedzenie');
    stage.press(game);
    await stage.run(1);
    await signed(stage);
    stage.press('exit');
    assert.equal(stage.name, 'hall', 'bez zagranego rozdania nie ma czego podsumowywać');
    await stage.run(1);
  }
  assert.ok(guest.ledger.badges.tour && guest.ledger.hands === GAMES.length);
});

test('sala: bar jest otwarty, a kot i światła działają', async () => {
  const stage = new Stage(HD, { bar: {}, ledger: { visit: gameDay() } }), { ledger } = stage.game.guest;
  stage.start('hall');
  await stage.run(2, { draw: 6 });
  stage.press('bar');
  assert.equal(stage.name, 'bar');
  await stage.run(2, { draw: 6 });
  assert.ok(stage.says('bar.first') && ledger.knocks === 1);
  stage.press('exit');
  await stage.run(1, { draw: 6 });
  const { at } = stage.scene, dim = () => { const { px } = stage.draw(); return px.slice(); }, bright = dim();
  stage.scene.tap(at.torches[0][0] + 5, at.torches[0][1]);
  assert.notDeepEqual(dim(), bright, 'pochodnia zgasła');
  stage.scene.tap(at.torches[0][0] + 5, at.torches[0][1]);
  stage.scene.tap(at.cat[0] + 15, at.cat[1] + 8);
  assert.equal(ledger.pets, 1);
});

test('pod myszą stół się podświetla i dostaje tabliczkę, a po odjechaniu gaśnie', async () => {
  const stage = new Stage(HD);
  stage.open('hall');
  await stage.run(1);
  for (const game of [...GAMES, 'bar', 'shop', 'folder']) {
    stage.hot = game;
    await stage.run(0.4, { draw: 1 });
    assert.equal(stage.scene.warm[game], 1, game);
    assert.ok(stage.shows(find(`hall.${game}`)[0]), `${game}: tabliczka`);
    stage.hot = null;
    await stage.run(0.4, { draw: 1 });
    assert.equal(stage.scene.warm[game], 0, game);
  }
});

test('podpowiedzi włącza się przy każdym stole osobno i stół to pamięta', async () => {
  for (const game of GAMES) {
    const stage = await sit(game, [], { hints: true });
    stage.press('hints');
    await stage.run(0.3);
    assert.ok(!stage.scene.hints && stage.says('hints.off'), game);
    assert.equal(stage.reload(game).hints, false, `${game}: po odświeżeniu`);
    for (const other of GAMES.filter((name) => name !== game)) assert.equal(stage.game.seat(other).hints, true, `${game} nie zmienia ${other}`);
    stage.press('hints');
    assert.ok(stage.scene.hints, game);
  }
});

test('imię: można go nie podać, dopisać w księdze i się rozmyślić', async () => {
  for (const device of [HD, PHONE]) {
    const stage = new Stage(device), { ledger } = stage.game.guest;
    stage.start('hello');
    await stage.run(1.5, { draw: 6 });
    assert.ok(!stage.can('done'), 'puste imię to jeszcze nie imię');
    stage.press('skip');
    await stage.until(() => stage.name === 'hall');
    assert.equal(ledger.name, '');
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

test('Wstecz: w historii leży tyle wpisów, ile kroków naprawdę dzieli scenę od sali', async () => {
  for (const [name, make] of Object.entries(SCENES)) {
    const stage = new Stage(HD, { balance: 50000, key: true, ledger: { visit: gameDay() } });
    assert.equal(name in STEPS, 'exit' in make(stage.game), `${name}: każda scena z wyjściem musi być w STEPS`);
    if (!(name in STEPS)) continue;
    const game = GAMES.includes(name) || name.startsWith('tower-') ? name : 'blackjack', kind = game.replace('tower-', '');
    stage.start(game);
    await stage.run(0.6);
    await round(stage, kind, DECKS[kind]); // po zagranym rozdaniu droga jest najdłuższa, przez podsumowanie
    if (name !== game) stage.game.go(name, name === 'summary' ? { name: game } : {});
    let steps = 0;
    while (stage.name !== 'hall') { stage.scene.exit(); steps++; assert.ok(steps < 9, name); }
    assert.equal(steps, STEPS[name], name);
  }
});

test('samouczek: każda scena, w obu językach, na komputerze i telefonie', async () => {
  await Promise.all([[HD, 'pl'], [LAPTOP, 'en'], [PHONE, 'pl']].map(async ([device, lang]) => {
    const stage = new Stage(device, { lang });
    stage.start('lesson');
    const pressed = await study(stage);
    assert.deepEqual(pressed.filter((id) => !id.startsWith('card') && id !== 'next'), ['hit', 'stand', 'hit', 'double', 'split'], `${device[0]} ${lang}`);
    assert.equal(stage.game.guest.balance, 1000, 'nauka nic nie kosztuje');
    await stage.run(1);
    stage.press('wild');
    assert.equal(stage.name, 'blackjack');
    await stage.run(1.5);
    assert.ok(!stage.scene.hints);
  }));
});

test('samouczek: karty w talii pasują do tego, co mówi Bolec, i można go przerwać', async () => {
  const stage = new Stage(HD), results = [];
  stage.start('lesson');
  const { add } = stage.scene.sandbox.session.constructor.prototype;
  stage.scene.sandbox.session.add = function (record) { results.push([record.net, record.hands.map((hand) => total(cards(hand.cards)).sum), total(cards(record.dealer)).sum]); add.call(this, record); };
  await study(stage);
  assert.deepEqual(results, [[50, [19], 26], [-50, [26], 17], [75, [21], 15], [100, [21], 19], [100, [20, 19], 23]]);
  for (const seconds of [0.1, 2, 6]) {
    stage.game.go('lesson');
    await stage.run(seconds);
    stage.press('exit');
    assert.equal(stage.name, 'blackjack');
    await stage.run(0.5);
  }
});

test('język: przełącznik w ustawieniach działa od razu', async () => {
  const stage = new Stage(HD, { lang: 'pl' });
  stage.start('hall');
  await stage.run(1);
  stage.press('options');
  stage.press('language');
  assert.equal(language(), 'en');
  stage.press('option-done');
  stage.draw();
  assert.match(stage.spots.get('roulette').label, new RegExp(BOOKS.en.games.roulette, 'i'));
  await stage.run(0.3);
  assert.ok(BOOKS.en.say.hall.english.includes(stage.scene.joker.text), 'Bolec przechodzi na angielski');
  stage.press('options');
  stage.press('language');
  assert.equal(language(), 'pl');
});

test('podsumowanie: przewijanie, same błędy i wyjaśnienia liczb', async () => {
  for (const device of [HD, LAPTOP, PHONE]) {
    const stage = new Stage(device, { balance: 5000 }), seat = stage.game.seat('blackjack');
    for (let i = 0; i < 25; i++) {
      stage.decks.push(i % 5 ? '10♠ 7♥ 10♥ 10♦' : '10♠ 6♥ 9♦ 10♦ 5♣');
      seat.deal(stage.game.rig('blackjack'));
      seat.act(i % 5 ? 'stand' : 'hit');
    }
    stage.start('summary', { name: 'blackjack' });
    await stage.run(4, { draw: 10 });
    const { scene } = stage, { joker, sheet } = scene;
    assert.ok(scene.stamped && joker.text, 'pieczątka spadła, a Bolec podsumował');
    assert.ok(scene.limit > 100, 'jest co przewijać');
    for (const topic of ['cost', 'luck']) {
      stage.press(topic);
      assert.ok(joker.here && joker.text === find(`say.summary.explain.${topic}`)[0], `${device[0]}: ${topic}: ${joker.text}`);
    }
    scene.wheel(500);
    await stage.run(0.05);
    assert.ok(scene.scroll > 0 && scene.scroll < scene.goal, `papier jedzie do celu, a nie skacze: ${scene.scroll}`);
    for (const by of [1e5, -1e5]) await stage.wheel(by);
    assert.equal(scene.scroll, 0);
    const { limit } = scene;
    for (let i = 0; !stage.can('only'); i++) { assert.ok(i < 99, `${device[0]}: nie widać przycisku z samymi błędami, przewinięte ${scene.scroll} z ${scene.limit}`); await stage.wheel(40); }
    stage.press('only');
    assert.ok(scene.only && scene.limit <= limit);
    stage.press('only');
    assert.equal(scene.limit, limit);
  }
});

test('przygoda na kole: gra się ją na gobelinie, a po zamknięciu strony czeka tam, gdzie została', async () => {
  for (const [kind, moves] of [['joust', ['side-0']], ['vault', ['chest-3']], ['dragon', ['leave']]]) {
    const stage = await sit('fortune', [kind], { hints: true, balance: 5000 }), { guest } = stage.game;
    stage.press(kind);
    await stage.run(0.6);
    stage.press('deal');
    await stage.until(({ phase }) => phase === kind, 40);
    assert.equal(guest.balance, 4990);
    stage.reload('fortune');
    await stage.until(({ phase }) => phase === kind, 40);
    for (const id of moves) { stage.press(id); await stage.until(({ phase }) => phase !== 'busy', 40); }
    await stage.until(calm);
    assert.ok(stage.game.guest.balance > 5000, kind);
    assert.equal(stage.scene.shown, stage.game.guest.balance, kind);
  }
});

test('podsumowanie długiego posiedzenia przy każdym stole', async () => {
  for (const game of GAMES) {
    const stage = await sit(game, [], { balance: 90000 }), { seat } = stage;
    for (let i = 0; i < 30; i++) {
      if (game === 'roulette') { seat.place(i % 2 ? 'red' : 'n17', 50); seat.play(i); }
      if (game === 'baccarat') { seat.place(['player', 'banker', 'tie'][i % 3], 50); seat.play(); }
      if (game === 'bandit') seat.play();
      if (game === 'fortune') { seat.place(['n1', 'n10', 'dragon'][i % 3], 50); seat.play(); if (seat.playing) seat.choose('leave'); }
      if (game === 'craps') { seat.place(i % 3 ? 'pass' : 'dont', 50); do seat.play(); while (seat.playing); }
      if (game === 'holdem') { seat.deal(); seat.act(i % 3 ? 'call' : 'fold'); }
      if (game === 'blackjack') { seat.deal(); if (seat.round.phase === 'insurance') seat.insure(false); while (seat.playing) seat.act('stand'); }
    }
    stage.open('summary', { name: game });
    await stage.run(4, { draw: 10 });
    assert.ok(stage.scene.joker.text && stage.voice, game);
    for (let i = 0; i < 12; i++) { await stage.wheel(200); stage.draw(); }
    assert.ok(stage.scene.limit > 100, game);
  }
});

test('ręka w historii ma swój numer, także wśród samych błędów i gdy najstarsze już wypadły z zapisu', () => {
  const stage = new Stage(HD, { balance: 5000 }), seat = stage.game.seat('blackjack'), plays = 130, wrong = [20, 100, 129];
  for (let i = 1; i <= plays; i++) { seat.deal(stackedDeck('10♠ 9♥ 2♦ 7♦ 9♣')); seat.act(wrong.includes(i) ? 'stand' : 'hit'); if (seat.playing) seat.act('stand'); }
  stage.start('summary', { name: 'blackjack' });
  const numbers = () => { stage.draw(); stage.scene.write(); return stage.written.filter((text) => /^#\d+$/.test(text)).map((text) => Number(text.slice(1))).sort((a, b) => b - a); };
  const all = numbers();
  assert.deepEqual([all[0], all.at(-1), all.length], [plays, plays - seat.session.hands.length + 1, seat.session.hands.length]);
  stage.scene.only = true;
  assert.deepEqual(numbers(), wrong.toReversed());
});

test('podsumowanie po jednej ręce i bez żadnych ruchów też działa', async () => {
  const stage = new Stage(HD);
  stage.decks.push('A♠ 9♥ K♦ 7♣');
  stage.start('blackjack');
  await stage.run(0.6);
  await play(stage, 'deal');
  await stage.until(calm);
  stage.press('sum');
  await stage.run(4, { draw: 6 });
  assert.equal(stage.scene.session.grade, null);
  assert.ok(find('say.summary.short').includes(stage.scene.joker.text));
  assert.ok(stage.voice.includes(t('summary.title')));
});
