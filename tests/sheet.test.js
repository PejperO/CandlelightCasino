/* Ściąga: mówi to samo co Bolec, mieści się na każdym ekranie i nie rusza gry pod spodem. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rowName } from '../js/art/sheet.js';
import { small7 } from '../js/art/font.js';
import { total } from '../js/game/deck.js';
import { GAMES } from '../js/game/ledger.js';
import { DEALER, FALLBACK, SHEET, chart, decode, locate } from '../js/game/blackjack/strategy.js';
import { BOOKS, find } from '../js/i18n/index.js';
import { sheetLayout } from '../js/scenes/sheets/blackjack.js';
import { DEVICES, screenOf } from './devices.js';
import { play, print, sit as take, tidy } from './stage.js';

const sit = (decks, options) => take('blackjack', decks, options);

const SCHOOL = { hints: true };
const card = (value) => ({ rank: value === 1 ? 'A' : String(value), suit: 'spade' });

test('pole ściągi to zawsze ruch z tabeli, którą zna Bolec', () => {
  const seen = new Set();
  for (let u = 1; u <= 10; u++) for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (let c = 0; c <= 10; c++) for (const double of [true, false]) for (const split of [true, false]) {
    const cards = [a, b, c].filter(Boolean).map(card), can = { double, split };
    if (total(cards).sum > 20 || (split && (a !== b || c)) || (double && c)) continue;
    // na split starcza monet zawsze, gdy starcza na double, więc dwa asy bez splitu z double się nie zdarzają
    if (a === 1 && b === 1 && !c && double && !split) continue;
    const { row, column } = locate(cards, card(u), can);
    seen.add(`${row},${column}`);
    assert.equal(decode(SHEET[row].codes[column], double), chart(cards, card(u), can), `${a}+${b}+${c} na ${u}`);
  }
  assert.equal(seen.size, SHEET.length * DEALER.length, 'każde pole ma swoją rękę');
  assert.deepEqual(SHEET.map((row) => rowName(row)), ['17+', '13-16', '12', '11', '10', '9', '5-8', 'A+8-9', 'A+7', 'A+6', 'A+4-5', 'A+2-3', 'A+A', '10+10', '9+9', '8+8', '7+7', '6+6', '5+5', '4+4', '3+3', '2+2']);
});

test('ściąga mieści się w całości na każdym ekranie', () => {
  for (const device of DEVICES) {
    const screen = screenOf(device), { w, h, safe } = screen, { card: [x, y, cw, ch], rows, legend, titles, ...at } = sheetLayout(screen), note = device[0];
    const low = at.back ? at.back[1] + at.back[3] : y + ch;
    assert.ok(x >= safe.left && y >= safe.top && x + cw <= w - safe.right && low <= h - Math.round(safe.bottom * 0.45), `${note}: karta [${[x, y, cw, ch]}] na ekranie ${w}x${h}`);
    assert.ok(at.cw >= 14 && at.rh >= 8, `${note}: pole ${at.cw}x${at.rh}`);
    for (const row of rows) assert.ok(row.x + at.label + at.cw * 10 <= cw - 4 && row.y + at.rh <= ch - 3, `${note}: wiersz ${rowName(row)}`);
    assert.equal(new Set(rows.map((row) => `${row.x},${row.y}`)).size, SHEET.length, note);
    assert.ok(legend[1] + 29 <= ch - 3, `${note}: zdania pod tabelą`);
    for (const [lang, { sheet, moves }] of Object.entries(BOOKS)) {
      const names = Object.values(moves).slice(0, 4).map(([name]) => name), widest = (text) => Math.max(...names.map((name) => small7.measure(text.replace('{move}', name))));
      for (const key of ['here', 'or', 'how', 'strip', 'insurance', 'never']) assert.ok(widest(sheet[key]) <= legend[2], `${note}, ${lang}: ${key}`);
      for (const row of SHEET) assert.ok(widest(sheet.cell.replace('{you}', rowName(row)).replace('{up}', '10')) <= legend[2], `${note}, ${lang}: ${rowName(row)}`);
      assert.ok(names.reduce((sum, name) => sum + 15 + small7.measure(name), -4) <= legend[2], `${note}, ${lang}: legenda`);
      for (const { kind } of titles) assert.ok(small7.measure(sheet[kind]) < 80, `${note}, ${lang}: ${kind}`);
    }
    for (const row of SHEET) assert.ok(small7.measure(rowName(row)) <= at.label - 1, rowName(row));
  }
});

test('ściągę można otworzyć w każdej chwili, a gra wraca do tego samego miejsca', async () => {
  const peek = async (stage) => {
    const before = print(stage), { phase } = stage.scene;
    stage.press('sheet');
    await stage.run(3);
    assert.ok(print(stage) === before, `ściąga w fazie ${phase} coś zmieniła`);
    stage.draw();
    assert.deepEqual([...stage.spots.keys()].filter((id) => !id.startsWith('sheet') && id !== 'lesson'), [], 'pod spodem nic nie działa');
    stage.press('sheet-close');
    await stage.run(0.5);
    assert.equal(stage.scene.phase, phase);
  };
  for (const device of [DEVICES[0], DEVICES[13]]) {
    const stage = await sit(['10♠ A♥ 6♦ 7♣ 3♠'], { ...SCHOOL, device });
    await peek(stage);
    stage.press('deal');
    await stage.run(0.5);
    assert.equal(stage.scene.phase, 'busy');
    await peek(stage);
    await stage.until(({ phase }) => phase === 'insurance');
    await peek(stage);
    stage.press('decline');
    await stage.until(({ phase }) => phase === 'play');
    await peek(stage);
    await play(stage, 'hit', 'stand');
    assert.equal(stage.seat.balance, 1050);
    tidy(stage);
  }
});

test('ściąga od razu pokazuje pole dla ręki na stole i słucha palca', async () => {
  const stage = await sit(['4♠ 10♥ 5♦ 7♣ 7♦ 2♣'], SCHOOL), read = () => (stage.draw(), stage.scene.sheet.spoken);
  stage.press('sheet');
  await stage.run(1);
  assert.match(read(), /Wiersz to ty/);
  stage.press('sheet-close');
  await stage.run(1);
  await play(stage, 'deal');
  stage.press('sheet');
  await stage.run(1);
  assert.match(read(), /Masz 9, krupier 10: HIT/);
  stage.press('sheet-close');
  await stage.run(1);
  await play(stage, 'hit');
  stage.press('sheet');
  await stage.run(1);
  assert.match(read(), /Masz 16, krupier 10: HIT.*To twoja ręka/);
  const { sheet } = stage.scene, { card: [x, y, w, h], rows, cw, rh, label } = sheet.at;
  const spot = (name, column) => { const row = rows.find((it) => rowName(it) === name); return [x + row.x + label + cw * (column + 0.5), y + row.y + rh / 2]; };
  stage.scene.tap(...spot('A+7', 3));
  assert.match(read(), /Masz A\+7, krupier 5: DOUBLE.*Wtedy STAND/);
  stage.scene.drag(...spot('8+8', 8));
  assert.match(read(), /Masz 8\+8, krupier 10: SPLIT/);
  stage.scene.hover(...spot('2+2', 9));
  assert.match(read(), /Masz 2\+2, krupier A: HIT/);
  stage.scene.tap(x + w / 2, y + 8);
  assert.ok(sheet.open, 'stuknięcie w tytuł niczego nie zamyka');
  stage.scene.tap(x + w / 2, y + h + 1);
  assert.ok(!sheet.open, 'stuknięcie obok karty zamyka');
  const { phase } = stage.scene;
  stage.scene.act('hit');
  assert.equal(stage.scene.phase, phase, 'drugie stuknięcie zaraz po zamknięciu nie gra za gracza');
  await stage.run(1);
  assert.equal(stage.scene.sheet, null);
  await play(stage, 'stand');
});

test('chowająca się ściąga nie zagląda do gry, która poszła już dalej', async () => {
  const stage = await sit('10♠ 10♥ 6♦ 7♣ 10♣', SCHOOL);
  await play(stage, 'deal');
  stage.press('sheet');
  await stage.run(1);
  const { sheet } = stage.scene, said = sheet.spoken;
  stage.press('sheet-close');
  await stage.run(0.36);
  stage.press('hit');
  assert.equal(stage.scene.sheet, sheet, 'jeszcze ją widać');
  while (stage.scene.sheet) {
    stage.draw();
    assert.equal(sheet.spoken, said);
    await stage.run(0.02);
  }
});

test('ściąga jest pod ręką także bez podpowiedzi, a Wstecz najpierw ją zamyka', async () => {
  for (const game of GAMES) assert.ok((await take(game, [], { hints: false })).can('sheet'), game);
  const stage = await sit([], SCHOOL);
  assert.equal(stage.scene.fold(), false);
  stage.press('sheet');
  await stage.run(0.5);
  assert.equal(stage.scene.fold(), true);
  assert.equal(stage.scene.fold(), false);
});

test('palec od krawędzi telefonu nie zamyka ściągi, bo to początek gestu Wstecz', async () => {
  for (const device of [DEVICES[0], DEVICES[12], DEVICES[13], DEVICES[15]]) {
    const stage = await sit([], { hints: true, device });
    stage.press('sheet');
    await stage.run(1);
    const { scene: { sheet }, screen: { w, h }, game } = stage;
    for (const x of [0, w - 1]) { stage.scene.tap(x, Math.round(h / 2)); if (game.hover) break; }
    assert.equal(sheet.open, !game.hover, `${device[0]}: myszą można kliknąć wszędzie obok, palcem nie przy krawędzi`);
    if (sheet.open) assert.ok(stage.scene.fold() && !sheet.open, `${device[0]}: zamyka ją dopiero samo Wstecz`);
  }
});

test('po pierwszym błędzie Bolec raz mówi, gdzie leży ściąga', async () => {
  const hints = find('say.sheet.hint'), hear = async (save) => {
    const stage = await sit(['10♠ 6♥ 9♦ 8♣ K♣', '10♠ 6♥ 9♦ 8♣ K♣'], { ...SCHOOL, ...save }), heard = [];
    for (let i = 0; i < 2; i++) {
      await play(stage, 'deal', 'hit');
      heard.push(false);
      for (let t = 0; t < 9; t += 0.2) { await stage.run(0.2); if (hints.includes(stage.scene.joker.text)) heard[i] = true; }
    }
    return heard;
  };
  assert.deepEqual(await hear({}), [true, false]);
  assert.deepEqual(await hear({ sheet: true }), [false, false], 'kto już zna ściągę, tego nie trzeba uczyć');
});

test('pasek pod double ma ruch na wypadek, gdy nie można podwoić', () => {
  for (const { codes } of SHEET) for (const code of codes) assert.equal(Boolean(FALLBACK[code]), decode(code) === 'double');
});
